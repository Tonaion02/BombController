// T: Import directly from your local files or CDN
import { connect, StringCodec, Events } from "./nats.js";
import { Vector2 } from './vector2.js';
import { Vector3 } from "./vector3.js";
import { CONST } from "./const.js";
import { 
    input_data, setup_input,
    debug_draw_vec2d_knob, move_knob, retrieve_coords_analog_stick,
    deactivate_vibration, buttons_pressed_dpad, clear_button_dpad_pressed
 } from "./input.js";
import { CONN_DATA, establish_unity_connection, send_msg } from "./msg.js";





// T: TODO Move this directly in on_dom_content_load
const target_ip = window.location.hostname;
const server_host = `wss://${target_ip}:8080`;
// T: TODO Move this in CONN_DATA
let sub = null;





let overlay = null;
let success_connection_text = null;
let error_connection_text = null;
let lost_connection_text = null;





async function connect_to_nats()
{
    // T: DEBUG
    console.log("OOOOOOOOOO");

    try
    {
        // T: Connect to the WebSocket Server of Unity
        CONN_DATA.connection = await connect({
            servers: [server_host],
            maxReconnectAttempts: -1,       // T: Keep attempting reconnection indefinitely
            reconnectTimeWait: 500,
            pingInterval: 3000,             // T: Probe the server every 3 seconds
            maxPingOut: 2,                  // T: Fail after 2 consecutive PONGs
        });

        CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

        // T: Establish a Unity connection
        await establish_unity_connection(CONN_DATA.client_id);

        sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
    }
    catch(ex)
    {
        console.error("AAAAAAAAAAAAAAAAAAAAAAA");
        //await infinite_retry_connect();

        await connect_to_nats();
    }
}

async function connect_to_nats2()
{
    // T: Connect to the WebSocket Server of Unity
    CONN_DATA.connection = await connect({
        servers: [server_host],
        maxReconnectAttempts: -1,       // T: Keep attempting reconnection indefinitely
        reconnectTimeWait: 500,
        pingInterval: 3000,             // T: Probe the server every 3 seconds
        maxPingOut: 2,                  // T: Fail after 2 consecutive PONGs
    });

    CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

    // T: Establish a Unity connection
    await establish_unity_connection(CONN_DATA.client_id);

    sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
}

async function connect_to_unity()
{
    try
    {
        await connect_to_nats();

        // T: Receive messages and process them (START)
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
        console.log(`Connected to Unity via NATS! client_id: ${CONN_DATA.client_id}`);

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
    for await (const status of CONN_DATA.connection.status())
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

            // T: TODO Duplicated code (START)
            // T: Here we will try to establish-connection with controller another time (START)
            // T: TODO Here there is a little bit of duplicated code
            CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

            // T: Establish a Unity connection
            await establish_unity_connection(CONN_DATA.client_id);

            // T: Receive messages and process them (START)
            sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);            
            // T: Here we will try to establish-connection with controller another time (END)
            // T: TODO Duplicated code (END)

            // T: DEBUG
            console.log(`[Web App] Reconnected to Unity with client_id: ${CONN_DATA.client_id}`);

            // T: TODO It's probably necessary to reset the controller's status

            overlay.classList.add('hidden');
            lost_connection_text.classList.add('hidden');
        break;

        // T: TODO In this cases it's necessary to re-create the connection from the ground-up
        case Events.Error:
        case "error":
            // T: ERROR
            console.error(`[Web App] NATS Error: ${status.data}`);

            // // T: TODO Duplicated code (START)
            // // T: Connect to the WebSocket Server of Unity
            // CONN_DATA.connection = await connect({
            //     servers: [server_host],
            //     maxReconnectAttempts: -1,       // T: Keep attempting reconnection indefinitely
            //     reconnectTimeWait: 500,
            //     pingInterval: 3000,             // T: Probe the server every 3 seconds
            //     maxPingOut: 2,                  // T: Fail after 2 consecutive PONGs
            // });

            // CONN_DATA.client_id = CONN_DATA.connection.info.client_id;

            // // T: Establish a Unity connection
            // await establish_unity_connection(CONN_DATA.client_id);

            // // T: Receive messages and process them (START)
            // sub = CONN_DATA.connection.subscribe(CONST.input_receive_subject);
            // // T: TODO Duplicated code (END)

            connect_to_nats();

            // T: TODO It's probably necessary to reset the controller's status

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
        console.warn("Empty message received in process_msg");
        return;
    }

    // T: Decode the payload from uint8 to json
    const text_payload = CONN_DATA.string_codec.decode(msg.data);
    // T: Parse event from json
    const event = JSON.parse(text_payload);

    // T: DEBUG
    console.log(event);

    // T: Dispatch messages on the base of the category (START)
    if (category == CONST.slider_move_category)
    {
        const value_string = event.value.toString();

        const slider = document.getElementById(event.id);
        slider.value = value_string;
        const slider_display = document.getElementById(event.id + "_sliderDisplay");
        slider_display.textContent = value_string;

        return;
    }
    else if (category == CONST.checkbox_change_state_category)
    {
        const value = event.state;

        const checkbox = document.getElementById(event.id);
        checkbox.checked = value;

        return;
    }
    else if (category == CONST.radio_button_change_state_category)
    {
        const radio_button_id = event.radio_button_id;

        const radio_button = document.getElementById(radio_button_id);
        radio_button.checked = true;

        return;
    }
    else if (category == CONST.remote_vibrate_category)
    {
        navigator.vibrate(event.vibrations);

        return;
    }
    else
    {
        // T: DEBUG
        console.log(`Not handled: ${category}`);
    }
    // T: Dispatch messages on the base of the category (END)
}






