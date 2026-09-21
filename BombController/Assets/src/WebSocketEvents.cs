using System;
using UnityEngine;





// T: TODO Probably these are useless...
[Serializable]
public class ConnectionRequest
{
    
}

[Serializable]
public class ConnectionAnswer
{
    public string new_client_id;
}

// T: TODO Create a namespace when you discover how to they really work...
[Serializable]
public class BaseEvent
{
    public string id;           // T: This is the id of the web element that generated the event
    public string client_id;    // T: This is the id that identify a specific user, useful for filtering.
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
public class ToggleSwitchEvent : BaseEvent
{

}