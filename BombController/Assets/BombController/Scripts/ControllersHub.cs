using UnityEngine;





public class ControllersHub : MonoBehaviour
{
    public readonly List<string> connected_clients = new List<string>();
    public readonly List<string> controllers = new List<string>();

    private BombControllerListeners active_listeners;

    public void Start()
    {

    }

    private void OnEnable()
    {
        SceneManager.sceneLoaded += on_scene_load;

        on_scene_load(SceneManager.GetActiveScene(), LoadSceneMode.Single);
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
    public void on_new_connection(string client_id)
    {
        // T: Add the client to the list of connected clients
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

    public void on_close_connection(string client_id)
    {
        // T: Remove the client from the list of the connected clients (START)
        // T: TODO What in the case the client_id isn't found at all????
        int index = 0;
        foreach(var connected_client_id in connected_clients)
        {
            if (connected_client_id == client_id)
            {
                break;
            }

            index += 1;
        }

        connected_clients.Remove(index);
        // T: Remove the client from the list of the connected clients (END)

        // T: Re-assigning controllers (START)
        // T: This is done very bad...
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
}