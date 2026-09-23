// T: Import directly from your local files or CDN
import { connect, StringCodec, Events } from "./nats.js";

const debug_overlay = true;

const target_ip = window.location.hostname;

let connection = null;
let client_id = null;

const type_btn = '.type-btn';
const type_slider = '.type-slider';
const slider_label = '.type-slider-label';
// const type_dpad_btn = ".type-dpad-btn";

const string_codec = StringCodec();

const input_send_subject = "input.unity";
const input_receive_subject = "input.client.>";
const connection_subject = "connection";

// T: TODO Check if is it possible to substitute that with something that is better suited to categories
const slider_move_category = "slider_move";
const button_press_category = "button_press";
const button_released_category = "button_released";

let debug_overlay_x = null;
let debug_overlay_y = null;
let debug_overlay_z = null;

let overlay = null;
let success_connection_text = null;
let error_connection_text = null;
let lost_connection_text = null;

// T: Request a new client id
async function request_client_id()
{
    // T: Establish the id for this client (START)
    try
    {
        const req = "";
        // T: TODO Regulate better the timeout...
        let reply = await connection.request(connection_subject, string_codec.encode(req), { timeout: 3000 });

        reply = string_codec.decode(reply.data);

        return reply;
    }
    catch(err)
    {
        // T: Error
        console.error("No answer for new client id", err);
    }

    throw new Error("Failed to create a new client id");
    // T: Establish the id for this client (END)
}

async function connect_to_unity(host_ip)
{
    const server_host = `wss://${host_ip}:8080`;

    try
    {
        // T: Connect to the WebSocket Server of Unity
        connection = await connect({
            servers: [server_host],
            maxReconnectAttempts: -1,       // T: Keep attempting reconnection indefinitely
            reconnectTimeWait: 500,
        });

        // T: Establish the id for this client with Unity
        client_id = await request_client_id();

        // T: Receive messages and process them (START)
        const sub = connection.subscribe(input_receive_subject);

        // T: TODO Move this out in a another fuction
        (async () => {
            for await (const msg of sub)
            {
                process_msg(msg);
            }
        })();
        // T: Receive messages and process them (END)

        // T: This is an async function that is used to monitor the status
        // of the connection, and to adapt the behaviour of the application
        // on the base of it.
        monitor_connection_status();

        // T: DEBUG
        console.log(`Connected to Unity via NATS! client_id: ${client_id}`);

        // T: Remove the overlay when you are connected
        overlay.classList.add('hidden');
    }
    catch (err)
    {
        overlay.classList.remove('hidden');
        error_connection_text.classList.remove('hidden');

        // T: TODO probably it's necessary to fall-back to a logic of re-connection?

        // T: ERROR
        console.error("Connection to Unity failed:", err);
    }
}

// T: This function is used to monitor the status of the connection.
// The function try the reconnection in the case in which the connection is interrupted.
async function monitor_connection_status()
{
    for await (const status of connection.status())
    {
        switch (status.type)
        {
        case Events.Disconnect:
        case "disconnect":
            // T: DEBUG
            console.warn("[Web App] Lost connection to NATS server.");

            overlay.classList.remove('hidden');
            lost_connection_text.classList.remove('hidden');
        break;

        case Events.Reconnect:
        case "reconnect":
            // T: DEBUG
            console.log(`[Web App] Reconnected to NATS server`);

            overlay.classList.add('hidden');
            lost_connection_text.classList.add('hidden');
        break;

        case Events.Error:
        case "error":
            // T: ERROR
            console.error(`[Web App] NATS Error: ${status.data}`);
            
            overlay.classList.remove('hidden');
            error_connection_text.classList.remove('hidden');
        break;
        }
    }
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
        return;
    }

    // T: Decode the payload from uint8 to json
    const text_payload = string_codec.decode(msg.data);
    // T: Parse event from json
    const event = JSON.parse(text_payload);

    // T: DEBUG
    console.log(event);

    // T: Dispatch messages on the base of the category (START)
    if (category == slider_move_category)
    {
        const value_string = event.value.toString();

        const slider = document.getElementById(event.id);
        slider.value = value_string;
        const slider_display = document.getElementById(event.id + "_sliderDisplay");
        slider_display.textContent = value_string;

        return;
    }
    // T: Dispatch messages on the base of the category (END)
}

