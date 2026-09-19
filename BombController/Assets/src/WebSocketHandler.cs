using System;
using System.Threading.Tasks;
using UnityEngine;
using NATS.Client.Core;





public class WebSocketHandler : MonoBehaviour
{
    [Header("Connection Settings")]
    [SerializeField] private string nats_url = "nats://127.0.0.1:4222";
    [SerializeField] private string listen_subject = "input.>"; // The '>' wildcard listens to all subtopics

    private NatsConnection nats_connection;

    private async void Start()
    {
        await connect_and_listen();
    }

    private async Task connect_and_listen()
    {
        try
        {
            NatsOpts options = new NatsOpts { Url = nats_url };
            nats_connection = new NatsConnection(options);
            
            await nats_connection.ConnectAsync();
            Debug.Log($"[NATS Receiver] Connected locally to {nats_url}");

            // Listen asynchronously in the background
            await foreach (var msg in nats_connection.SubscribeAsync<string>(listen_subject))
            {
                // Note: This runs on a background thread. Debug.Log is thread-safe,
                // but modifying Unity GameObjects/UI requires dispatching to the main thread.
                Debug.Log($"[NATS Receiver] Message on {msg.Subject}: {msg.Data}");
            }
        }
        catch (Exception ex)
        {
            Debug.LogWarning($"[NATS Receiver] Disconnected or Error: {ex.Message}");
        }
    }

    private async void OnDestroy()
    {
        if (nats_connection != null)
        {
            await nats_connection.DisposeAsync();
        }
    }
}