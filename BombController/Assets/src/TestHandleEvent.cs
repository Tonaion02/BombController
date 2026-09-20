using System;
using UnityEngine;





public class TestHandleEvent : MonoBehaviour
{
    [SerializeField] private SoundManager sound_manager;

    public void OnEnable()
    {
        // T: DEBUG
        // Debug.LogWarning($"Warn! {WebSocketHandler.instance}");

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

    private void play_music(string useless_string)
    {
        sound_manager.play_sfx();

        // T: DEBUG
        Debug.Log($"useless_string: {useless_string}");
    }
}