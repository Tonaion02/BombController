using UnityEngine;
using System.Collections.Generic;

using WebSocketServer;





public class WebSocketHandler : MonoBehaviour
{
    [SerializeField] private WebSocketServer.WebSocketServer webSocketServer;
    public string target_id;

    void OnEnable()
    {

    }

    private void handle_open_connection(WebSocketConnection connection)
    {
        Debug.Log("New connection");

        webSocketServer.sessions[connection.id] = connection;

        connection.Send("{}");
    }

    private void handle_message(WebSocketMessage message)
    {
        Debug.Log($"New message exchanged with: {message.connection.id}");
    }

    private void handle_close_connection(WebSocketConnection connection)
    {
        // T: Remove the connection from the hash map
        webSocketServer.sessions.Remove(connection.id);
    }

    // T: TODO Probably it's more correct to send a WebSocketMessage...
    private void send_message(string session_id, string message)
    {
        WebSocketConnection session;
        webSocketServer.sessions.TryGetValue(session_id, out session);
        session.Send(message);
    }

    public void send_message_2()
    {
        this.send_message(target_id, "{  }");
    }

    void Start()
    {
        webSocketServer.onOpen.AddListener(handle_open_connection);
        webSocketServer.onMessage.AddListener(handle_message);
        webSocketServer.onClose.AddListener(handle_close_connection);
    }

    void Update()
    {
        
    }
}