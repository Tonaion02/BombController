// T: Import directly from your local files or CDN
import { Vector2 } from './vector2.js';
import { Vector3 } from "./vector3.js";
import { CONST } from "./const.js";
import { 
    input_data, setup_input,
    debug_draw_vec2d_knob, move_knob, retrieve_coords_analog_stick,
    deactivate_vibration, buttons_pressed_dpad, clear_button_dpad_pressed
 } from "./input.js";
import { CONN_DATA, connect_to_unity, send_msg } from "./msg.js";
import { init_sound_manager, play_sound, fetch_sounds, SOUND_DATA } from "./sound.js";





let overlay = null;
let success_connection_text = null;
let error_connection_text = null;
let lost_connection_text = null;
let listeners_attached = false;
let desktop = null;





// T: Fullscreen & Landscape lock helpers (START)
function is_fullscreen_supported()
{
    const doc_el = document.documentElement;
    return Boolean(doc_el.requestFullscreen || doc_el.webkitRequestFullscreen);
}

function is_currently_fullscreen()
{
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

function update_orientation_overlay()
{
    const rotate_overlay = document.getElementById(CONST.rotate_overlay_id);
    if (! rotate_overlay)
    {
        return;
    }

    if (input_data.phone_orientation !== input_data.controller_orientation)
    {
        rotate_overlay.classList.remove("hidden");
    }
    else
    {
        rotate_overlay.classList.add("hidden");
    }
}

async function enter_fullscreen()
{
    const fullscreen_overlay = document.getElementById("fullscreen-overlay");
    const doc_el = document.documentElement;

    // T: Request Fullscreen (must happen directly inside a click handler) (START)
    try
    {
        if (! is_currently_fullscreen())
        {
            if (doc_el.requestFullscreen)
            {
                await doc_el.requestFullscreen({ navigationUI: "hide" });
            }
            else if (doc_el.webkitRequestFullscreen)
            {
                await doc_el.webkitRequestFullscreen();
            }
        }
    }
    catch (err)
    {
        console.warn("Fullscreen request failed or unsupported:", err);
    }
    // T: Request Fullscreen (must happen directly inside a click handler) (END)



    // T: Lock orientation to landscape (works on Android browsers in fullscreen) (START)
    try
    {
        if (screen.orientation && screen.orientation.lock)
        {
            if (input_data.controller_orientation === "landscape")
            {
                await screen.orientation.lock("landscape");
            }
            else
            {
                await screen.orientation.lock("portrait");
            }
        }
    }
    catch (err)
    {
        console.warn("Orientation lock unsupported:", err);
    }
    // T: Lock orientation to landscape (works on Android browsers in fullscreen) (END)



    // T: Request iOS DeviceOrientation / DeviceMotion permission if needed (START)
    try
    {
        if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function")
        {
            await DeviceOrientationEvent.requestPermission();
        }
        if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function")
        {
            await DeviceMotionEvent.requestPermission();
        }
    }
    catch (err)
    {
        console.warn("Motion/Orientation permission denied or unavailable:", err);
    }
    // T: Request iOS DeviceOrientation / DeviceMotion permission if needed (END)



    // T: Hide the start overlay and verify landscape orientation
    if (fullscreen_overlay)
    {
        fullscreen_overlay.classList.add("hidden");
    }

    update_orientation_overlay();
}

function on_fullscreen_change()
{
    const fullscreen_overlay = document.getElementById("fullscreen-overlay");
    if (! fullscreen_overlay)
    {
        return;
    }

    if (! is_currently_fullscreen())
    {
        fullscreen_overlay.classList.remove("hidden");
    }
    else
    {
        fullscreen_overlay.classList.add("hidden");
    }

    update_orientation_overlay();
}

function setup_fullscreen_and_orientation()
{
    const fullscreen_overlay = document.getElementById("fullscreen-overlay");
    const start_btn = document.getElementById("start-fullscreen-btn");

    const is_standalone = window.matchMedia("(display-mode: fullscreen)").matches
        || window.matchMedia("(display-mode: standalone)").matches
        || window.navigator.standalone === true;

    if (is_standalone || ! is_fullscreen_supported())
    {
        fullscreen_overlay.classList.add("hidden");
        update_orientation_overlay();
    }
    else
    {
        fullscreen_overlay.classList.remove("hidden");
    }

    start_btn.addEventListener("click", enter_fullscreen);

    document.addEventListener("fullscreenchange", on_fullscreen_change);
    document.addEventListener("webkitfullscreenchange", on_fullscreen_change);
    window.addEventListener("resize", update_orientation_overlay);

    if (screen.orientation)
    {
        screen.orientation.addEventListener("change", on_rotation_change);
    }
}
// T: Fullscreen & Landscape lock helpers (END)

function process_priv_msg(msg)
{
    // T: Retrieve category of from the subject
    let first_dot_index = msg.subject.indexOf(".") + 1;
    const discard_category = msg.subject.substring(first_dot_index);
    first_dot_index = discard_category.indexOf(".") + 1;
    const category = discard_category.substring(first_dot_index);

    // T: DEBUG
    console.log(`Received privately: ${category}`);

    // T: Discard when the message is empty
    if(msg.data == "")
    {
        console.warn("Empty message received in process_msg");
        return;
    }

    const text_payload = CONN_DATA.string_codec.decode(msg.data);
    const event = JSON.parse(text_payload);

    // T: DEBUG
    console.log(event);

    // T: Dispatch messages on the base of the category (START)
    if (category == CONST.change_controller_category)
    {
        const controller_name = event.controller_name;

        // T: DEBUG
        console.log(`change_controller ${controller_name}`);

        change_controller(controller_name);

        return;
    }
    // T: Dispatch messages on the base of the category (END)

    // T: DEBUG
    console.log(event);
}

// T: TODO Probably it's necessary to use a private message for reproduction
// of sounds and vibrations. Probably it can be useful to make multiple of them.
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
    else if (category == CONST.play_sound_category)
    {
        const sound_track_id = event.sound_id;

        play_sound(sound_track_id);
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

    update_orientation_overlay();
}





// T: This part setup the controller (START)
async function change_controller(controller_name)
{
    // T: Make some cleanup
    window.removeEventListener('deviceorientation', react_deviceorientation);
    window.removeEventListener('devicemotion', react_devicemotion);

    // T: Retrieve the ip of host of the webapp
    const target_ip = window.location.hostname;

    await setup_controller(controller_name, target_ip);
}

// T: TODO Probably, this will be removed.
async function setup_controller2(controller_name, target_ip)
{
    let config_file = null;
    if (controller_name != null)
    {
        // T: Retrieve the .html file that represent the controller
        config_file = await fetch(controller_name);
        // config_file = await config_file.json();
        config_file = await config_file.text();

        const root_controller_div = document.getElementById(CONST.controller_root_div_id);
        // root_controller_div.innerHTML = config_file.elements;
        root_controller_div.innerHTML = config_file;

        // T: DEBUG
        console.log(config_file);
    }
    else // T: TODO Handle this situation in a normal way
    {
        // T: DEBUG
        console.log("Not specified the controller(2)");
        return;
    }

    // T: Sound part
    init_sound_manager();
    fetch_sounds(target_ip);

    // T: Apply counter rotation
    apply_counter_rotation();

    setup_input();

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
}

// T: TODO This function is used to setup the controller based on a .html
// file, probably it's necessary to clear all the previous sounds and
// retrieve new sounds.
async function setup_controller(controller_name, target_ip)
{
    let config_file = null;
    let css_file = null;

    if (controller_name != null)
    {
        // T: Retrieve the .html file that represent the controller
        config_file = await fetch(controller_name + ".html");
        config_file = await config_file.text();

        const controller_viewport_div = document.querySelector("." + CONST.controller_viewport_class);
        controller_viewport_div.innerHTML = config_file;

        // T: Retrive the .css file that represent the placement of each particular element of the controller
        css_file = await fetch(controller_name + ".css");
        css_file = await css_file.text();

        // T: Update the style in the tag with the content of the css file
        const style_tag = document.getElementById(CONST.dyncamic_style_tag_id);
        style_tag.textContent = css_file;

        // T: DEBUG
        console.log(config_file);
    }
    else // T: TODO Handle this situation in a normal way
    {
        // T: DEBUG
        console.log("Not specified the controller(2)");
        return;
    }



    // T: Sound part
    init_sound_manager();
    fetch_sounds(target_ip);

    // T: Apply counter rotation
    // apply_counter_rotation();

    setup_input();

    // T: Deactivate vibration for elements of dpad
    deactivate_vibration();

    // T: Retrieve what is the orientation of the controller
    let div_orientation = document.getElementsByClassName(CONST.type_orientation);
    if (div_orientation.length > 0)
    {
        div_orientation = div_orientation[0];
        const orientation = div_orientation.dataset.orientation;
        input_data.controller_orientation = orientation;
    }

    // T: Setup the rotation overlay (START)
    const rotate_overlay = document.getElementById(CONST.rotate_overlay_id);
    if (input_data.controller_orientation === "landscape")
    {
        rotate_overlay.children[1].textContent = "Rotate your phone to landscape";
    }
    else
    {
        rotate_overlay.children[1].textContent = "Rotate your phone to portrait";
    }
    // T: Setup the rotation overlay (END)

    // T: Attach event listeners to track events generations (START)
    if (! listeners_attached)
    {
        document.addEventListener('pointerdown', react_pointer_down);
        document.addEventListener('pointerup', react_pointer_up);
        document.addEventListener('pointermove', react_pointer_move);
        document.addEventListener('input', react_input);
        document.addEventListener('change', react_change);
        listeners_attached = true;
    }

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

    if (! desktop)
    {
        if (! is_currently_fullscreen())
        {
            // T: Setup fullscreen prompt & portrait rotation guard
            setup_fullscreen_and_orientation();
        }
        else
        {
            // T: Change the orientation if it necessary (START)
            // T: TODO Probably here there is a lot of duplicated code...
            if (screen.orientation && screen.orientation.lock)
            {
                try
                {
                    await screen.orientation.lock(input_data.controller_orientation);
                }
                catch (err)
                {
                    if (screen.orientation.unlock)
                    {
                        screen.orientation.unlock();
                    }
                    console.warn("Orientation lock rejected without user gesture, unlocked:", err);
                }
            }

            update_orientation_overlay();
            // T: Change the orientation if it necessary (END)
        }
    }
}

// T: TODO Retrieve all the elements that represents working analog sticks
async function on_dom_content_loaded()
{
    // T: DEBUG
    // eruda.init();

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

    // T: Retrieve from query parameters what is the first controller (START)
    const url_parameter = new URLSearchParams(window.location.search);

    // let desktop = false;
    if (url_parameter.has('desktop'))
    {
        desktop = url_parameter.get('desktop');
        desktop = desktop.toLowerCase() === "true";
        console.log(`desktop: ${desktop}`);
    }

    let config_file_name = null;
    if (url_parameter.has('controller'))
    {
        config_file_name = url_parameter.get('controller');
    }
    else
    {
        // T: DEBUG
        console.log("Not specified the controller(1)");
    }
    // T: Retrieve from query parameters what is the first controller (END)

    // T: Retrieve the ip of host of the webapp
    const target_ip = window.location.hostname;

    // T: Setup the callback for messages that are received
    CONN_DATA.process_msg = process_msg;
    CONN_DATA.process_priv_msg = process_priv_msg;

    // T: DEBUG
    // activate_debug_overlay();

    overlay = document.getElementsByClassName("overlay")[0];
    success_connection_text = document.getElementsByClassName("success-text")[0];
    error_connection_text = document.getElementsByClassName("error-text")[0];
    lost_connection_text = document.getElementsByClassName("lost-conn-text")[0];

    if (config_file_name != null)
    {
        await setup_controller(config_file_name, target_ip);
    }

    // T: Connect to the 'server'
    connect_to_unity(target_ip);
}
// T: This part setup the controller (END)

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

    const screen_orientation = window.screen.orientation ? window.screen.orientation.angle : 0;

    debug_overlay_x.textContent = `x: ${beta.toFixed(2)}`;
    debug_overlay_y.textContent = `y: ${gamma.toFixed(2)}`;
    debug_overlay_z.textContent = `z: ${alpha.toFixed(2)}`;
    debug_overlay_ori.textContent = `ori: ${screen_orientation.toFixed(2)}`;
}
// T: DEBUG (END)