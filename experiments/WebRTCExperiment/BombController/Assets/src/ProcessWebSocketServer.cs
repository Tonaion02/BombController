using System;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;
using System.Net;
using System.Net.Sockets;
using UnityEngine;
using Debug = UnityEngine.Debug;





#if UNITY_EDITOR
    using UnityEditor;
#endif

public class StartedWebSocketServerEvent {
    public string url;
}

// T: TODO It's necessary to introduce options for the modality that you decided to use:
// - mode=1: Classical, using https and wss for communication giving the possibility to install a certificate in local
// - mode=2: WebRTC, where you use tunneling for http and ws, ws is only used at the beginning for the initial signaling phase.
// Then only WebRTC will be used to exchange messages between WebApp and Unity.
public class ProcessWebSocketServer : MonoBehaviour
{
    private static ProcessWebSocketServer instance;

    [Header("Executable Configuration")]
    [SerializeField] private string server_executable_name = "nats-server.exe";
    [SerializeField] private string directory_server_executable_name = "WebSocketServer";
    [SerializeField] private int websocket_port = 8080;
    // T: TODO Now it's useless, decide if you want to implement it later or remove it directly
    // [SerializeField] private bool disable_tls = true;
    [SerializeField] private bool nats_shell = false;
    [SerializeField] private int mode = 2;

    // T: TODO Make possible to customize these variables
    private int ping_interval = 10;
    private int ping_max = 2;

    private Process server_process;

    public static event Action<StartedWebSocketServerEvent> on_start_web_socket_server;

    private void Awake()
    {
        if (instance != null && instance != this)
        {
            Destroy(gameObject);
            return;
        }

        instance = this;
        DontDestroyOnLoad(gameObject);
    }

    private void OnEnable()
    {
        #if UNITY_EDITOR
            AssemblyReloadEvents.beforeAssemblyReload -= stop_nats_server;
            AssemblyReloadEvents.beforeAssemblyReload += stop_nats_server;
        #endif

        _ = start_nats_server_async();
    }

    private void OnDisable()
    {
        #if UNITY_EDITOR
            AssemblyReloadEvents.beforeAssemblyReload -= stop_nats_server;
        #endif

        stop_nats_server();
    }

    public async Task start_nats_server_async()
    {
        kill_existing_nats_processes();

        // Non-blocking wait on background thread to release ports without freezing Unity
        await Task.Delay(500);

        if (server_process != null && !server_process.HasExited)
        {
            Debug.LogWarning("[NATS Server] Process is already running.");
            return;
        }

        string server_dir = Path.Combine(Application.streamingAssetsPath, directory_server_executable_name);
        string server_path = Path.Combine(server_dir, server_executable_name);
        string config_path = Path.Combine(server_dir, "nats_websockets.conf");

        try
        {
            // T: Ensure folder exists before writing config
            Directory.CreateDirectory(server_dir);

            if (!File.Exists(server_path))
            {
                Debug.LogError($"[NATS Server] Binary missing! Place '{server_executable_name}' at: {server_path}");
                return;
            }

            string config_content = null;

            if (mode == 1)
            {
                // T: Build paths that are necessary to find certificates (START)
                string certs_dir = Path.Combine(Application.streamingAssetsPath, "certs");
                string cert_path = Path.Combine(certs_dir, "cert.pem").Replace("\\", "/");
                string key_path = Path.Combine(certs_dir, "key.pem").Replace("\\", "/");
                // T: Build paths that are necessary to find certificates (END)

                if(!File.Exists(cert_path) || !File.Exists(key_path))
                {
                    // T: DEBUG
                    Debug.LogError($"[NATS Server] Missing certificates");
                    return;
                }

                config_content = $"ping_interval: \"{ping_interval}s\"\n" +
                    $"ping_max: {ping_max}\n\n" +
                    "system_account: SYS\n\n" +
                    "accounts {\n" +
                    "  SYS: {\n" +
                    "    users: [ { user: \"sys_user\" } ]\n" +
                    "    exports: [\n" +
                    "      { stream: \"$SYS.ACCOUNT.>\" }\n" +
                    "    ]\n" +
                    "  }\n" +
                    "  DEFAULT: {\n" +
                    "    users: [ { user: \"guest_user\" } ]\n" +
                    "    imports: [\n" +
                    "      { stream: { account: SYS, subject: \"$SYS.ACCOUNT.>\" } }\n" +
                    "    ]\n" +
                    "  }\n" +
                    "}\n\n" +
                    "no_auth_user: \"guest_user\"\n\n" +
                    "websocket {\n" +
                    $"  port: {websocket_port}\n" +
                    "  no_tls: false\n" +
                    "  tls {\n" +
                    $"    cert_file: \"{cert_path}\"\n" +
                    $"    key_file: \"{key_path}\"\n" +
                    "  }\n" +
                    "}";

                second_part_start_nats_server_async(config_path, config_content, server_path, null);
            }
            else if (mode == 2)
            {
                config_content = $"ping_interval: \"{ping_interval}s\"\n" +
                    $"ping_max: {ping_max}\n\n" +
                    "system_account: SYS\n\n" +
                    "accounts {\n" +
                    "  SYS: {\n" +
                    "    users: [ { user: \"sys_user\" } ]\n" +
                    "    exports: [\n" +
                    "      { stream: \"$SYS.ACCOUNT.>\" }\n" +
                    "    ]\n" +
                    "  }\n" +
                    "  DEFAULT: {\n" +
                    "    users: [ { user: \"guest_user\" } ]\n" +
                    "    imports: [\n" +
                    "      { stream: { account: SYS, subject: \"$SYS.ACCOUNT.>\" } }\n" +
                    "    ]\n" +
                    "  }\n" +
                    "}\n\n" +
                    "no_auth_user: \"guest_user\"\n\n" +
                    "websocket {\n" +
                    $"  port: {websocket_port}\n" +
                    "  no_tls: true\n" +
                    "}";

                CloudFlareTunnel cloud_flare_tunnel = new CloudFlareTunnel();
                // cloud_flare_tunnel.on_open_tunnel = second_part_start_nats_server_async;
                cloud_flare_tunnel.on_open_tunnel += (CloudFlareTunnel cloud_flare_tunnel) => {
                    second_part_start_nats_server_async(config_path, config_content, server_path, cloud_flare_tunnel.tunnel_url);
                };
                cloud_flare_tunnel.open_tunnel(8080);
            }
        }
        catch (Exception ex)
        {
            Debug.LogError($"[NATS Server] Exception during startup: {ex}");
        }
    }

