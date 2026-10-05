using System;
using System.Collections.Concurrent;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.Events;
using NATS.Client.Core;





// T: This is a WebSocketHandler
public class WebSocketHandler : MonoBehaviour
{
    public static WebSocketHandler instance;

    [Header("Connection Settings")]
    [SerializeField] private string nats_url = "nats://127.0.0.1:4222";

    [SerializeField] private string listen_subject = "input.unity.>";
    [SerializeField] private string client_subject = "input.client";
    // T: This is used to receive the requests for connection of a new device
    [SerializeField] private string connection_request_subject = "connection";

    private NatsConnection nats_connection;
    private bool is_connecting = false;

    [Header("Inspector Events")]    
    public UnityEvent<ButtonPressedEvent>       on_button_pressed;
    public UnityEvent<ButtonReleasedEvent>      on_button_released;
    public UnityEvent<CheckBoxEvent>            on_checkbox_change_state;
    public UnityEvent<RadioButtonEvent>         on_radio_button_change_state;
    public UnityEvent<SliderMovedEvent>         on_slider_moved;
    public UnityEvent<AnalogStickMoveEvent>     on_analog_stick_moved;
    public UnityEvent<DeviceRotationEvent>      on_device_rotation;
    public UnityEvent<RawDeviceRotationEvent>   on_raw_device_rotation;

    // T: This is the queue that is used to store the messages that are received
    // T: OPT It is possible to optimize this queue, here we can use a queue for a SPSC(Single-Producer-Single-Consumer)
    private readonly ConcurrentQueue<NatsMsg<string>> messages_queue = new ConcurrentQueue<NatsMsg<string>>();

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
        _ = connect_and_listen();
    }

    private void OnDisable()
    {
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
                Debug.LogWarning($"[NATS Receiver] Waiting for server (Attempt {retries}/10)...");

                await Task.Delay(1000);
            }
        }

        is_connecting = false;

        if (connected && nats_connection != null)
        {
            _ = dispatch_connection_requests();
            _ = dispatch_msgs();
        }
        else
        {
            // T: ERROR
            Debug.LogError("[NATS Receiver] Could not connect to NATS server after 10 attempts.");
        }
    }

    private async Task dispatch_connection_requests()
    {
        try
        {
            await foreach (var msg in nats_connection.SubscribeAsync<string>(connection_request_subject))
            {
                // T: DEBUG
                Debug.Log("New connection request!");

                // T: TODO Check if the new generated client is different from the ones that I've already generated
                string new_client_id = Guid.NewGuid().ToString();

                if (!string.IsNullOrEmpty(msg.ReplyTo))
                {
                    await msg.ReplyAsync(new_client_id);
                }
            }
        }
        catch (Exception ex)
        {
            // T: ERROR
            Debug.LogWarning($"[NATS Receiver] Subscription ended or connection lost: {ex.Message}");
        }
    }

    private async Task dispatch_msgs()
    {
        try
        {
            // Safely handle message listening with exception handling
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
        await cleanup_connection();
    }





    private void Update()
    {
        while (messages_queue.TryDequeue(out NatsMsg<string> msg))
        {
            process_msg(msg);
        }
    }

    // T: Processing messages and generate events for Unity
    private void process_msg(NatsMsg<string> msg)
    {
        try
        {
            int first_dot_index = msg.Subject.IndexOf('.') + 1;
            string discard_first_subject = msg.Subject.Substring(first_dot_index);
            first_dot_index = discard_first_subject.IndexOf('.') + 1;
            string category = discard_first_subject.Substring(first_dot_index);

            // T: OPT Probably this is inefficient, I can evitate to do that using directly the subjects to dispatch
            // BaseEvent base_event = JsonUtility.FromJson<BaseEvent>(msg.Data);

            switch (category)
            {
                case "button_press":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Button pressed");

                    ButtonPressedEvent button_pressed_event = JsonUtility.FromJson<ButtonPressedEvent>(msg.Data);
                    on_button_pressed?.Invoke(button_pressed_event);
                break;

                case "button_released":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Button released");

                    ButtonReleasedEvent button_released_event = JsonUtility.FromJson<ButtonReleasedEvent>(msg.Data);
                    on_button_released?.Invoke(button_released_event);

                    // T: DEBUG
                    Debug.Log($"[NATS Receiver] Button released {button_released_event.id}");
                break;

                case "checkbox_change_state":
                    // T: DEBUG
                    Debug.Log("[NATS Receiver] Checkbox change state");

                    CheckBoxEvent check_box_event = JsonUtility.FromJson<CheckBoxEvent>(msg.Data);
                    on_checkbox_change_state?.Invoke(check_box_event);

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
                    on_radio_button_change_state?.Invoke(radio_button_event);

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
                    on_slider_moved?.Invoke(slider_moved_event);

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
                    on_analog_stick_moved?.Invoke(analog_stick_event);
                break;

                case "device_rotation":
                    // T: DEBUG
                    // Debug.Log($"[NATS Receiver] Device rotation");

                    DeviceRotationEvent device_rotation_event = JsonUtility.FromJson<DeviceRotationEvent>(msg.Data);
                    on_device_rotation?.Invoke(device_rotation_event);
                break;

                case "raw_device_rotation":
                    // T: DEBUG
                    Debug.Log($"[NATS Receiver] Raw Device Rotation");

                    RawDeviceRotationEvent raw_device_rotation_event = JsonUtility.FromJson<RawDeviceRotationEvent>(msg.Data);
                    on_raw_device_rotation?.Invoke(raw_device_rotation_event);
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
            Debug.LogError($"[NATS Receiver] Error processing message: {ex.Message}");
        }
    }

    // T: This can be used to send a message to a certain subject with some payload
    // T: TODO Check what is the problem with the fact that I omitted 'await'
    public void send_msg(string subject, string payload)
    {
        if (nats_connection == null)
        {
            // T: DEBUG
            Debug.LogWarning("[NATS Sender] Connection is not ready yet.");
            return;
        }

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

    // T: TODO In the future this method will be removed, it's only for testing purpose to test
    // if the connection is ready and everything works.
    public void test_send_msg()
    {
        if (nats_connection == null)
        {
            // T: DEBUG
            Debug.LogWarning("[NATS Sender] Connection is not ready yet.");
            return;
        }

        try
        {
            // T: DEBUG
            Debug.Log($"[NATS Sender] Published a test message");

            // T: Publish string payload asynchronously to the specified subject
            nats_connection.PublishAsync("input.test_send_msg", "");
        }
        catch (Exception ex)
        {
            // T: ERROR log if publishing fails
            Debug.LogError($"[NATS Sender] Failed to publish message: {ex.Message}");
        }
    }
}