using System;
using System.Collections.Generic;
using UnityEngine;





// T: WebSocketEvents
// T: These objects represent messages that is sent from webapp client to Unity through WebSocket.
// You can set a callback for each one of this events referring to the object WebSocketHandler and 
// that can be set directly from Unity editor.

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

[Serializable]
public class AnalogStickMoveEvent : BaseEvent
{
    Vector2 vec;
}

// T: TODO Currently unused, we will se if they can be useful
[Serializable]
public class DeviceRotationEvent : BaseEvent
{
    public Quaternion rotation;
}

public class RawDeviceRotationEvent : BaseEvent
{
    public int alpha;
    public int beta;
    public int gamma;
}

[Serializable]
public class ToggleSwitchEvent : BaseEvent
{

}

// T: TODO Clear better what are these things... they are not events basically
[Serializable]
public class RemoteVibrateEvent
{
    public List<int> vibrations;
}