    private void second_part_start_nats_server_async(string config_path, string config_content, string server_path, string websocket_url)
    {
            File.WriteAllText(config_path, config_content);

            ProcessStartInfo start_info;
            if (! nats_shell)
            {
                start_info = new ProcessStartInfo
                {
                    FileName = server_path,
                    Arguments = $"-c \"{config_path}\"",
                    CreateNoWindow = true,
                    UseShellExecute = false,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true
                };
            }
            else // T: Output in a shell
            {
                start_info = new ProcessStartInfo
                {
                    FileName = server_path,
                    Arguments = $"-c \"{config_path}\" -V -DV",
                    CreateNoWindow = false,
                    UseShellExecute = true,
                    RedirectStandardOutput = false,
                    RedirectStandardError = false
                };
            }

            server_process = new Process { StartInfo = start_info };

            if (! nats_shell)
            {
                server_process.OutputDataReceived += (sender, e) =>
                {
                    if (! string.IsNullOrEmpty(e.Data))
                    {
                        // T: DEBUG
                        Debug.Log($"[NATS Log] {e.Data}");
                    }
                };

                server_process.ErrorDataReceived += (sender, e) =>
                {
                    if (! string.IsNullOrEmpty(e.Data))
                    {
                        if (e.Data.Contains("[ERR]") || e.Data.Contains("[FTL]"))
                            Debug.LogError($"[NATS Error] {e.Data}");
                        else if (e.Data.Contains("[WRN]"))
                            Debug.LogWarning($"[NATS Warning] {e.Data}");
                        else
                            Debug.Log($"[NATS Log] {e.Data}");
                    }
                };
            }

            server_process.Start();

            if (! nats_shell)
            {
                server_process.BeginOutputReadLine();
                server_process.BeginErrorReadLine();
            }

            string final_url = $"wss://{get_local_ip_address()}:{websocket_port}";
            if (websocket_url != null)
            {
                final_url = websocket_url.Replace("https://", "wss://") + $":{websocket_port}";
            }

            // T: DEBUG
            // T: TODO Substitute with the right address to open...
            Debug.Log($"[NATS Server] Running on WebSocket {final_url}");

            // T: TODO Understand if it is effectively fired after evertything is correctly started
            StartedWebSocketServerEvent started_web_socket_server_event = new StartedWebSocketServerEvent();
            started_web_socket_server_event.url = final_url;
            on_start_web_socket_server?.Invoke(started_web_socket_server_event);
    }

    private void kill_existing_nats_processes()
    {
        string process_name = Path.GetFileNameWithoutExtension(server_executable_name);
        Process[] existing_processes = Process.GetProcessesByName(process_name);

        foreach (Process p in existing_processes)
        {
            try
            {
                Debug.LogWarning($"[NATS Server] Cleaning up old process instance (PID: {p.Id})...");
                p.Kill();
                p.WaitForExit(1000);
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[NATS Server] Could not terminate process {p.Id}: {ex.Message}");
            }
        }
    }

    private void stop_nats_server()
    {
        if (server_process == null) return;

        try
        {
            if (!server_process.HasExited)
            {
                server_process.Kill();
                server_process.WaitForExit(1000);
            }
        }
        catch (Exception ex)
        {
            Debug.LogError($"[NATS Server] Failed to stop process: {ex.Message}");
        }
        finally
        {
            server_process.Dispose();
            server_process = null;
        }
    }

    private void OnDestroy()
    {
        #if UNITY_EDITOR
                AssemblyReloadEvents.beforeAssemblyReload -= stop_nats_server;
        #endif

        stop_nats_server();
    }

    private void OnApplicationQuit() => stop_nats_server();



    public static string get_local_ip_address()
    {
        try
        {
            using (Socket socket = new Socket(AddressFamily.InterNetwork, SocketType.Dgram, 0))
            {
                // T: Connect to a dummy endpoint (doesn't send any actual packets)
                socket.Connect("8.8.8.8", 65530);
                IPEndPoint endPoint = socket.LocalEndPoint as IPEndPoint;
                return endPoint?.Address.ToString();
            }
        }
        catch (Exception ex)
        {
            Debug.LogWarning($"[IPUtility] Could not determine local IP via UDP socket: {ex.Message}");
            return "127.0.0.1";
        }
    }
}