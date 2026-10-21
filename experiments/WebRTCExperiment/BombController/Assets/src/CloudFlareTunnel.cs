using System;
using System.IO;
using System.Diagnostics;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using UnityEngine;
using Debug = UnityEngine.Debug;





public class CloudFlareTunnel
{
    private Process tunnel_process;
    public string tunnel_url;
    public event Action<CloudFlareTunnel> on_open_tunnel = null;

    private static string exe_name = "cloudflared.exe";

    private static string debug_name = "[CloudFlared Tunnel]";

    public void open_tunnel(int local_port)
    {
        string exe_path = Path.Combine(Application.streamingAssetsPath, exe_name);

        if (!File.Exists(exe_path))
        {
            // T: ERROR
            Debug.LogError($"{debug_name} Exe not found {exe_path}");
        }

        ProcessStartInfo psi = new ProcessStartInfo
        {
            FileName = exe_path,
            Arguments = $"tunnel --url http://localhost:{local_port}",
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            CreateNoWindow = true
        };

        Process tunnel_process = new Process { StartInfo = psi };

        tunnel_process.ErrorDataReceived += (sender, e) =>
        {
            if (! string.IsNullOrEmpty(e.Data))
            {
                // T: Look for the trycloudflare.com URL pattern
                Match match = Regex.Match(e.Data, @"https://[a-zA-Z0-9-]+\.trycloudflare\.com");
                if (match.Success)
                {
                    tunnel_url = match.Value;
                    Debug.Log($"[Tunnel URL Found]: {tunnel_url}");
                    
                    // T: You can now use this URL (e.g., display a QR code, send via NATS, etc.)
                    on_open_tunnel?.Invoke(this);
                }
            }
        };

        try
        {
            tunnel_process.Start();
            tunnel_process.BeginErrorReadLine();
            tunnel_process.BeginOutputReadLine();

            // T: DEBUG
            Debug.Log($"{debug_name} Opened tunnel: http://localhost:{local_port}");
        }
        catch (Exception ex)
        {
            // T: ERROR
            Debug.LogError($"{debug_name} Failed to stat cloudflared process: {ex.Message}");
        }
    }

    // public static void close_tunnels()
    // {
    //     // T: DEBUG
    //     Debug.Log($"{debug_name} Closing tunnels");

    //     foreach (Process p in tunnel_processes)
    //     {
    //         p.Kill();
    //         p.Dispose();
    //     }
    // }
}