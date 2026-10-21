import { connect, Events, StringCodec } from "./nats.js";





const CONST = Object.freeze({
    type_btn: 'type-btn',
    type_checkbox: 'type-checkbox',
    type_radio_btn: 'type-radio-button',
    type_radio_grp: 'type-radio-group',
    type_slider: 'type-slider',
    // T: TODO Fix the values(you need to use plain without dot for get by className)
    slider_label: '.type-slider-label',
    type_dpad_area: 'dpad',
    type_dpad_btn: 'dpad-btn',
    type_analog_stick: "type-analog-stick",
    type_device_rotation: "type-device-rotation",
    type_device_acceleration: "type-device-acceleration",

    input_send_subject: "input.unity",
    input_receive_subject: "input.client.>",
    input_priv_receive_subject: "input.priv",
    connection_subject: "connection",

    // T: TODO Check if is it possible to substitute that with something that is better suited to categories
    slider_move_category: "slider_move",
    button_press_category: "button_press",
    button_released_category: "button_released",
    radio_button_change_state_category: "radio_button_change_state",
    checkbox_change_state_category: "checkbox_change_state",
    analog_stick_move_category: "analog_stick_move",
    raw_device_rotation_category: "raw_device_rotation",
    device_rotation_category: "device_rotation",
    device_acceleration_category: "device_acceleration",
    play_sound_category: "remote_play_sound",
    remote_vibrate_category: "remote_vibrate",
    change_controller_category: "change_controller",

    controller_root_div_id: "controller-root"
});





const CONN_DATA = {
    connection: null,
    sub: null,
    priv_sub: null,          // T: This is the private hub where a client will subscribe
    client_id: null,

    client_ip: null,

    server_host: null,

    string_codec: null,
    process_msg: null,
    process_priv_msg: null,
};

async function connect_to_unity(host_ip)
{
    try
    {
        // CONN_DATA.server_host = `wss://${host_ip}:8080`;
        CONN_DATA.server_host = host_ip;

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
        console.log(`Connected to Unity via NATS! client_id: ${CONN_DATA.client_id}`);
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

        // T: DEBUG
        console.log(CONN_DATA.connection.info);

        CONN_DATA.client_ip = CONN_DATA.connection.info.client_ip;

        // T: Establish a Unity connection
        await establish_unity_connection(CONN_DATA.client_id);

        CONN_DATA.sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
        // T: Subscribe to the private hub
        CONN_DATA.priv_sub = CONN_DATA.connection.subscribe(CONST.input_priv_receive_subject + CONN_DATA.client_id + ".>");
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

            // T: Establish a Unity connection
            await establish_unity_connection(CONN_DATA.client_id);

            // T: Receive messages and process them (START)
            CONN_DATA.sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
            // T: Subscribe to the private hub
            CONN_DATA.priv_sub = CONN_DATA.connection.subscribe(CONST.input_priv_receive_subject + CONN_DATA.client_id);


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

            infinite_connect_try();

            // T: TODO It's probably necessary to reset the controller's status
        break;
        }
    }
}

// T: This is the function that is used to establish a connection with Unity.
// T: TODO This can be probably used to exchange some basic informations between client and Unity.
async function establish_unity_connection(client_id)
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
}

// T: This function is used to send a message with WebSocket using NATS.
function send_msg(action, value)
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





function process_msg(msg)
{
    // T: Retrieve category of from the subject
    let first_dot_index = msg.subject.indexOf(".") + 1;
    const discard_category = msg.subject.substring(first_dot_index);
    first_dot_index = discard_category.indexOf(".") + 1;
    const category = discard_category.substring(first_dot_index);

    // T: DEBUG
    console.log(`Received: ${category}`);

    // T: Discard when the message is empty
    if(msg.data == "")
    {
        console.warn("Empty message received in process_msg");
        return;
    }

    // T: Decode the payload from uint8 to json
    const text_payload = CONN_DATA.string_codec.decode(msg.data);
    // T: Parse event from json
    const event = JSON.parse(text_payload);

    // T: DEBUG
    console.log(event);

    if (category == "webrtc_answer")
    {
        // T: DEBUG
        // console.log("webrtc_answer");

        recv_answer(event);
    }
    else if (category == "webrtc_candidate")
    {
        // T: DEBUG
        // console.log("webrtc_candidate");

        recv_candidate(event);
    }
    else
    {
        // T: DEBUG
        console.log(`Not handled category: ${category}`);
    }
}

function process_priv_msg(msg)
{
    // T: DEBUG
    console.log(msg);
}