// T: On pointerdown
function react_pointer_down(event)
{
    // T: Set to true that you are touching the screen
    input_data.is_touching_screen = true;

    // T: DEBUG
    console.log(event);

    const button = event.target.closest("." + CONST.type_btn);
    if (button)
    {
        const button_id = button.id;

        // T: Add the style to indicate that is clicked
        button.classList.add("is-pressed");

        send_msg(CONST.button_press_category, { client_id: CONN_DATA.client_id, id: button_id });
 
        return;
    }

    const dpad = event.target.closest("." + CONST.type_dpad_area);
    if (dpad)
    {
        dpad.setPointerCapture(event.pointerId);
        buttons_pressed_dpad(dpad, event);

        return;
    }

    const analog_stick = event.target.closest("." + CONST.type_analog_stick);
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

        send_msg(CONST.analog_stick_move_category, { client_id: CONN_DATA.client_id, id: analog_stick_id, vec: analog_stick_coords });

        return;
    }
}

// T: On pointerup
function react_pointer_up(event)
{
    // T: DEBUG
    console.log(event);

    const button = event.target.closest("." + CONST.type_btn);
    if (button)
    {
        const button_id = button.id;

        // T: Remove the style because it's not pressed anymore
        button.classList.remove("is-pressed");

        send_msg(CONST.button_released_category, { client_id: CONN_DATA.client_id, id: button_id });

        return;
    }

    if (input_data.dpad_pointers.has(event.pointerId))
    {
        const dpad = event.target.closest("." + CONST.type_dpad_area);
        if (dpad && dpad.hasPointerCapture(event.pointerId))
        {
            dpad.releasePointerCapture(event.pointerId);
        }

        clear_button_dpad_pressed(dpad, event);

        return;
    }

    const analog_stick = event.target.closest("." + CONST.type_analog_stick);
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

        send_msg(CONST.analog_stick_move_category, { client_id: CONN_DATA.client_id, id: analog_stick_id, vec: new Vector2(0, 0) });

        return;
    }
}

// T: On pointermove
// T: OPT Is it possible to optimize away all the square-roots?
function react_pointer_move(event)
{
    // T: DEBUG
    // console.log(event);

    const dpad = event.target.closest("." + CONST.type_dpad_area);
    if (dpad && dpad.hasPointerCapture(event.pointerId))
    {
        buttons_pressed_dpad(dpad, event);

        return;
    }

    const analog_stick = event.target.closest("." + CONST.type_analog_stick);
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

        send_msg(CONST.analog_stick_move_category, { client_id: CONN_DATA.client_id, id: analog_stick_id, vec: analog_stick_coords });

        return;
    }
}

// T: On input reaction
function react_input(event)
{
    // T: DEBUG
    console.log(event);

    const slider = event.target.closest("." + CONST.type_slider);
    if (slider)
    {
        const slider_id = slider.id;
        const slider_val = slider.valueAsNumber;
        const forward = JSON.parse(slider.dataset.forward);

        const slider_display = document.getElementById(slider_id + "_sliderDisplay");
        slider_display.textContent = slider_val;

        // T: DEBUG
        console.log(`Slider [${slider_id}] changed to: ${slider_val} forward: ${forward}`);

        send_msg(CONST.slider_move_category, { client_id: CONN_DATA.client_id, id: slider_id, forward: forward, value: slider_val});

        return;
    }
}

