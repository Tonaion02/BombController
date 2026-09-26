using System;
using UnityEngine;





// T: TODO Create a namespace when you discover how to they really work...
[Serializable]
public class BaseEvent
{
    public string id;           // T: This is the id of the web element that generated the event
    public string client_id;    // T: This is the id that identify a specific user, useful for filtering.
    public bool forward;        // T: This is used to indicate if it's necessary to forward the message to other clients.
}

[Serializable]
public class ButtonPressedEvent : BaseEvent
{

}

[Serializable]
public class ButtonReleasedEvent : BaseEvent
{

}

// T: TODO Probably it's necessary implement a different version of the slider for the float
[Serializable]
public class SliderMovedEvent : BaseEvent
{
    public int value;
}

// T: TODO This event needs to be defined better
// [Serializable]
// public class DeviceRotationEvent : BaseEvent
// {
//     public int alpha;
//     public int beta;
//     public int gamma;
// }

// T: Represent the rotation of the device through quaternions
[Serializable]
public class DeviceRotationEvent : BaseEvent
{
    public Quaternion rotation;
}

public class DeviceRotationEvent2 : BaseEvent
{
    public int alpha;
    public int beta;
    public int gamma;
}

[Serializable]
public class ToggleSwitchEvent : BaseEvent
{

}

[Serializable]
public class AnalogStickMoveEvent : BaseEvent
{
    public float x;
    public float y;
}