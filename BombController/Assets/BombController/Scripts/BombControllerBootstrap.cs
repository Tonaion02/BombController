using UnityEngine;





public static class BombControllerBootstrap
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    private static void ensure_core_objects_exist()
    {
        // T: Start the NATS WebSocket server process first (START)
        if (ProcessWebSocketServer.instance == null)
        {
            GameObject server_prefab = Resources.Load<GameObject>("ProcessWebSocketServer");
            if (server_prefab != null)
            {
                Object.Instantiate(server_prefab);
            }
            else
            {
                GameObject server_obj = new GameObject("ProcessWebSocketServer");
                server_obj.AddComponent<ProcessWebSocketServer>();
            }
        }
        // T: Start the NATS WebSocket server process first (END)



        // T: Start the Unity NATS client handler second (START)
        if (WebSocketHandler.instance == null)
        {
            GameObject handler_prefab = Resources.Load<GameObject>("WebSocketHandler");
            if (handler_prefab != null)
            {
                Object.Instantiate(handler_prefab);
            }
            else
            {
                GameObject handler_obj = new GameObject("WebSocketHandler");
                handler_obj.AddComponent<WebSocketHandler>();
            }
        }
        // T: Start the Unity NATS client handler second (END)
    }
}