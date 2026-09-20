using System;
using System.Diagnostics;
using System.IO;
using UnityEngine;
using Debug = UnityEngine.Debug;





#if UNITY_EDITOR
using UnityEditor;
#endif

// T: This is the process that is used to start and manage the WebSocket server.
// T: TODO Introduce in the code the mechanism of re-trying connection establishing.
// T: TODO Remove the configuration from the code and directly write the WebSocketServer
// T: TODO I think that is possible to write the code that download and unzip the server here
public class ProcessWebSocketServer : MonoBehaviour
{
    [Header("Executable Configuration")]
    [SerializeField] private string server_executable_name = "nats-server.exe";
    [SerializeField] private string directory_server_executable_name = "WebSocketServer";
    [SerializeField] private int websocket_port = 8080;
    [SerializeField] private bool disable_tls = true;

    private Process server_process;

    private void Awake()
    {
        DontDestroyOnLoad(gameObject);

        #if UNITY_EDITOR
            AssemblyReloadEvents.beforeAssemblyReload += stop_nats_server;
        #endif

        start_nats_server();
    }

    private void Start()
    {
        Debug.Log("Hello1!");
        // start_nats_server();
    }

    public void start_nats_server()
    {
        // T: Kill the existing process to free ports
        kill_existing_nats_processes();

        // T: Wait time to release ports
        System.Threading.Thread.Sleep(500);

        if (server_process != null && !server_process.HasExited)
        {
            Debug.LogWarning("[NATS Server] Process is already running.");
            return;
        }

        string server_dir = Path.Combine(Application.streamingAssetsPath, directory_server_executable_name);
        string server_path = Path.Combine(server_dir, server_executable_name);
        string config_path = Path.Combine(server_dir, "nats_websockets.conf");

        if (!File.Exists(server_path))
        {
            // T: DEBUG
            Debug.LogError($"[NATS Server] Binary missing! Place '{server_executable_name}' at: {server_path}");
            return;
        }

        try
        {
            // 1. Dynamically generate the required NATS config file for WebSockets
            string config_content = "websocket {\n" +
                                    $"  port: {websocket_port}\n" +
                                    $"  no_tls: {(disable_tls ? "true" : "false")}\n" +
                                    "}";
            
            File.WriteAllText(config_path, config_content);

            // 2. Launch NATS using the -c (config) flag instead of missing CLI flags
            ProcessStartInfo start_info = new ProcessStartInfo
            {
                FileName = server_path,
                Arguments = $"-c \"{config_path}\"",
                CreateNoWindow = true,
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };

            server_process = new Process { StartInfo = start_info };

            server_process.OutputDataReceived += (sender, e) =>
            {
                if (!string.IsNullOrEmpty(e.Data))
                {
                    // T: DEBUG
                    Debug.Log($"[NATS Log] {e.Data}");
                }
            };

            server_process.ErrorDataReceived += (sender, e) =>
            {
                if (!string.IsNullOrEmpty(e.Data))
                {
                    // NATS uses stderr for all logs. Check the tag to determine the severity.
                    if (e.Data.Contains("[ERR]") || e.Data.Contains("[FTL]"))
                    {
                        // T: DEBUG
                        Debug.LogError($"[NATS Error] {e.Data}");
                    }
                    else if (e.Data.Contains("[WRN]"))
                    {
                        // T: DEBUG
                        Debug.LogWarning($"[NATS Warning] {e.Data}");
                    }
                    else
                    {
                        // T: DEBUG
                        // Treat [INF] and other standard output as normal logs
                        Debug.Log($"[NATS Log] {e.Data}");
                    }
                }
            };

            server_process.Start();
            server_process.BeginOutputReadLine();
            server_process.BeginErrorReadLine();

            // T: DEBUG
            Debug.Log($"[NATS Server] Running using config file on WebSocket port ws://localhost:{websocket_port}");
        }
        catch (Exception ex)
        {
            // T: DEBUG
            Debug.LogError($"[NATS Server] Exception during startup: {ex.Message}");
        }
    }

    private void kill_existing_nats_processes()
    {
        string process_name = Path.GetFileNameWithoutExtension(server_executable_name);
        Process[] existing_processes = Process.GetProcessesByName(process_name);

        foreach (Process p in existing_processes)
        {
            try
            {
                // T: DEBUG
                Debug.LogWarning($"[NATS Server] Cleaning up old process instance (PID: {p.Id})...");
                p.Kill();
                p.WaitForExit(1000);
            }
            catch (Exception ex)
            {
                // T: DEBUG
                Debug.LogWarning($"[NATS Server] Could not terminate process {p.Id}: {ex.Message}");
            }
        }
    }

    private void stop_nats_server()
    {
        if (server_process == null)
        {
            return;
        }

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
            // T: DEBUG
            Debug.LogError($"[NATS Server] Failed to stop process: {ex.Message}");
        }
        finally
        {
            server_process.Dispose();
            server_process = null;
        }
    }

    // private void OnDestroy() => stop_nats_server();
    private void OnDestroy()
    {
        #if UNITY_EDITOR
            AssemblyReloadEvents.beforeAssemblyReload -= stop_nats_server;
        #endif

        stop_nats_server();
    }

    private void OnApplicationQuit() => stop_nats_server();
}