// T: On change state of web elements
function react_change(event)
{
    // T: DEBUG
    console.log(event);

    const checkbox = event.target.closest("." + CONST.type_checkbox);
    if (checkbox)
    {
        const checkbox_id = checkbox.id;
        const checkbox_val = checkbox.checked;
        const forward = JSON.parse(checkbox.dataset.forward);

        // T: DEBUG
        console.log(`checkbox: ${checkbox_val}`);

        send_msg(CONST.checkbox_change_state_category, { client_id: CONN_DATA.client_id, id: checkbox_id, forward: forward, state: checkbox_val});

        return;
    }

    const radio_button = event.target.closest("." + CONST.type_radio_btn);
    if (radio_button)
    {
        const radio_button_id = radio_button.id;
        const radio_group = event.target.closest("." + CONST.type_radio_grp);
        const forward = JSON.parse(radio_group.dataset.forward);

        // T: DEBUG
        console.log(`radio button: ${radio_button_id}, ${forward}`);

        send_msg(CONST.radio_button_change_state_category, { client_id: CONN_DATA.client_id, id: radio_group.id, forward: forward, radio_button_id: radio_button_id});

        return;
    }
}

// T: On device rotation
// T: TODO I think that we need a system to regulates the number of messages that are sent to Unity
// in an agnostic way in respect to the performance of the device.
// T: TODO It's necessary to decide the digit precision of rotation of angles.
function react_deviceorientation(event)
{
    // T: DEBUG
    // console.log(event);

    const alpha_ = event.alpha; // T: Z-axis rotation (0° to 360°) - Yaw / Compass
    const beta_  = event.beta;  // T: X-axis rotation (-180° to 180°) - Pitch (Front/Back)
    const gamma_ = event.gamma; // T: Y-axis rotation (-90° to 90°) - Roll (Left/Right)

    if(alpha_ == null || beta_ == null || gamma_ == null)
    {
        console.error("Angles retrieved are null");
        return;
    }

    // T: DEBUG
    debug_orientation(alpha_, beta_, gamma_);

    send_msg(CONST.raw_device_rotation_category, { client_id: CONN_DATA.client_id, alpha: alpha_, beta: beta_, gamma: gamma_ });
}

// T: On react devicemotion
// T: TODO Is it necessary to put a treshold for minimum 
// acceleration that needs to be registered.
// T: TODO It's necessary to decide the digit precision of rotation of acceleration.
function react_devicemotion(event)
{
    // T: DEBUG
    // console.log("React devicemotion");

    const acc = event.acceleration;

    // const total_acc = Math.hypot(acc.x, acc.y, acc.z);

    // // T: This constant represent the treshold for the total acceleration of the phone.
    // // T: TODO Probably it's better to make possible to program the value of this constant.
    // const treshold_acc = 0.4;

    // if (total_acc >= treshold_acc)
    // {
    //     send_msg(CONST.device_acceleration_category, { client_id: CONN_DATA.client_id, acceleration: new Vector3(acc.x, acc.y, acc.z) });
    // }

    // // T: DEBUG
    // console.log(`Total acc: ${total_acc}`);

    send_msg(CONST.device_acceleration_category, { client_id: CONN_DATA.client_id, acceleration: new Vector3(acc.x, acc.y, acc.z) });
}

function apply_counter_rotation()
{
    const controller_root_div = document.getElementById(CONST.controller_root_div_id);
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

    // T: Setup string_codec
    CONN_DATA.string_codec = StringCodec();

    // T: Apply counter rotation
    apply_counter_rotation();

    setup_input();

    // T: DEBUG
    // activate_debug_overlay();

    // T: DEBUG
    eruda.init();

    overlay = document.getElementsByClassName("overlay")[0];
    success_connection_text = document.getElementsByClassName("success-text")[0];
    error_connection_text = document.getElementsByClassName("error-text")[0];
    lost_connection_text = document.getElementsByClassName("lost-conn-text")[0];

    // T: Deactivate vibration for elements of dpad
    deactivate_vibration();

    // T: Attach event listeners to track events generations (START)
    screen.orientation.addEventListener("change", on_rotation_change);
    window.addEventListener("resize", apply_counter_rotation);

    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('pointermove', react_pointer_move);
    document.addEventListener('input', react_input);
    document.addEventListener('change', react_change);

    const is_there_device_rotation = document.getElementsByClassName(CONST.type_device_rotation);
    if(is_there_device_rotation.length > 0)
    {
        window.addEventListener('deviceorientation', react_deviceorientation);
    }

    const is_there_device_acceleration = document.getElementsByClassName(CONST.type_device_acceleration);
    if (is_there_device_acceleration.length > 0)
    {
        window.addEventListener('devicemotion', react_devicemotion);
    }
    // T: Attach event listeners to track events generations (END)

    // T: Connect to the 'server'
    connect_to_unity();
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