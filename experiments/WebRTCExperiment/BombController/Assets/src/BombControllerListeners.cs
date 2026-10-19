using System;
using UnityEngine;
using UnityEngine.Events;





public class BombControllerListeners : MonoBehaviour
{
    [Header("Inspector Events")]
    public UnityEvent<ButtonPressedEvent>       on_button_pressed;
    public UnityEvent<ButtonReleasedEvent>      on_button_released;
    public UnityEvent<CheckBoxEvent>            on_checkbox_change_state;
    public UnityEvent<RadioButtonEvent>         on_radio_button_change_state;
    public UnityEvent<SliderMovedEvent>         on_slider_moved;
    public UnityEvent<AnalogStickMoveEvent>     on_analog_stick_moved;
    public UnityEvent<RawDeviceRotationEvent>   on_raw_device_rotation;
    public UnityEvent<DeviceAccelerationEvent>  on_device_acceleration;

    [Header("Connection Events")]
    public UnityEvent<NewConnectionEvent>       on_new_connection;
    public UnityEvent<CloseConnectionEvent>     on_close_connection;

    [Header("WebRTC")]
    public UnityEvent<WebRTCOfferEvent>         on_web_rtc_offer;
    public UnityEvent<WebRTCCandidateEvent>     on_web_rtc_candidate;
}