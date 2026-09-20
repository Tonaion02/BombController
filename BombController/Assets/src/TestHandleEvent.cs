using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;

    public void OnEnable()
    {
        GameObject cube = gameObject.transform.GetChild(0).gameObject;
        Renderer renderer = cube.GetComponent<Renderer>();
        renderer.material.color = Color.red;

        WebSocketHandler.on_button_pressed += play_music;
        WebSocketHandler.on_button_pressed += change_color_cube;
        WebSocketHandler.on_slider_moved += rotate_cube;
    }

    public void OnDisable()
    {
        WebSocketHandler.on_button_pressed -= play_music;
        WebSocketHandler.on_button_pressed -= change_color_cube;
        WebSocketHandler.on_slider_moved -= rotate_cube;
    }

    public void Start()
    {

    }

    public void Update()
    {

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