// T: On pointerdown
function react_pointer_down(event)
{
    // T: DEBUG
    console.log(event);

    const button = event.target.closest(type_btn);
    if (button)
    {
        const button_id = button.id;

        send_msg(button_press_category, { id: button_id });
 
        return;
    }
}

// T: On pointerup
function react_pointer_up(event)
{
    // T: DEBUG
    console.log(event);

    const button = event.target.closest(type_btn);
    if (button)
    {
        const button_id = button.id;

        send_msg(button_released_category, { id: button_id });

        return;
    }
}

// T: On input reaction
function react_input(event)
{
    // T: DEBUG
    console.log(event);

    const slider = event.target.closest(type_slider);

    if (slider)
    {
        const slider_id = slider.id;
        const slider_val = slider.valueAsNumber;
        const forward = JSON.parse(slider.dataset.forward);

        const slider_display = document.getElementById(slider_id + "_sliderDisplay");
        slider_display.textContent = slider_val;

        // T: DEBUG
        console.log(`Slider [${slider_id}] changed to: ${slider_val} forward: ${forward}`);

        send_msg(slider_move_category, { id: slider_id, value: slider_val, forward: forward});
    }
}

// T: TODO Implement it to detec motion
function react_devicemotion()
{

}

// T: On device rotation
function react_deviceorientation(event)
{
    // T: DEBUG
    console.log(event);

    const alpha = event.alpha; // T: Z-axis rotation (0° to 360°) - Yaw / Compass
    const beta  = event.beta;  // T: X-axis rotation (-180° to 180°) - Pitch (Front/Back)
    const gamma = event.gamma; // T: Y-axis rotation (-90° to 90°) - Roll (Left/Right)

    debug_overlay_x.textContent = `x: ${beta.toFixed(2)}`;
    debug_overlay_y.textContent = `y: ${alpha.toFixed(2)}`;
    debug_overlay_z.textContent = `z: ${gamma.toFixed(2)}`;
}

// T: TODO rename this function, it's more the function to send a message than an input
function send_msg(action, value)
{
    if (!connection)
    {
        return;
    }

    const payload = JSON.stringify(value);

    // T: Publish payload to the subject Unity is listening to
    connection.publish(`${input_send_subject}.${action.toLowerCase()}`, string_codec.encode(payload));

    // T: DEBUG
    console.log("Sent to Unity:", payload);
}

function on_dom_content_loaded()
{
    if(! window.isSecureContext)
    {
        // T: Fatal Error
        console.Error("The context isn't secure, missing certificates");
        return;
    }
    else
    {
        // T: DEBUG
        console.log("The context is secure");
    }

    if (debug_overlay)
    {
        const debug_overlay_element = document.getElementsByClassName("debug-overlay")[0];
        debug_overlay_element.classList.remove("debug-overlay-hidden");

        debug_overlay_x = document.getElementById("debug-overlay-x");
        debug_overlay_y = document.getElementById("debug-overlay-y");
        debug_overlay_z = document.getElementById("debug-overlay-z");
    }

    overlay = document.getElementsByClassName("overlay")[0];
    success_connection_text = document.getElementsByClassName("success-text")[0];
    error_connection_text = document.getElementsByClassName("error-text")[0];
    lost_connection_text = document.getElementsByClassName("lost-conn-text")[0];

    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('input', react_input);

    window.addEventListener('deviceorientation', react_deviceorientation);

    // T: Connect to the 'server'
    connect_to_unity(target_ip);
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);