const WEB_RTC_CONN = {
    connection: null,
    client_ip: null,

    data_channel: null,

    process_msg: null,
}

async function webrtc_connect_to_unity(client_ip)
{
    WEB_RTC_CONN.client_ip = client_ip;
    WEB_RTC_CONN.connection = new RTCPeerConnection({ iceServers: [] });

    WEB_RTC_CONN.connection.onicecandidate = webrtc_on_ice_candidate;

    // T: TODO Give a better name to the channel?
    WEB_RTC_CONN.data_channel = WEB_RTC_CONN.connection.createDataChannel("data");

    // T: Binding of events callback on data channel
    WEB_RTC_CONN.data_channel.onopen    = webrtc_on_open_data_channel;
    WEB_RTC_CONN.data_channel.onmessage = webrtc_on_message_data_channel;
    WEB_RTC_CONN.data_channel.onclose   = webrtc_on_close_data_channel;

    // T: Create the offer to send to Unity
    const offer = await WEB_RTC_CONN.connection.createOffer();
    await WEB_RTC_CONN.connection.setLocalDescription(offer);

    // T: DEBUG
    console.log("[WebRTC] Send offer of conn.");

    const webrtc_offer_conn = {
        sdp: offer.sdp
    };

    send_msg("webrtc_offer", webrtc_offer_conn);
}

function webrtc_on_open_data_channel()
{
    // T: DEBUG
    console.log("[WebRTC] Direct data channel opened.");
}

function webrtc_on_close_data_channel()
{
    // T: DEBUG
    console.log("[WebRTC] Closed data channel.");
}

function webrtc_on_message_data_channel(event)
{
    // T: DEBUG
    console.log("[WebRTC] On message.");
    console.log(event);

    WEB_RTC_CONN.process_msg(event);
}

function webrtc_on_ice_candidate(event)
{
    // T: DEBUG
    console.log("[WebRTC] On IceCandidate.");

    if (! event.candidate)
    {
        return;
    }

    let candidate_string = event.candidate.candidate;

    if (WEB_RTC_CONN.client_ip && candidate_string.includes('.local'))
    {
        candidate_string = candidate_string.replace(/[a-zA-Z0-9-]+\.local/g, WEB_RTC_CONN.client_ip);
    }

    const webrtc_candidate = {
        candidate: candidate_string,
        sdpMid: event.candidate.sdpMid,
        sdpMLineIndex: event.candidate.sdpMLineIndex
    };

    // T: Send the RTCIceCandidate to the other peer
    send_msg("webrtc_candidate", webrtc_candidate);
}

async function recv_answer(event)
{
    // T: DEBUG
    console.log("[WebRTC] Received answer.");

    const sess_desc = new RTCSessionDescription
    ({
        type: "answer",
        sdp: event.sdp
    });

    await WEB_RTC_CONN.connection.setRemoteDescription(sess_desc);
}

function recv_candidate(web_rtc_candidate_event)
{
    // T: DEBUG
    console.log("[WebRTC] Received candidate.");

    WEB_RTC_CONN.connection.addIceCandidate(web_rtc_candidate_event);
}

function webrtc_send_msg(action, value)
{
    // T: DEBUG
    console.log(`[WebRTC] Sending ${action} : ${value}`);

    WEB_RTC_CONN.data_channel.send(`{action:${action},value:${value}}`);
}

function webrtc_process_msg(msg)
{
    // T: DEBUG
    console.log("webrtc_process_msg");
}

// T: TODO Remove this is only for testing
function test_webrtc_send_msg()
{
    WEB_RTC_CONN.data_channel.send("Eh ciao ciao ciao!");
}





async function on_dom_content_load()
{
    eruda.init();

    // T: DEBUG
    console.log("Wewe");

    const target_ip = window.location.hostname;

    CONN_DATA.string_codec = StringCodec();

    CONN_DATA.process_msg = process_msg;
    CONN_DATA.process_priv_msg = process_priv_msg;

    const url_params = new URLSearchParams(window.location.search);
    const websocket_url = url_params.get("websocket");
    await connect_to_unity(websocket_url);

    // T: DEBUG
    console.log(`[Web App] client_ip: ${CONN_DATA.client_ip}`);

    WEB_RTC_CONN.process_msg = webrtc_process_msg;
    await webrtc_connect_to_unity(CONN_DATA.client_ip);

    const button = document.getElementById("button_id_1");
    button.addEventListener("click", () => {
        test_webrtc_send_msg();
    });
}

document.addEventListener('DOMContentLoaded', on_dom_content_load);