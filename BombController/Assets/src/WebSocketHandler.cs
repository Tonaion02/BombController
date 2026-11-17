using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.SceneManagement;
using NATS.Client.Core;





// T: This class has the necessary code to handle the traffic of WebSockets.
public class WebSocketHandler : MonoBehaviour
{
    public static WebSocketHandler instance;

    [Header("Connection Settings")]
    [SerializeField] private string nats_url = "nats://sys_user@127.0.0.1:4222";

    [SerializeField] private string listen_subject = "input.unity.>";
    [SerializeField] private string client_subject = "input.client";
    [SerializeField] private string priv_client_subject = "input.priv";
    // T: This is used to receive the requests for connection of a new device
    [SerializeField] private string connection_request_subject = "connection";
    [SerializeField] private string disconnection_subject = "$SYS.ACCOUNT.*.DISCONNECT";

    private NatsConnection nats_connection;
    private bool is_connecting = false;

    private BombControllerListeners active_listeners;

    // T: This is the queue that is used to store the messages that are received from WebSocket Server(currently NATS).
    // T: The queue is fundemental because messages are received on different threads that come from a pool, whenever they
    // arrive, the queue synchronize messages with the current frame.
    // T: OPT It is possible to optimize this queue, here we can use a queue for a SPSC(Single-Producer-Single-Consumer)
    private readonly ConcurrentQueue<NatsMsg<string>> messages_queue = new ConcurrentQueue<NatsMsg<string>>();
    
    // T: This queue has the same purpose of the queue that is above, but it's used specifically for new connections.
    private readonly ConcurrentQueue<string> new_connections_queue = new ConcurrentQueue<string>();
    private readonly ConcurrentQueue<string> close_connections_queue = new ConcurrentQueue<string>();

    // T: DEBUG (START)
    #if UNITY_EDITOR
        private int count_raw_device_rotation_event = 0;
        private int count_device_motion_event = 0;
    #endif
    // T: DEBUG (END)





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
        if (instance != this)
        {
            return;
        }

        SceneManager.sceneLoaded += on_scene_load;

        on_scene_load(SceneManager.GetActiveScene(), LoadSceneMode.Single);

