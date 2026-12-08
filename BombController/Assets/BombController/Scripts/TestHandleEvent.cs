using System;
using UnityEngine;
using System.Collections.Generic;
using TMPro;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;
    [SerializeField] private float increment = 0.1f;

    [SerializeField] public string priv_client_id;
    [SerializeField] public string controller_name = "config2.html";

    [SerializeField] public ControllersHub controllers_hub;

    private bool forward_dir = false;
    private bool back_dir = false;
    private bool right_dir = false;
    private bool left_dir = false;

    private Vector3 phone_pos;
    // T: DEBUG
    [SerializeField] private TextMeshProUGUI display_acc;

    public void OnEnable()
    {
        phone_pos = new Vector3(0.0f, 0.0f, 0.0f);

        // T: Setup controllers in ControllersHub (START)
        List<string> controllers = new List<string>();
        // controllers.Add("past_controller");
        // controllers.Add("lift_controller");
        controllers.Add("virtual_pointer");
        controllers.Add("virtual_pointer");
        controllers_hub.set_controllers(controllers);
        // T: Setup controllers in ControllersHub (END)
    }

    public void OnDisable()
    {

    }

    public void Start()
    {

    }

    public void Update()
    {
        GameObject cube = gameObject;

        if (forward_dir)
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z + increment);
        }
        if (back_dir)
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z - increment);
        }
        if(right_dir)
        {
            cube.transform.position = new Vector3(cube.transform.position.x + increment, cube.transform.position.y, cube.transform.position.z);
        }
        if(left_dir)
        {
            cube.transform.position = new Vector3(cube.transform.position.x - increment, cube.transform.position.y, cube.transform.position.z);
        }
    }

    public void on_checkobx_change(CheckBoxEvent checkbox_event)
    {

    }

    public void reset_phone_pos()
    {
        // phone_pos = new Vector3() { x = 0.0f, y = 0.0f, z = 0.0f };
        phone_pos = new Vector3(0.0f, 0.0f, 0.0f);
    }

    public void on_device_acceleration(DeviceAccelerationEvent device_acceleration_event)
    {
        phone_pos += device_acceleration_event.acceleration;

        // T: DEBUG
        display_acc.text = $"acc x: {(int)phone_pos.x} y: {(int)phone_pos.y} z: {(int)phone_pos.z}";
    }

    public void dir_cube(ButtonPressedEvent button_pressed_event)
    {
        if(button_pressed_event.id == "dpad_up")
        {
            forward_dir = true;
        }
        else if(button_pressed_event.id == "dpad_right")
        {
            right_dir = true;
        }
        else if(button_pressed_event.id == "dpad_down")
        {
            back_dir = true;
        }
        else if(button_pressed_event.id == "dpad_left")
        {
            left_dir = true;
        }
    }

    public void undir_cube(ButtonReleasedEvent button_released_event)
    {
        if(button_released_event.id == "dpad_up")
        {
            forward_dir = false;
        }
        else if(button_released_event.id == "dpad_right")
        {
            right_dir = false;
        }
        else if(button_released_event.id == "dpad_down")
        {
            back_dir = false;
        }
        else if(button_released_event.id == "dpad_left")
        {
            left_dir = false;
        }
    }

    public void rotate_cube(SliderMovedEvent slider_moved_event)
    {
        if(slider_moved_event.id == "slider1")
        {
            GameObject cube = gameObject;
            cube.transform.eulerAngles = new Vector3(0f, (float)slider_moved_event.value, 0f);
        }
    }

    public void change_color_cube(ButtonPressedEvent button_pressed_event)
    {
        if(button_pressed_event.id == "actionBtn2")
        {
            GameObject cube = gameObject;
            Renderer renderer = cube.GetComponent<Renderer>();

            if(renderer.material.color == Color.red)
            {
                renderer.material.color = Color.blue;
            }
            else
            {
                renderer.material.color = Color.red;
            }
        }
    }

    public void play_music(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        Debug.Log($"id: {button_pressed_event.id}");

        if(button_pressed_event.id == "actionBtn1")
        {
            sound_manager.play_sfx();
        }
    }

    public void remote_play_sound()
    {
        RemoteSoundEvent e = new RemoteSoundEvent();
        e.sound_id = "sound_1.mp3";

        WebSocketHandler.instance.send_msg("remote_play_sound", JsonUtility.ToJson(e));
    }

    // T: TODO It's necessary to create better wrapper methods for all the events
    // that are generated directly from Unity.
    public void remote_vibrate()
    {
        // T: DEBUG
        RemoteVibrateEvent e = new RemoteVibrateEvent {};
        e.vibrations = new List<int>();

        // int[] vibrations = { 200, 30, 200, 30, 200 };
        int[] vibrations = { 100, 10, 100, 10, 100 };

        foreach (int vibration in vibrations)
        {
            e.vibrations.Add(vibration);
        }

        WebSocketHandler.instance.send_msg("remote_vibrate", JsonUtility.ToJson(e));
    }

    public void handle_new_connection(NewConnectionEvent new_connection_event)
    {
        // T: DEBUG
        Debug.Log("New connection detected from TestHandle");
    }

    public void test_priv_msg()
    {
        ChangeControllerEvent change_controller_event = new ChangeControllerEvent();
        change_controller_event.controller_name = controller_name;

        WebSocketHandler.instance.send_priv_msg(priv_client_id, "change_controller", JsonUtility.ToJson(change_controller_event));
    }
}