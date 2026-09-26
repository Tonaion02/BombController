using QRCoder;
using System;
using System.Net;
using System.Net.Sockets;
using UnityEngine;
using UnityEngine.UI;





public class QRCodeDisplayer : MonoBehaviour
{
    [SerializeField] private RawImage qr_code_raw_image;

    private void OnEnable()
    {
        ProcessWebSocketServer.on_start_web_socket_server += display_qr_code;
    }

    private void OnDisable()
    {
        ProcessWebSocketServer.on_start_web_socket_server -= display_qr_code;
    }

    private void display_qr_code(StartedWebSocketServerEvent started_web_socket_event)
    {
        string target_ip = get_local_ip_address();
        string http_addr = "https://" + target_ip + ":8081/src/index.html";

        using (QRCodeGenerator qr_generator = new QRCodeGenerator())
        {
            QRCodeData qr_code_data = qr_generator.CreateQrCode(http_addr, QRCodeGenerator.ECCLevel.Q);

            // 2. Get QR code as raw PNG byte array (pure C#, no System.Drawing needed)
            PngByteQRCode qr_code = new PngByteQRCode(qr_code_data);
            byte[] qr_code_as_png = qr_code.GetGraphic(20);

            // 3. Create Texture2D and load the PNG bytes
            Texture2D qr_texture = new Texture2D(2, 2);
            qr_texture.LoadImage(qr_code_as_png); // Automatically resizes texture to match PNG
            qr_texture.filterMode = FilterMode.Point; // Keep pixels sharp

            // 4. Assign texture to RawImage UI
            if (qr_code_raw_image != null)
            {
                qr_code_raw_image.texture = qr_texture;
            }
        }
        // QRCodeGenerator qrGenerator = new QRCodeGenerator();
        // QRCodeData qrCodeData = qrGenerator.CreateQrCode(get_local_ip_address(), QRCodeGenerator.ECCLevel.Q);
        // UnityQRCode qrCode = new UnityQRCode(qrCodeData);
        // Texture2D qrCodeAsTexture2D = qrCode.GetGraphic(20);

        // T: DEBUG
        Debug.Log("Everything all right");
    }

    private static string get_local_ip_address()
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