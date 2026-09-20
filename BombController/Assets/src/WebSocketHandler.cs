using System;
using System.Collections.Concurrent;
using System.Threading.Tasks;
using UnityEngine;
using NATS.Client.Core;





public class WebSocketHandler : MonoBehaviour
{
    [Header("Connection Settings")]
    [SerializeField] private string nats_url = "nats://127.0.0.1:4222";
    [SerializeField] private string listen_subject = "input.>"; // The '>' wildcard listens to all subtopics

    private NatsConnection nats_connection;

    private readonly ConcurrentQueue<Action> main_thread_actions = new ConcurrentQueue<Action>();

    private void Awake()
    {
        DontDestroyOnLoad(gameObject);
    }

    private async void Start()
    {
        await connect_and_listen();
    }

    // private async Task connect_and_listen()
    // {
    //     try
    //     {
    //         NatsOpts options = new NatsOpts { Url = nats_url };
    //         nats_connection = new NatsConnection(options);
            
    //         await nats_connection.ConnectAsync();
    //         Debug.Log($"[NATS Receiver] Connected locally to {nats_url}");

    //         // T: Listen asynchronously in the background
    //         await foreach (var msg in nats_connection.SubscribeAsync<string>(listen_subject))
    //         {
    //             // Note: This runs on a background thread. Debug.Log is thread-safe,
    //             // but modifying Unity GameObjects/UI requires dispatching to the main thread.
    //             Debug.Log($"[NATS Receiver] Message on {msg.Subject}: {msg.Data}");

    //             process_msg(msg);
    //         }
    //     }
    //     catch (Exception ex)
    //     {
    //         Debug.LogWarning($"[NATS Receiver] Disconnected or Error: {ex.Message}");
    //     }
    // }

    private async Task connect_and_listen()
    {
        bool connected = false;
        int retries = 0;

        while (!connected && retries < 10)
        {
            try
            {
                NatsOpts options = new NatsOpts { Url = nats_url };
                nats_connection = new NatsConnection(options);
                await nats_connection.ConnectAsync();
                connected = true;

                // T: DEBUG
                Debug.Log($"[NATS Receiver] Connected locally to {nats_url}");
            }
            catch (Exception ex)
            {
                retries++;

                // T: DEBUG
                Debug.LogWarning($"[NATS Receiver] Waiting for server (Attempt {retries}/10)...");

                await Task.Delay(1000); // Wait 1 second before retrying
            }
        }

        if (connected)
        {
            // T: Listen asynchronously in the background
            await foreach (var msg in nats_connection.SubscribeAsync<string>(listen_subject))
            {
                // Note: This runs on a background thread. Debug.Log is thread-safe,
                // but modifying Unity GameObjects/UI requires dispatching to the main thread.
                Debug.Log($"[NATS Receiver] Message on {msg.Subject}: {msg.Data}");

                // process_incoming_message(msg.Data);
                process_msg(msg);
            }
        }
    }

    // T: This is the function that is used to process the message
    private void process_msg(NatsMsg<string> msg)
    {
        try
        {
            // T: Extract the category of the message from the Subject of it.
            int first_dot_index = msg.Subject.IndexOf('.') + 1;
            String category = msg.Subject.Substring(first_dot_index, msg.Subject.Length - first_dot_index);

            // T: DEBUG
            Debug.Log($"[NATS Receiver] Category of the message: {category}");

            switch(category)
            {
                case "BUTTON_PRESS":
                // T: DEBUG
                Debug.Log("BUTTON_PRESS");

                break;

                case "SLIDER_MOVE":
                // T: DEBUG
                Debug.Log("SLIDER_MOVE");

                break;

                default:
                // T: DEBUG
                Debug.Log($"[NATS Receiver] Not implemented the code to handle this category {category}");
                break;
            }
        }
        catch(Exception ex)
        {
            // T: Error
            Debug.LogError($"[NATS Receiver] Error during processing of messages: {ex.Message}");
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