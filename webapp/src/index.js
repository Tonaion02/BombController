// T: Import directly from your local files or CDN
import { connect, StringCodec, Events } from "./nats.js";
import { Vector2 } from './vector2.js';
import { Vector3 } from "./vector3.js";

const target_ip = window.location.hostname;

let connection = null;
let client_id = null;

const type_btn = 'type-btn';
const type_slider = 'type-slider';
// T: TODO Fix the values(you need to use plain without dot for get by className)
const slider_label = '.type-slider-label';
const type_dpad_area = 'dpad';
const type_dpad_btn = 'dpad-btn';
const type_analog_stick = "type-analog-stick";
const type_device_rotation = "type-device-rotation";

const string_codec = StringCodec();

const input_send_subject = "input.unity";
const input_receive_subject = "input.client.>";
const connection_subject = "connection";

// T: TODO Check if is it possible to substitute that with something that is better suited to categories
const slider_move_category = "slider_move";
const button_press_category = "button_press";
const button_released_category = "button_released";
const analog_stick_move_category = "analog_stick_move";
const raw_device_rotation_category = "raw_device_rotation";
const device_rotation_category = "device_rotation";

const controller_root_div_id = "controller-root";





// T: The state that is necessary to keep in memory to make possible that inputs work correctly.
let input_data =
{
    // T: These are variables that represent angles of rotation of a phone
    alpha: 0,
    beta: 0,
    gamma: 0,

    // T: These is used to keep in memory that we are dragging an analog stick
    analog_sticks: new Map(),
    dpad_buttons: new Map(),

    dpad_pointers: new Map(),

    phone_orientation: null,

    // T: TODO Probably the difference between right and left landscape is useless
    controller_orientation: "portrait"
    // controller_orientation: "left_landscape"
};

// T: This function is used to setup input
function setup_input()
{
    const analog_stick_elements = document.getElementsByClassName(type_analog_stick);

    for(const analog_stick_el of analog_stick_elements)
    {
        input_data.analog_sticks.set(analog_stick_el.id, { drag: false });
    }

    // T: Detect screen orientation type (START)
    if (screen.orientation.type.startsWith("landscape"))
    {
        input_data.phone_orientation = "landscape";
    }
    else
    {
        input_data.phone_orientation = "portrait";
    }

    // T: DEBUG
    console.log(`phone orientation: ${input_data.phone_orientation}`);
    // T: Detect screen orientation type (END)
}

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

// T: DEBUG (purely for debug purpose)
function debug_draw_vec2d_knob(knob_vec)
{
    const debug_vec2d_knob_line = document.getElementsByClassName("debug-overlay-vector2d-line-display")[0];

    // T: Invert the coordinates on y
    knob_vec.y = -knob_vec.y;

    const radians_angle = Math.atan2(knob_vec.y, knob_vec.x);
    let degrees = radians_angle * (180 / Math.PI);

    if (degrees < 0)
    {
        degrees += 360;
    }

    // T: Rotate of 90 degrees and bring it in 0 - 360 degrees range
    degrees = (degrees + 90) % 360;

    debug_vec2d_knob_line.style.transform = `rotate(${degrees}deg)`;

    const magnitude = Math.sqrt(knob_vec.x * knob_vec.x + knob_vec.y * knob_vec.y);
    const h = magnitude * 25;
    const top_ = 25 - h;

    debug_vec2d_knob_line.style.height = `${h}px`;
    debug_vec2d_knob_line.style.top = `${top_}px`;
}

// T: Move the circle that represent the knob of the analog-stick in a certain 
// position(the position specified is the position of the center).
// T: TODO Make it variable the displacement that is added to the position
function move_knob(analog_stick, new_pos)
{
    // T: Retrieve the rect that is the bounding box of the base analog-stick
    const rect = analog_stick.getBoundingClientRect();

    const knob_analog_stick = analog_stick.children[0];

    // T: This is the basic displacement of the analog stick web element
    const knob_analog_stick_displ = new Vector2(10, 10);

    const pos = new_pos.clone();

    pos.x = pos.x * (rect.width / 2) + knob_analog_stick_displ.x;
    pos.y = pos.y * (rect.height / 2) + knob_analog_stick_displ.y;

    // T: TODO Probably it's necessary to add the difference between 
    knob_analog_stick.style.left = `${pos.x}px`;
    knob_analog_stick.style.top = `${pos.y}px`;
}

