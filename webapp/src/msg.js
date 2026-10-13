import { CONST } from "./const.js";





export const CONN_DATA = {
    connection: null,
    sub: null,
    string_codec: null,
    client_id: null,
};

// T: This is the function that is used to establish a connection with Unity.
// T: TODO This can be probably used to exchange some basic informations between client and Unity.
export async function establish_unity_connection(client_id)
{
    try
    {
        const req = client_id;

        // T: TODO Regulate better the timeout...
        await CONN_DATA.connection.request(CONST.connection_subject, CONN_DATA.string_codec.encode(req), { timeout: 3000 });

        return;
    }
    catch(err)
    {
        // T: Error
        console.error("No answer for establishing connection with Unity", err);
    }

    // throw new Error("Failed to establish a new connection with Unity");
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