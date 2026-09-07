using UnityEngine;
using WebSocketServer;

public class WebSocketHandler : MonoBehaviour
{
    [SerializeField] private WebSocketServer.WebSocketServer webSocketServer;

    void OnEnable()
    {

    }

    private void handle_connection(WebSocketConnection connection)
    {
        Debug.Log("New connection");
    }

    private void handle_message(WebSocketMessage message)
    {
        Debug.Log("New message exchanged");
    }

    void Start()
    {
        webSocketServer.onOpen.AddListener(handle_connection);
        webSocketServer.onMessage.AddListener(handle_message);        
    }

    void Update()
    {
        
    }
}