// T: This function return a vector v that represent the position of the analog stick.
// v = {x, y} with x and y that are in the range [-1, 1].
function retrieve_coords_analog_stick(analog_stick, event)
{
    // T: Retrieve the rect that is around the touch area of the analog stick
    const rect = analog_stick.getBoundingClientRect();

    const loc = new Vector2(0, 0);
    loc.x = event.clientX - rect.left;
    loc.y = event.clientY - rect.top;

    // T: Width must be the same of height
    const center = new Vector2(rect.width / 2, rect.height / 2);

    let delta = new Vector2(loc.x - center.x, loc.y - center.y);

    // T: Normalize coordinates
    // T: TODO Decide the precision of the coordinates
    delta.x = delta.x / (rect.width / 2);
    delta.y = delta.y / (rect.height / 2);

    if (input_data.phone_orientation == "landscape")
    {
        const t = delta.x;
        delta.x = - delta.y;
        delta.y = t;
    }

    return delta;
}

// T: This is the function that is used to retrieve all the active buttons of dpad
function get_total_active_dpad_buttons()
{
    const total = new Set();
    for(const finger_set of input_data.dpad_pointers.values())
    {
        for(const btn_id of finger_set)
        {
            total.add(btn_id);
        }
    }
    return total;
}

// T: This is the function that is used to detect what buttons are pressed of a specific dpad
function buttons_pressed_dpad(dpad, event)
{
    const touch = new Vector2(event.clientX, event.clientY);

    const finger_radius = 12;

    const buttons = dpad.querySelectorAll('.' + type_dpad_btn);
    const finger_active = new Set();

    // T: Check for collision from finger with all the buttons of this dpad (START)
    for(const btn of buttons)
    {
        const rect = btn.getBoundingClientRect();

        const overlap = (
            touch.x + finger_radius >= rect.left &&
            touch.x - finger_radius <= rect.right &&
            touch.y + finger_radius >= rect.top &&
            touch.y - finger_radius <= rect.bottom
        );

        if (overlap)
        {
            finger_active.add(btn.id);
        }
    }
    // T: Check for collision from finger with all the buttons of this dpad (END)

    const prev_total = get_total_active_dpad_buttons();

    input_data.dpad_pointers.set(event.pointerId, finger_active);

    const new_total = get_total_active_dpad_buttons();

    for(const btn_id of new_total)
    {
        if (! prev_total.has(btn_id))
        {
            const btn = document.getElementById(btn_id);
            if (btn)
            {
                btn.classList.add("is-pressed");

                send_msg(button_press_category, { client_id: client_id, id: btn_id });
            }
        }
    }

    for(const btn_id of prev_total)
    {
        if (! new_total.has(btn_id))
        {
            const btn = document.getElementById(btn_id);
            if (btn)
            {
                btn.classList.remove("is-pressed");

                send_msg(button_released_category, { client_id: client_id, id: btn_id });
            }
        }
    }
}

// T: Clear the states of buttons pressed
function clear_button_pressed(dpad, event)
{
    if (! input_data.dpad_pointers.has(event.pointerId))
    {
        return;
    }

    const prev_total = get_total_active_dpad_buttons();

    // T: Remove fingers from tracking
    input_data.dpad_pointers.delete(event.pointerId);

    const new_total = get_total_active_dpad_buttons();

    for(const btn_id of prev_total)
    {
        if (! new_total.has(btn_id))
        {
            const btn = document.getElementById(btn_id);
            if (btn)
            {
                btn.classList.remove("is-pressed");

                send_msg(button_released_category, { client_id: client_id, id: btn_id });
            }
        }
    }
}

// T: On pointerdown
function react_pointer_down(event)
{
    // T: DEBUG
    console.log(event);

    const button = event.target.closest("." + type_btn);
    if (button)
    {
        const button_id = button.id;

        // T: Add the style to indicate that is clicked
        button.classList.add("is-pressed");

        send_msg(button_press_category, { client_id: client_id, id: button_id });
 
        return;
    }

    const dpad = event.target.closest("." + type_dpad_area);
    if (dpad)
    {
        dpad.setPointerCapture(event.pointerId);
        buttons_pressed_dpad(dpad, event);
        return;
    }

    const analog_stick = event.target.closest("." + type_analog_stick);
    if (analog_stick)
    {
        // T: DEBUG
        console.log("analog stick click");

        const analog_stick_id = analog_stick.id;

        const analog_stick_coords = retrieve_coords_analog_stick(analog_stick, event);

        let analog_stick_state = input_data.analog_sticks.get(analog_stick_id);
        analog_stick_state.drag = true;
        input_data.analog_sticks.set(analog_stick_id, analog_stick_state);

        analog_stick.setPointerCapture(event.pointerId);

        move_knob(analog_stick, analog_stick_coords);

        // T: DEBUG
        debug_draw_vec2d_knob(analog_stick_coords);

        send_msg(analog_stick_move_category, { client_id: client_id, id: analog_stick_id, vec: analog_stick_coords });

        return;
    }
}

