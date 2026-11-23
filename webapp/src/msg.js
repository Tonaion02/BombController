import { connect, Events } from "./nats.js";
import { CONST } from "./const.js";





export const CONN_DATA = {
    connection: null,
    sub: null,
    priv_sub: null,          // T: This is the private hub where a client will subscribe
    client_id: null,

    server_host: null,

    string_codec: null,
    process_msg: null,
    process_priv_msg: null,
};

export async function connect_to_unity(host_ip)
{
    try
    {
        CONN_DATA.server_host = `wss://${host_ip}:8080`;

        await infinite_connect_try();

        // T: Receive messages and process them (START)
        // T: TODO Move this out in a another fuction
        (async () => {
            for await (const msg of CONN_DATA.sub)
            {
                CONN_DATA.process_msg(msg);
            }
        })();

        // T: TODO Move this out in a another fuction
        (async () => {
            for await (const priv_msg of CONN_DATA.priv_sub)
            {
                CONN_DATA.process_priv_msg(priv_msg);
            }
        })();
        // T: Receive messages and process them (END)

        // T: This is an async function that is used to monitor the status
        // of the connection, and to adapt the behaviour of the application
        // on the base of it.
        monitor_connection_status();

        // T: DEBUG
        // console.log(`Connected to Unity via NATS! client_id: ${CONN_DATA.client_id}`);
    }
    catch (err)
    {
        // T: TODO probably it's necessary to fall-back to a logic of re-connection?

        // T: ERROR
        console.error("Connection to Unity failed:", err);
    }
}

async function infinite_connect_try()
{
    try
    {
        // T: Connect to the WebSocket Server of Unity
        CONN_DATA.connection = await connect({
            servers: [CONN_DATA.server_host],
            maxReconnectAttempts: -1,       // T: Keep attempting reconnection indefinitely
            reconnectTimeWait: 500,
            pingInterval: 3000,             // T: Probe the server every 3 seconds
            maxPingOut: 2,                  // T: Fail after 2 consecutive PONGs
        });

        CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

        CONN_DATA.sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
        // T: Subscribe to the private hub
        CONN_DATA.priv_sub = CONN_DATA.connection.subscribe(CONST.input_priv_receive_subject + CONN_DATA.client_id + ".>");

        // T: Establish a Unity connection
        await establish_unity_connection(CONN_DATA.client_id);
    }
    catch(ex)
    {
        // T: ERROR
        console.error("[Web App] Error during connection to NATS: ", ex);

        await infinite_connect_try();
    }
}

// T: This function is used to monitor the status of the connection.
// The function try the reconnection in the case in which the connection is interrupted.
async function monitor_connection_status()
{
    for await (const status of CONN_DATA.connection.status())
    {
        switch (status.type)
        {
        case Events.Disconnect:
        case "disconnect":
            // T: DEBUG
            console.warn("[Web App] Lost connection to NATS server.");
        break;

        case Events.Reconnect:
        case "reconnect":
            // T: DEBUG
            console.log(`[Web App] Reconnected to NATS server`);

            // T: TODO Duplicated code (START)
            // T: Here we will try to establish-connection with controller another time (START)
            // T: TODO Here there is a little bit of duplicated code
            CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

            // T: Receive messages and process them (START)
            // T: This seems to be useless
            // CONN_DATA.sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
            
            // T: Subscribe to the private hub
            CONN_DATA.priv_sub = CONN_DATA.connection.subscribe(CONST.input_priv_receive_subject + CONN_DATA.client_id + ".>");

            // T: TODO Move this out in a another fuction
            (async () => {
                for await (const priv_msg of CONN_DATA.priv_sub)
                {
                    CONN_DATA.process_priv_msg(priv_msg);
                }
            })();

            // T: Establish a Unity connection
            establish_unity_connection(CONN_DATA.client_id);

            // T: Here we will try to establish-connection with controller another time (END)
            // T: TODO Duplicated code (END)

            // T: DEBUG
            console.log(`[Web App] Reconnected to Unity with client_id: ${CONN_DATA.client_id}`);

            // T: TODO It's probably necessary to reset the controller's status
        break;

        case Events.Error:
        case "error":
            // T: ERROR
            console.error(`[Web App] NATS Error: ${status.data}`);

            // T: TODO It's probably necessary to reset the controller's status
        break;
        }
    }
}

// T: This is the function that is used to establish a connection with Unity.
// T: TODO This can be probably used to exchange some basic informations between client and Unity.
// export async function establish_unity_connection(client_id)
// {
//     try
//     {
//         const req = client_id;

//         // T: DEBUG
//         console.log(`attempt connection: ${client_id}`);

//         // T: TODO Regulate better the timeout...
//         await CONN_DATA.connection.request(CONST.connection_subject, CONN_DATA.string_codec.encode(req), { timeout: 3000 });

//         return;
//     }
//     catch(err)
//     {
//         // T: Error
//         console.error("No answer for establishing connection with Unity", err);
//     }
// }
export async function establish_unity_connection(client_id, infinite_connect_try = true)
{
    const payload = CONN_DATA.string_codec.encode(String(client_id));

    while (true)
    {
        // T: Stop if infinite retry is disabled, socket closed, or a newer client_id replaced this one
        if (!infinite_connect_try || CONN_DATA.connection.isClosed() || CONN_DATA.client_id !== client_id)
        {
            return;
        }

        try
        {
            // T: DEBUG
            console.log(`attempt connection: ${client_id}`);

            await CONN_DATA.connection.request(CONST.connection_subject, payload, { timeout: 3000 });

            // T: DEBUG
            console.log(`Connected to Unity via NATS! client_id: ${CONN_DATA.client_id}`);

            return;
        }
        catch (err)
        {
            // T: WARNING
            console.warn("Unity not ready yet...", err.message);

            await new Promise((resolve) => setTimeout(resolve, 500));
        }
    }
}

export function send_msg(action, value)
{
    if (! CONN_DATA.connection)
    {
        return;
    }

    const payload = JSON.stringify(value);

    // T: Publish payload to the subject Unity is listening to
    CONN_DATA.connection.publish(`${CONST.input_send_subject}.${action.toLowerCase()}`, CONN_DATA.string_codec.encode(payload));

    // T: DEBUG
    console.log("Sent to Unity:", payload);
}