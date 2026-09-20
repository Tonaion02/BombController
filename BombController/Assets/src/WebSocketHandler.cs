using System;
using System.Collections.Concurrent;
using System.Threading.Tasks;
using UnityEngine;
using NATS.Client.Core;

public class WebSocketHandler : MonoBehaviour
{
    private static WebSocketHandler instance;

    [Header("Connection Settings")]
    [SerializeField] private string nats_url = "nats://127.0.0.1:4222";
    [SerializeField] private string listen_subject = "input.>";

    private NatsConnection nats_connection;
    private bool is_connecting = false;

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
        Debug.Log("Hello");

        _ = connect_and_listen();
    }

    private void OnDisable()
    {
        _ = cleanup_connection();
    }

    private async Task connect_and_listen()
    {
        if (is_connecting) return;
        is_connecting = true;

        bool connected = false;
        int retries = 0;

        while (!connected && retries < 10)
        {
            try
            {
                var options = new NatsOpts { Url = nats_url };
                nats_connection = new NatsConnection(options);
                await nats_connection.ConnectAsync();
                connected = true;

                Debug.Log($"[NATS Receiver] Connected locally to {nats_url}");
            }
            catch (Exception)
            {
                retries++;
                Debug.LogWarning($"[NATS Receiver] Waiting for server (Attempt {retries}/10)...");
                await Task.Delay(1000);
            }
        }

        is_connecting = false;

        if (connected && nats_connection != null)
        {
            try
            {
                // Safely handle message listening with exception handling
                await foreach (var msg in nats_connection.SubscribeAsync<string>(listen_subject))
                {
                    Debug.Log($"[NATS Receiver] Message on {msg.Subject}: {msg.Data}");
                    process_msg(msg);
                }
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[NATS Receiver] Subscription ended or connection lost: {ex.Message}");
            }
        }
        else
        {
            Debug.LogError("[NATS Receiver] Could not connect to NATS server after 10 attempts.");
        }
    }

    private void process_msg(NatsMsg<string> msg)
    {
        try
        {
            int first_dot_index = msg.Subject.IndexOf('.') + 1;
            string category = msg.Subject.Substring(first_dot_index);

            switch (category)
            {
                case "button_press":
                    Debug.Log("[NATS Receiver] Button pressed");
                break;

                case "slider_move":
                    Debug.Log("[NATS Receiver] Slider moved");
                break;

                default:
                    Debug.Log($"[NATS Receiver] Unhandled category: {category}");
                break;
            }
        }
        catch (Exception ex)
        {
            Debug.LogError($"[NATS Receiver] Error processing message: {ex.Message}");
        }
    }

    private async Task cleanup_connection()
    {
        if (nats_connection != null)
        {
            try
            {
                await nats_connection.DisposeAsync();
            }
            catch { }
            finally
            {
                nats_connection = null;
            }
        }
    }

    private async void OnDestroy()
    {
        await cleanup_connection();
    }
}