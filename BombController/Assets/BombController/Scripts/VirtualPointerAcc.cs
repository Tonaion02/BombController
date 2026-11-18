using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;





[Serializable]
public struct AccelDataPoint
{
    public float timestamp;
    public float acceleration;
}

public class VirtualPointerAcc : MonoBehaviour
{
    // T: DEBUG
    #if UNITY_EDITOR
        [SerializeField] private TextMeshProUGUI display_acc;
    #endif

    public List<Vector3> points_buff = new List<Vector3>();

    public Vector2 vp_pos;
    private long start_time_ms;
    // T: This is at milliseconds precision
    public long timestamp_last_acc;
    // T: This is the current velocity vector
    public Vector2 vel;
    [SerializeField] public Canvas target_canvas;
    [SerializeField] public Image virtual_image_pointer;
    // [SerializeField] public TimestampAccelerationGraph acc_graph;
    // [SerializeField] public CustomGraphTab custom_graph_tab;



    public void OnEnable()
    {
        vp_pos = new Vector2(0.0f, 0.0f);
        vel = new Vector2(0.0f, 0.0f);
        timestamp_last_acc = -1;
        start_time_ms = -1;
    }

    public void OnDisable()
    {

    }

    public void Update()
    {
        // T: DEBUG
        // Debug.LogWarning("UPDATE!!!!!");

        // vp_pos.x += vel.x * delta_time_last_acc_f;
        float dt = Time.deltaTime;
        vp_pos.x += vel.x * dt;

        RectTransform rect_transform = target_canvas.GetComponent<RectTransform>();
        float max_w = rect_transform.rect.width / 2f;

        if (vp_pos.x <= -max_w)
        {
            vp_pos.x = -max_w;
        }
        else if (vp_pos.x >= max_w)
        {
            vp_pos.x = max_w;
        }

        virtual_image_pointer.rectTransform.anchoredPosition = vp_pos;
    }

    public void on_recenter_button(ButtonPressedEvent button_pressed_event)
    {
        if (button_pressed_event.id == "recenter")
        {
            // T: DEBUG
            Debug.LogWarning("RECENTER!!!!");

            vp_pos = new Vector2(0.0f, 0.0f);
            vel = new Vector2(0.0f, 0.0f);

            timestamp_last_acc = System.DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            start_time_ms = System.DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        }
    }

    public void on_device_acc(DeviceAccelerationEvent device_acc_event)
    {
        // T: DEBUG
        #if UNITY_EDITOR
            // Debug.Log($"x: {device_acc_event.acceleration.x}\ny: {device_acc_event.acceleration.y}\nz: {device_acc_event.acceleration.z}");
            display_acc.text = $"x: {device_acc_event.acceleration.x}\ny: {device_acc_event.acceleration.y}\nz: {device_acc_event.acceleration.z}\n vel.x: {vel.x}";
        #endif

        if (timestamp_last_acc != -1)
        {
            long new_timestamp_last_acc = System.DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
            float delta_time_last_acc_f = (new_timestamp_last_acc - timestamp_last_acc) / 1000.0f;
            float elapsed_time_from_start = (new_timestamp_last_acc - start_time_ms) / 1000.0f;

            Vector3 acc = device_acc_event.acceleration;

            // T: TODO Reset the velocity when the acceleration is near zero?
            vel.x += acc.x * delta_time_last_acc_f;

            // AccelDataPoint accel_data_point = new AccelDataPoint() { timestamp = (double)(new_timestamp_last_acc / 1000.0), acceleration = acc.x};
            AccelDataPoint accel_data_point = new AccelDataPoint() { timestamp = elapsed_time_from_start, acceleration = acc.x};
            points_buff.Add(new Vector3(accel_data_point.timestamp, accel_data_point.acceleration, 0.0f));

            // T: Update the last acceleration timestamp
            timestamp_last_acc = new_timestamp_last_acc;
        }
    }
}