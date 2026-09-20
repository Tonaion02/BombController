using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;

    public void OnEnable()
    {
        WebSocketHandler.on_button_pressed += play_music;
    }

    public void OnDisable()
    {
        WebSocketHandler.on_button_pressed -= play_music;
    }

    public void Start()
    {

    }

    public void Update()
    {

    }

    private void play_music(ButtonPressedEvent button_pressed_event)
    {
        // T: DEBUG
        Debug.Log($"id: {button_pressed_event.id}");

        if(button_pressed_event.id == "actionBtn1")
        {
            sound_manager.play_sfx();
        }

        if(button_pressed_event.id == "actionBtn2")
        {
            GameObject cube = gameObject.transform.GetChild(0).gameObject;
            // cube.transform.position = new Vector3(cube.transform.position.x + 20, cube.transform.position.y, cube.transform.position.z);
            cube.transform.eulerAngles = new Vector3(0f, 30f, 0f);

            // T: DEBUG
            // Debug.Log($"transform: {sphere}");
        }
    }
}