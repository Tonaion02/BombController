using UnityEngine;
using System;
using System.Collections.Generic;
using UnityEngine.Events;
using UnityEngine.SceneManagement;





public class ControllersHub : MonoBehaviour
{
    [SerializeField] public List<string> connected_clients = new List<string>();
    public List<string> controllers = new List<string>();

    private BombControllerListeners active_listeners;

    public void Start()
    {

    }

    private void OnEnable()
    {
        SceneManager.sceneLoaded += on_scene_load;
    }

    private void OnDisable()
    {
        SceneManager.sceneLoaded -= on_scene_load;
    }

    private void on_scene_load(Scene scene, LoadSceneMode scene_mode)
    {
        active_listeners = null;

        BombControllerListeners[] controllers = UnityEngine.Object.FindObjectsByType<BombControllerListeners>(FindObjectsSortMode.None);

        #if UNITY_EDITOR
            if (controllers.Length == 0)
            {
                // T: ERROR
                Debug.LogWarning($"Not specified a BombController for this scene, you need to specify it.");
                return;
            }
        #endif

        active_listeners = controllers[0];

        active_listeners.on_new_connection.AddListener(on_new_connection);
        active_listeners.on_close_connection.AddListener(on_close_connection);
    }

    // T: On a new connection, update the list of connected clients and then
    public void on_new_connection(NewConnectionEvent new_connection_event)
    {
        // T: DEBUG
        Debug.Log("New connection in controllers hub!");

        // T: Add the client to the list of connected clients
        string client_id = new_connection_event.client_id;
        connected_clients.Add(client_id);

        if ((connected_clients.Count - 1) <= (controllers.Count - 1))
        {
            ChangeControllerEvent change_controller_event = new ChangeControllerEvent();
            change_controller_event.controller_name = controllers[connected_clients.Count - 1];
            WebSocketHandler.instance.send_priv_msg(client_id, "change_controller", JsonUtility.ToJson(change_controller_event));
        }
        else
        {
            // T: DEBUG
            Debug.Log($"No controller for client: {client_id}");
        }
    }

    public void on_close_connection(CloseConnectionEvent close_connection_event)
    {
        // T: DEBUG
        Debug.Log("Close connection in controllers hub!");

        string client_id = close_connection_event.client_id;

        // T: Remove the client from the list of the connected clients
        connected_clients.Remove(client_id);

        // T: Re-assigning controllers (START)
        // T: TODO This is done very bad...
        int index = 0;
        foreach(var connected_client_id in connected_clients)
        {
            if (index >= controllers.Count)
            {
                break;
            }

            ChangeControllerEvent change_controller_event = new ChangeControllerEvent();
            change_controller_event.controller_name = controllers[index];
            WebSocketHandler.instance.send_priv_msg(connected_client_id, "change_controller", JsonUtility.ToJson(change_controller_event));
        }
        // T: Re-assigning controllers (END)
    }

    // T: Set the new list of controllers
    // T: TODO Probably from here it's necessary to update all the controllers...
    public void set_controllers(List<string> controllers_)
    {
        controllers = controllers_;

        // T: Re-assigning controllers (START)
        int min_size = Math.Min(controllers.Count, connected_clients.Count);

        // T: DEBUG
        Debug.Log($"max={min_size}");

        for(int index = 0; index < min_size; index++)
        {
            ChangeControllerEvent change_controller_event = new ChangeControllerEvent();
            change_controller_event.controller_name = controllers[index];
            string connected_client_id = connected_clients[index];
            WebSocketHandler.instance.send_priv_msg(connected_client_id, "change_controller", JsonUtility.ToJson(change_controller_event));
        }
        // T: Re-assigning controllers (END)
    }
}