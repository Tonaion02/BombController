using System;
using UnityEngine;





[Serializable]
public class BaseEvent
{
    // T: This is the id of the web element that generated the event
    public string id;
}

[Serializable]
public class ButtonPressedEvent : BaseEvent
{

}

[Serializable]
public class ButtonRealsedEvent : BaseEvent
{

}

[Serializable]
public class ToggleSwitchEvent : BaseEvent
{

}

[Serializable]
public class SliderMovedEvent : BaseEvent
{

}

// namespace WebSockeEvents
// {
// }