        _ = connect_and_listen();
    }

    private void OnDisable()
    {
        if (instance != this)
        {
            return;
        }

        SceneManager.sceneLoaded -= on_scene_load;

        _ = cleanup_connection();
    }

    // T: TODO, to me this method with a boolean, doesn't seem really thread-safe
    private async Task connect_and_listen()
    {
        if (is_connecting)
        {
            return;
        }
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

                // T: DEBUG
                // Debug.LogWarning($"[NATS Receiver] Waiting for server (Attempt {retries}/10)...");
                Debug.LogWarning($"[NATS Receiver] Waiting for server (Attempt {retries}/10):\n{ex}");

                await Task.Delay(1000);
            }
        }

        is_connecting = false;

        if (connected && nats_connection != null)
        {
            _ = dispatch_connection_requests();
            _ = dispatch_msgs();
            _ = dispatch_disconnection_requests();
        }
        else
        {
            // T: ERROR
            Debug.LogError("[NATS Receiver] Could not connect to NATS server after 10 attempts.");
        }
    }

    // T: TODO Write a fall-back logic so that is possible to continue listening even after an exception
    private async Task dispatch_connection_requests()
    {
        try
        {
            await foreach (var msg in nats_connection.SubscribeAsync<string>(connection_request_subject))
            {
                // T: DEBUG
                Debug.Log("New connection request!");

                if (! string.IsNullOrEmpty(msg.ReplyTo))
                {
                    string new_client_id = msg.Data;

                    // T: DEBUG
                    Debug.Log($"new_client_id: {new_client_id}");

                    await msg.ReplyAsync();
                    
                    new_connections_queue.Enqueue(new_client_id);
                }
            }
        }
        catch (Exception ex)
        {
            // T: ERROR
            Debug.LogWarning($"[NATS Receiver] Subscription ended or connection lost: {ex.Message}");
        }   
    }

    [Serializable]
    public class ClientNatsSysDisconnectPayload
    {
        public string id;
    }

    [Serializable]
    private class NatsSysDisconnectPayload
    {
        public ClientNatsSysDisconnectPayload client;
        public string reason;
    }

    // T: This Task listen for disconnection events that are generated by
    // NATS when a connection is closed.
    private async Task dispatch_disconnection_requests()
    {
        // T: DEBUG
        // Debug.Log("Listening for disconnection requests");

        try
        {
            await foreach (var msg in nats_connection.SubscribeAsync<string>(disconnection_subject))
            {
                // T: DEBUG
                // Debug.Log($"Arrived a disconnection message: {msg.Subject}, {msg.Data}");

                NatsSysDisconnectPayload disconnection_payload = JsonUtility.FromJson<NatsSysDisconnectPayload>(msg.Data);

                if (disconnection_payload != null && disconnection_payload.client != null)
                {
                    string client_id = disconnection_payload.client.id;
                    close_connections_queue.Enqueue(client_id);
                }
            }
        }
        catch (Exception ex)
        {
            // T: ERROR
            Debug.LogWarning($"[NAST Receiver] Error during handling of disconnection");
        }
    }

    // T: TODO Make possible that even after exception it continue to work
    private async Task dispatch_msgs()
    {
        try
        {
            // T: Safely handle message listening with exception handling
            await foreach (var msg in nats_connection.SubscribeAsync<string>(listen_subject))
            {
                // T: DEBUG
                Debug.Log($"[NATS Receiver] Message on {msg.Subject}: {msg.Data}");

                messages_queue.Enqueue(msg);
            }
        }
        catch (Exception ex)
        {
            // T: ERROR
            Debug.LogWarning($"[NATS Receiver] Subscription ended or connection lost: {ex.Message}");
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
            catch
            {

            }
            finally
            {
                nats_connection = null;
            }
        }
    }

    private async void OnDestroy()
    {
        if (instance != this)
        {
            return;
        }

        await cleanup_connection();
    }





    // T: This function is called when the scene is loaded
    private void on_scene_load(Scene scene, LoadSceneMode scene_mode)
    {
        // T: DEBUG
        Debug.Log($"On Scene load executed");

        active_listeners = null;

        BombControllerListeners[] controllers = UnityEngine.Object.FindObjectsByType<BombControllerListeners>(FindObjectsSortMode.None);

        #if UNITY_EDITOR
            if (controllers.Length == 0)
            {
                // T: ERROR
                Debug.LogWarning($"Not specified a BombController for this scene, you need to specify it.");
                return;
            }
        #endif

        active_listeners = controllers[0];
    }

    private void Update()
    {
        while (close_connections_queue.TryDequeue(out string client_id))
        {
            handle_close_connection(client_id);
        }
 
        while (new_connections_queue.TryDequeue(out string new_connection))
        {
            handle_new_connection(new_connection);
        }

        while (messages_queue.TryDequeue(out NatsMsg<string> msg))
        {
            process_msg(msg);
        }

        #if UNITY_EDITOR
            // T: DEBUG
            // Debug.Log($"count raw device rotation events: {count_raw_device_rotation_event}");
            // Debug.Log($"count device motion events: {count_device_motion_event}");

            count_raw_device_rotation_event = 0;
            count_device_motion_event = 0;
        #endif
    }

    private void handle_close_connection(string client_id)
    {
        #if UNITY_EDITOR
            if (active_listeners == null)
            {
                // T: DEBUG
                Debug.LogWarning($"[WebSocketHandler] missing active listeners, you need to create this object in each scene in Unity");
            }
        #endif

        CloseConnectionEvent close_connection_event = new CloseConnectionEvent() { client_id = client_id };
        active_listeners.on_close_connection?.Invoke(close_connection_event);
    }

    private void handle_new_connection(string msg)
    {
        #if UNITY_EDITOR
            if (active_listeners == null)
            {
                // T: DEBUG
                Debug.LogWarning($"[WebSocketHandler] missing active listeners, you need to create this object in each scene in Unity");
            }
        #endif

        NewConnectionEvent new_connection_event = new NewConnectionEvent() { client_id = msg };
        active_listeners.on_new_connection?.Invoke(new_connection_event);
    }

    // T: Processing messages and generate events for Unity
    // T: OPT Probably it's better to handle like a different hub each category. This will give us some performance boost.
    private void process_msg(NatsMsg<string> msg)
    {
        // T: DEBUG (START)
        #if UNITY_EDITOR
            if (active_listeners == null)
            {
                // T: DEBUG
                Debug.LogWarning($"[WebSocketHandler] missing active listeners, you need to create this object in each scene in Unity");
            }
        #endif
        // T: DEBUG (END)

        try
        {
            // T: OPT Probably this is inefficient, I can evitate to do that using directly the subjects to dispatch
            int first_dot_index = msg.Subject.IndexOf('.') + 1;
            string discard_first_subject = msg.Subject.Substring(first_dot_index);
            first_dot_index = discard_first_subject.IndexOf('.') + 1;
            string category = discard_first_subject.Substring(first_dot_index);

            switch (category)
            {
                case "button_press":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Button pressed");

                    ButtonPressedEvent button_pressed_event = JsonUtility.FromJson<ButtonPressedEvent>(msg.Data);
                    active_listeners.on_button_pressed?.Invoke(button_pressed_event);
                break;

                case "button_released":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Button released");

                    ButtonReleasedEvent button_released_event = JsonUtility.FromJson<ButtonReleasedEvent>(msg.Data);
                    active_listeners.on_button_released?.Invoke(button_released_event);

                    // T: DEBUG
                    Debug.Log($"[NATS Receiver] Button released {button_released_event.id}");
                break;

                case "checkbox_change_state":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Checkbox change state");

                    CheckBoxEvent check_box_event = JsonUtility.FromJson<CheckBoxEvent>(msg.Data);
                    active_listeners.on_checkbox_change_state?.Invoke(check_box_event);

                    // T: TODO It's probably better to apply this logic to all the events...
                    if (check_box_event.forward == true)
                    {
                        check_box_event.forward = false;
                        // T: TODO set the forward field to false, and send that message, not this...
                        send_msg(category, msg.Data);
                    }
                break;

                case "radio_button_change_state":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Radio Button change state");

                    RadioButtonEvent radio_button_event = JsonUtility.FromJson<RadioButtonEvent>(msg.Data);
                    active_listeners.on_radio_button_change_state?.Invoke(radio_button_event);

                    // T: TODO It's probably better to apply this logic to all the events...
                    if (radio_button_event.forward == true)
                    {
                        radio_button_event.forward = false;
                        // T: TODO set the forward field to false, and send that message, not this...
                        send_msg(category, msg.Data);
                    }
                break;

                case "slider_move":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Slider moved");

                    SliderMovedEvent slider_moved_event = JsonUtility.FromJson<SliderMovedEvent>(msg.Data);
                    active_listeners.on_slider_moved?.Invoke(slider_moved_event);

                    // T: TODO It's probably better to apply this logic to all the events...
                    if (slider_moved_event.forward == true)
                    {
                        slider_moved_event.forward = false;
                        // T: TODO set the forward field to false, and send that message, not this...
                        send_msg(category, msg.Data);
                    }
                break;

                case "analog_stick_move":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Analog stick moved");

                    AnalogStickMoveEvent analog_stick_event = JsonUtility.FromJson<AnalogStickMoveEvent>(msg.Data);
                    active_listeners.on_analog_stick_moved?.Invoke(analog_stick_event);
                break;

                case "raw_device_rotation":
                    // T: DEBUG (START)
                    #if UNITY_EDITOR
                        // T: DEBUG
                        Debug.Log($"[NATS Receiver] Raw Device Rotation");
                    #endif
                    // T: DEBUG (END)

                    RawDeviceRotationEvent raw_device_rotation_event = JsonUtility.FromJson<RawDeviceRotationEvent>(msg.Data);
                    active_listeners.on_raw_device_rotation?.Invoke(raw_device_rotation_event);

                    // T: DEBUG (START)
                    #if UNITY_EDITOR
                        count_raw_device_rotation_event += 1;
                    #endif
                    // T: DEBUG (END)
                break;

                case "device_acceleration":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Device Acceleration");

                    // T: DEBUG (START)
                    #if UNITY_EDITOR
                        count_device_motion_event += 1;
                    #endif
                    // T: DEBUG (END)

                    DeviceAccelerationEvent device_acceleration_event = JsonUtility.FromJson<DeviceAccelerationEvent>(msg.Data);
                    active_listeners.on_device_acceleration?.Invoke(device_acceleration_event);
                break;

                default:
                    // T: DEBUG
                    Debug.Log($"[NATS Receiver] Unhandled category: {category}");
                break;
            }
        }
        catch (Exception ex)
        {
            // T: Error
            Debug.LogError($"[NATS Receiver] Error processing message: {ex.Message} \n Stack trace: {ex.StackTrace}");
        }
    }

    // T: This can be used to send a message to a certain subject with some payload
    // T: TODO Check what is the problem with the fact that I omitted 'await'
    public void send_msg(string subject, string payload)
    {
        #if UNITY_EDITOR
            if (nats_connection == null)
            {
                // T: DEBUG
                Debug.LogWarning("[NATS Sender] Connection is not ready yet.");
                return;
            }
        #endif

        try
        {
            subject = client_subject + "." + subject;

            // T: DEBUG
            Debug.Log($"[NATS Sender] Published to '{subject}': {payload}");

            // T: Publish string payload asynchronously to the specified subject
            nats_connection.PublishAsync(subject, payload);
        }
        catch (Exception ex)
        {
            // T: ERROR log if publishing fails
            Debug.LogError($"[NATS Sender] Failed to publish message: {ex.Message}");
        }
    }

    // T: This can be used to send a message to a single client
    public void send_priv_msg(string client_id, string subject, string payload)
    {
        #if UNITY_EDITOR
            if (nats_connection == null)
            {
                // T: DEBUG
                Debug.LogWarning("[NATS Sender] Connection is not ready yet.");
                return;
            }
        #endif

        string final_subject = priv_client_subject + client_id + "." + subject;

        try
        {
            // T: DEBUG
            Debug.Log($"[NATS Sender] Published the private msg {final_subject} : {payload}");

            nats_connection.PublishAsync(final_subject, payload);
        }
        catch (Exception ex)
        {
            // T: ERROR log if publishing fails
            Debug.LogError($"[NATS Sender] Failed to publish private message: {ex.Message}");
        }
    }
}