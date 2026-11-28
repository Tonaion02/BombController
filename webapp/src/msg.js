import { StringCodec, connect, Events } from "./nats.js";
import { CONST } from "./const.js";





// T: TEMP (START)
// Track every WebSocket nats.ws creates, so we can close the ones it abandons
const NativeWebSocket = window.WebSocket;
let attempt_sockets = [];

window.WebSocket = class extends NativeWebSocket
{
    constructor(...args)
    {
        super(...args);
        attempt_sockets.push(this);
    }
};

function close_attempt_sockets()
{
    for (const ws of attempt_sockets)
    {
        try { ws.close(); } catch (_) {}
    }
    attempt_sockets = [];
}
// T: TEMP (END)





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

let is_connecting = false;





// T: This is only called from outside the module
export async function connect_to_unity(host_ip)
{
    CONN_DATA.server_host = `wss://${host_ip}:8080`;

    // T: Setup string_codec
    CONN_DATA.string_codec = StringCodec();

    await establish_unity_connection();
}

// T: TODO Add mechanism of auto reconnection.
async function establish_unity_connection()
{
    // T: TODO Check if it is necessary
    if(is_connecting)
    {
        return;
    }

    is_connecting = true;

    try
    {
        while (true)
        {
            try
            {
                // T: Cleanup eventual previous connections (START)
                if (CONN_DATA.connection != null)
                {
                    await CONN_DATA.connection.close();
                    CONN_DATA.connection = null;
                }

                CONN_DATA.sub = null;
                CONN_DATA.priv_sub = null;
                // T: Cleanup eventual previous connections (END)

                attempt_sockets = [];

                try 
                {
                    // T: Connect to the WebSocket Server of Unity
                    CONN_DATA.connection = await connect({
                        servers: [CONN_DATA.server_host],
                        reconnect: false,                   // T: Disable the default reconnection mechanism.
                        timeout: 5000,
                        pingInterval: 2000,                  // T: Probe the server every 3 seconds.
                        maxPingOut: 2,                      // T: Fail after 2 consecutive PONGs.
                    });
                }
                catch(err)
                {
                    close_attempt_sockets();
                    throw err;
                }

                attempt_sockets = [];


                CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

                // T: Subscribe to the right topics (START)
                CONN_DATA.sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);

                CONN_DATA.priv_sub = CONN_DATA.connection.subscribe(CONST.input_priv_receive_subject + CONN_DATA.client_id + ".>");
                // T: Subscribe to the right topics (END)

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



                // T: This is necessary because give us the guarantee that Unity is already connected and ready to answer (START)
                const payload = CONN_DATA.string_codec.encode(String(CONN_DATA.client_id));
                await CONN_DATA.connection.request(CONST.connection_subject, payload, { timeout: 3000 });
                // T: This is necessary because give us the guarantee that Unity is already connected and ready to answer (END)

                // T: DEBUG
                console.log("Succseffuly connected!");

                monitor_connection();

                break;
            }
            catch (err)
            {
                // T: DEBUG
                console.log(err);
                console.log("[Web App] Connection failed, retrying in 1000ms...");

                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
        }
    }
    finally
    {
        is_connecting = false;
    }
}

// T: This method is useful to trigger a reconnection, in the case the connection drops.
async function monitor_connection()
{
    for await (const status of CONN_DATA.connection.status())
    {
        switch (status.type)
        {
            case Events.Disconnect:
            case "disconnect":
            case Events.Error:
            case "error":
                // T: DEBUG
                console.log(`[Web App] NATS Connection error: ${status.data}`); 

                // T: TODO Signal outside of this module the error so we can do something of it...

                await establish_unity_connection();
                return;
            break;
        }
    }

    await establish_unity_connection();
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