// T: On pointerup
function react_pointer_up(event)
{
    // T: DEBUG
    console.log(event);

    const button = event.target.closest("." + type_btn);
    if (button)
    {
        const button_id = button.id;

        // T: Remove the style because it's not pressed anymore
        button.classList.remove("is-pressed");

        send_msg(button_released_category, { client_id: client_id, id: button_id });

        return;
    }

    if (input_data.dpad_pointers.has(event.pointerId))
    {
        const dpad = event.target.closest("." + type_dpad_area);
        if (dpad && dpad.hasPointerCapture(event.pointerId))
        {
            dpad.releasePointerCapture(event.pointerId);
        }

        clear_button_pressed(dpad, event);
        return;
    }

    const analog_stick = event.target.closest("." + type_analog_stick);
    if(analog_stick)
    {
        const analog_stick_id = analog_stick.id;

        let analog_stick_state = input_data.analog_sticks.get(analog_stick_id);

        analog_stick_state.drag = false;

        input_data.analog_sticks.set(analog_stick_id, analog_stick_state);

        analog_stick.releasePointerCapture(event.pointerId);

        move_knob(analog_stick, new Vector2(0, 0));

        // T: DEBUG
        debug_draw_vec2d_knob(new Vector2(0, 0));

        send_msg(analog_stick_move_category, { client_id: client_id, id: analog_stick_id, vec: new Vector2(0, 0) });

        return;
    }
}

// T: On pointermove
// T: OPT Is it possible to optimize away all the square-root
function react_pointer_move(event)
{
    // T: DEBUG
    // console.log(event);

    const dpad = event.target.closest("." + type_dpad_area);
    if (dpad && dpad.hasPointerCapture(event.pointerId))
    {
        buttons_pressed_dpad(dpad, event);
        return;
    }

    const analog_stick = event.target.closest("." + type_analog_stick);
    if (analog_stick)
    {
        const analog_stick_id = analog_stick.id;

        let analog_stick_state = input_data.analog_sticks.get(analog_stick_id);

        // T: Check if the analog stick is already dragged
        if (! analog_stick_state.drag)
        {
            return;
        }

        const analog_stick_coords = retrieve_coords_analog_stick(analog_stick, event);

        // T: Compute the square of the magnitude
        const analog_stick_magn = Math.sqrt(analog_stick_coords.x * analog_stick_coords.x + analog_stick_coords.y * analog_stick_coords.y);

        // T: Check if the mouse is out of the space of the analog-stick base,
        // in that case interrupt the tracking.
        if(analog_stick_magn > 1.0)
        {
            // T: Reset the analog stick when 
            if(analog_stick_magn > 2.0)
            {
                analog_stick_state.drag = false;

                analog_stick.releasePointerCapture(event.pointerId);

                analog_stick_coords.x = 0;
                analog_stick_coords.y = 0;
            }
            else
            {
                // T: Clamp the components in a way that the magnitude is 1.0
                analog_stick_coords.x = analog_stick_coords.x / analog_stick_magn;
                analog_stick_coords.y = analog_stick_coords.y / analog_stick_magn;
            }
        }

        input_data.analog_sticks.set(analog_stick_id, analog_stick_state);

        move_knob(analog_stick, analog_stick_coords);

        // T: DEBUG
        debug_draw_vec2d_knob(analog_stick_coords);

        send_msg(analog_stick_move_category, { client_id: client_id, id: analog_stick_id, vec: analog_stick_coords });

        return;
    }
}

// T: On input reaction
function react_input(event)
{
    // T: DEBUG
    console.log(event);

    const slider = event.target.closest("." + type_slider);
    if (slider)
    {
        const slider_id = slider.id;
        const slider_val = slider.valueAsNumber;
        const forward = JSON.parse(slider.dataset.forward);

        const slider_display = document.getElementById(slider_id + "_sliderDisplay");
        slider_display.textContent = slider_val;

        // T: DEBUG
        console.log(`Slider [${slider_id}] changed to: ${slider_val} forward: ${forward}`);

        send_msg(slider_move_category, { client_id: client_id, id: slider_id, forward: forward, value: slider_val});
    }
}

