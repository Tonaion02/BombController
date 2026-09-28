using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;
    private int current_direction = -1;

    public void OnEnable()
    {
        // WebSocketHandler.instance.on_button_pressed.AddListener(play_music);
        // WebSocketHandler.instance.on_button_pressed.AddListener(change_color_cube);
        // WebSocketHandler.instance.on_button_pressed.AddListener(dir_cube);
        // WebSocketHandler.instance.on_button_released.AddListener(undir_cube);
        // WebSocketHandler.instance.on_slider_moved.AddListener(rotate_cube);
    }

    public void OnDisable()
    {
        // WebSocketHandler.instance.on_button_pressed.RemoveListener(play_music);
        // WebSocketHandler.instance.on_button_pressed.RemoveListener(change_color_cube);
        // WebSocketHandler.instance.on_button_pressed.RemoveListener(dir_cube);
        // WebSocketHandler.instance.on_button_released.RemoveListener(undir_cube);
        // WebSocketHandler.instance.on_slider_moved.RemoveListener(rotate_cube);
    }

    public void Start()
    {

    }

    public void Update()
    {
        GameObject cube = gameObject;

        if(current_direction == 0) // T: Forward
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z + 1);
        }
        else if(current_direction == 1) // T: Right
        {
            cube.transform.position = new Vector3(cube.transform.position.x + 1, cube.transform.position.y, cube.transform.position.z);
        }
        else if(current_direction == 2) // T: Backward
        {
            cube.transform.position = new Vector3(cube.transform.position.x, cube.transform.position.y, cube.transform.position.z - 1);
        }
        else if(current_direction == 3) // T: Left
        {
            cube.transform.position = new Vector3(cube.transform.position.x - 1, cube.transform.position.y, cube.transform.position.z);
        }
    }

    public void dir_cube(ButtonPressedEvent button_pressed_event)
    {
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

    public void undir_cube(ButtonReleasedEvent button_released_event)
    {
        if(button_released_event.id == "dpad_up"
        || button_released_event.id == "dpad_right"
        || button_released_event.id == "dpad_down"
        || button_released_event.id == "dpad_left")
        {
            current_direction = -1;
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
}