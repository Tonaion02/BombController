using System;
using UnityEngine;





// T: TODO Create a namespace when you discover how to they really work...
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