// T: On device rotation
// T: TODO I think that we need a system to regulates the number of messages that are sent to Unity
// in an agnostic way in respect to the performance of the device.
// T: TODO Adjust the way angles are represented using Quaternions
function react_deviceorientation(event)
{
    // T: DEBUG
    // console.log(event);

    const alpha_ = event.alpha; // T: Z-axis rotation (0° to 360°) - Yaw / Compass
    const beta_  = event.beta;  // T: X-axis rotation (-180° to 180°) - Pitch (Front/Back)
    const gamma_ = event.gamma; // T: Y-axis rotation (-90° to 90°) - Roll (Left/Right)

    // T: TODO Probably it's the case to return here an error?
    if(alpha_ == null || beta_ == null || gamma_ == null)
    {
        return;
    }

    const alpha_trunc = Math.trunc(alpha_);
    const beta_trunc = Math.trunc(beta_);
    const gamma_trunc = Math.trunc(gamma_);

    // T: Detect when at least one of the angles changed (START)
    let changed = false;

    // T: If at least one of the angles change you update all the values
    if(alpha_trunc != input_data.alpha || beta_trunc != input_data.beta || gamma_trunc != input_data.gamma)
    {
        input_data.alpha    = alpha_trunc;
        input_data.beta     = beta_trunc;
        input_data.gamma    = gamma_trunc;

        changed = true;
    }
    // T: Detect when at least one of the angles changed (END)

    // T: DEBUG
    debug_orientation(alpha_, beta_, gamma_);

    if (changed)
    {
        send_msg(raw_device_rotation_category, { client_id: client_id, alpha: alpha_, beta: beta_, gamma: gamma_ });
    }
}

// T: TODO Implement it to detect motion
function react_devicemotion()
{

}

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

function apply_counter_rotation()
{
    const controller_root_div = document.getElementById(controller_root_div_id);
    if (! controller_root_div)
    {
        return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const is_currently_portrait = vw < vh;

    if (is_currently_portrait)
    {
        controller_root_div.classList.remove("layout-landscape");
    }
    else
    {
        controller_root_div.classList.add("layout-landscape");
    }
}

function on_rotation_change(event)
{
    if (event.target.type.startsWith("landscape"))
    {
        input_data.phone_orientation = "landscape";
    }
    else
    {
        input_data.phone_orientation = "portrait";
    }

    // T: DEBUG
    console.log(`phone orientation: ${input_data.phone_orientation}`);

    apply_counter_rotation();
}

// T: TODO Retrieve all the elements that represents working analog sticks
function on_dom_content_loaded()
{
    if (! window.isSecureContext)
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

    // T: Apply counter rotation
    apply_counter_rotation();

    setup_input();

    // T: DEBUG
    // activate_debug_overlay();

    overlay = document.getElementsByClassName("overlay")[0];
    success_connection_text = document.getElementsByClassName("success-text")[0];
    error_connection_text = document.getElementsByClassName("error-text")[0];
    lost_connection_text = document.getElementsByClassName("lost-conn-text")[0];

    // T: Attach event listeners to track events generations (START)
    screen.orientation.addEventListener("change", on_rotation_change);
    window.addEventListener("resize", apply_counter_rotation);

    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('pointermove', react_pointer_move);
    document.addEventListener('input', react_input);

    const is_there_device_rotation = document.getElementsByClassName(type_device_rotation);
    if(is_there_device_rotation.length > 0)
    {
        window.addEventListener('deviceorientation', react_deviceorientation);
    }
    // T: Attach event listeners to track events generations (END)

    // T: Connect to the 'server'
    connect_to_unity(target_ip);
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);





// T: DEBUG (START)
const debug_overlay = true;

function activate_debug_overlay()
{
    if (debug_overlay)
    {
        const debug_overlay_element = document.getElementsByClassName("debug-overlay")[0];
        debug_overlay_element.classList.remove("debug-overlay-hidden");
    }
}

function debug_orientation(alpha, beta, gamma)
{
    const debug_overlay_x = document.getElementById("debug-overlay-x");
    const debug_overlay_y = document.getElementById("debug-overlay-y");
    const debug_overlay_z = document.getElementById("debug-overlay-z");
    const debug_overlay_ori = document.getElementById("debug-overlay-ori");

    const screen_orientation = window.screen.orientation.angle;

    debug_overlay_x.textContent = `x: ${beta.toFixed(2)}`;
    debug_overlay_y.textContent = `y: ${gamma.toFixed(2)}`;
    debug_overlay_z.textContent = `z: ${alpha.toFixed(2)}`;
    debug_overlay_ori.textContent = `ori: ${screen_orientation.toFixed(2)}`;
}
// T: DEBUG (END)