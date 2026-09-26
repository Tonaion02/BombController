using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;
    private int current_direction = -1;

    public void OnEnable()
    {
        GameObject cube = gameObject.transform.GetChild(0).gameObject;
        Renderer renderer = cube.GetComponent<Renderer>();
        renderer.material.color = Color.red;

        WebSocketHandler.on_button_pressed += play_music;
        WebSocketHandler.on_button_pressed += change_color_cube;

        WebSocketHandler.on_button_pressed += dir_cube;
        WebSocketHandler.on_button_released += undir_cube;

        WebSocketHandler.on_device_rotation += change_orientation_cube;

        WebSocketHandler.on_slider_moved += rotate_cube;
    }

    public void OnDisable()
    {
        WebSocketHandler.on_button_pressed -= play_music;
        WebSocketHandler.on_button_pressed -= change_color_cube;

        WebSocketHandler.on_button_pressed -= dir_cube;
        WebSocketHandler.on_button_released -= undir_cube;

        WebSocketHandler.on_device_rotation -= change_orientation_cube;

        WebSocketHandler.on_slider_moved -= rotate_cube;
    }

    public void Start()
    {

    }

    public void Update()
    {
        GameObject cube = gameObject.transform.GetChild(0).gameObject;

        if(current_direction == 0) // T: Forward
        {
            cube.transform.position = new Vector3(cube.transform.position.x + 1, cube.transform.position.y, cube.transform.position.z);
        }
        else if(current_direction == 1) // T: Right
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z - 1);

        }
        else if(current_direction == 2) // T: Backward
        {
            cube.transform.position = new Vector3(cube.transform.position.x - 1, cube.transform.position.y, cube.transform.position.z);
        }
        else if(current_direction == 3) // T: Left
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z + 1);
        }
    }

    private void change_orientation_cube(DeviceRotationEvent device_rotation_event)
    {
        // T: DEBUG
        Debug.Log($"CHANGE ORIENTATION {device_rotation_event.rotation.x}, {device_rotation_event.rotation.y}, {device_rotation_event.rotation.z}, {device_rotation_event.rotation.w}");

        GameObject cube = gameObject.transform.GetChild(0).gameObject;
        // cube.transform.eulerAngles = new Vector3((float)30, 0f, 0f);
        cube.transform.rotation = device_rotation_event.rotation;
    }

    private void dir_cube(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        // Debug.Log("dir_cube");

        if(button_pressed_event.id == "dpad_up")
        {
            current_direction = 0;
        }
        else if(button_pressed_event.id == "dpad_right")
        {
            current_direction = 1;
        }
        else if(button_pressed_event.id == "dpad_down")
        {
            current_direction = 2;
        }
        else if(button_pressed_event.id == "dpad_left")
        {
            current_direction = 3;
        }
    }

    private void undir_cube(ButtonReleasedEvent button_released_event)
    {
        // T: DEBUG
        // Debug.Log("undir_cube");

        if(button_released_event.id == "dpad_up"
        || button_released_event.id == "dpad_right"
        || button_released_event.id == "dpad_down"
        || button_released_event.id == "dpad_left")
        {
            current_direction = -1;
        }
    }

    private void rotate_cube(SliderMovedEvent slider_moved_event)
    {
        if(slider_moved_event.id == "slider1")
        {
            GameObject cube = gameObject.transform.GetChild(0).gameObject;
            cube.transform.eulerAngles = new Vector3(0f, (float)slider_moved_event.value, 0f);
        }
    }

    private void change_color_cube(ButtonPressedEvent button_pressed_event)
    {
        if(button_pressed_event.id == "actionBtn2")
        {
            GameObject cube = gameObject.transform.GetChild(0).gameObject;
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

    private void play_music(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        Debug.Log($"id: {button_pressed_event.id}");

        if(button_pressed_event.id == "actionBtn1")
        {
            sound_manager.play_sfx();
        }
    }
}