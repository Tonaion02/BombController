// T: Import directly from your local files or CDN
import { connect, StringCodec, Events } from "./nats.js";
import { Vector2 } from './vector2.js';
import { Vector3 } from "./vector3.js";

const target_ip = window.location.hostname;

let connection = null;
let client_id = null;

// T: TODO Fix the values(you need to use plain without dot for get by className)
const type_btn = '.type-btn';
const type_slider = '.type-slider';
const slider_label = '.type-slider-label';
// const type_dpad_btn = ".type-dpad-btn";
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
const device_rotation_category = "device_rotation";
const device_rotation_category_2 = "device_rotation_2";
const analog_stick_move_category = "analog_stick_move";





// T: The state that is necessary to keep in memory to make possible that inputs work correctly.
let input_data =
{
    // T: These are variables that represent angles of rotation of a phone
    alpha: 0,
    beta: 0,
    gamma: 0,

    // T: These is used to keep in memory that we are dragging an analog stick
    analog_sticks: new Map()
};

// T: This function is used to setup input
function setup_input()
{
    const analog_stick_elements = document.getElementsByClassName(type_analog_stick);

    for(const analog_stick_el of analog_stick_elements)
    {
        input_data.analog_sticks.set(analog_stick_el.id, {drag: false});
    }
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

    const knob_analog_stick_displ = new Vector2(10, 10);

    // T: TODO Probably it's necessary to add the difference between 
    knob_analog_stick.style.left = `${new_pos.x * (rect.width / 2) + knob_analog_stick_displ.x}px`;
    knob_analog_stick.style.top = `${-new_pos.y * (rect.width / 2) + knob_analog_stick_displ.y}px`;
}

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

    // T: Inversion of the sign of delta_y
    delta.y = -delta.y;

    return { x: delta.x, y: delta.y };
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

        send_msg(analog_stick_move_category, { id: analog_stick_id, vec: analog_stick_coords });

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

        send_msg(analog_stick_move_category, { id: analog_stick_id, vec: new Vector2(0, 0) });

        return;  
    }
}

// T: On pointermove
function react_pointer_move(event)
{
    // T: DEBUG
    // console.log(event);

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

        send_msg(analog_stick_move_category, { id: analog_stick_id, vec: analog_stick_coords });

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

// T: Convert the angle from radians to quaternion
function rad_to_quaternion(angle, u)
{
    const angle_2 = angle / 2.0;

    const cos = Math.cos(angle_2);
    const sin = Math.sin(angle_2);

    return { v: new Vector3(sin * u.x, sin * u.y, sin * u.z), w: cos};
}

// T: The product between two quaternions
function quaternions_prod(v1, v2)
{
    const result = {v: new Vector3(0, 0, 0), w: 0};

    result.w = (v1.w * v2.w) - v1.v.dot(v2.v);

    const cross_prod = new Vector3(0, 0, 0);
    cross_prod.crossVectors(v1.v, v2.v);

    const scaled_v1 = v1.v.clone();
    scaled_v1.multiplyScalar(v2.w);
    const scaled_v2 = v2.v.clone();
    scaled_v2.multiplyScalar(v1.w);

    scaled_v1.add(scaled_v2);
    
    result.v.copy(scaled_v1);
    result.v.add(cross_prod);

    return result;
}

// T: This function is used to convert angles that are used to express
// a sequence of rotation to quaternions to give to the receiver
// a coherent and easy system for coordinates.
function convert_orientation_angles(angles)
{
    const deg_to_rad = Math.PI / 180.0;

    // T: DEBUG
    console.log(angles);

    angles.multiplyScalar(deg_to_rad);

    // T: DEBUG
    console.log(angles);

    // // T: DEBUG
    // console.log(angles);

    const q_alpha = rad_to_quaternion(angles.x, new Vector3(0, 0, 1));
    const q_beta = rad_to_quaternion(angles.y, new Vector3(1, 0, 0));
    const q_gamma = rad_to_quaternion(angles.z, new Vector3(0, 1, 0));

    // T: DEBUG
    console.log("Quaternions(alpha, beta, gamma)");
    console.log(q_alpha);
    console.log(q_beta);
    console.log(q_gamma);

    let result = quaternions_prod(q_alpha, q_beta);
    result = quaternions_prod(result, q_gamma);

    // T: DEBUG
    console.log(result);

    return result;
}

// T: FAIL 1 (START)
function computeRotationMatrix(alpha, beta, gamma) {
  const degToRad = Math.PI / 180;
  const a = (alpha || 0) * degToRad;
  const b = (beta  || 0) * degToRad;
  const g = (gamma || 0) * degToRad;

  const cA = Math.cos(a), sA = Math.sin(a);
  const cB = Math.cos(b), sB = Math.sin(b);
  const cG = Math.cos(g), sG = Math.sin(g);

  // W3C Device Orientation Matrix: R = Rz(alpha) * Rx(beta) * Ry(gamma)
  return [
    [cA * cG - sA * sB * sG,  -sA * cB,  cA * sG + sA * sB * cG],
    [sA * cG + cA * sB * sG,   cA * cB,  sA * sG - cA * sB * cG],
    [      -cB * sG        ,    sB   ,       cB * cG        ]
  ];
}

function getBodyCentricAngles(R) {
  const radToDeg = 180 / Math.PI;

  // Extract intrinsic Body Angles from Rotation Matrix R
  const pitchX = Math.atan2(-R[1][2], R[2][2]);                    // Right edge (X)
  const yawY   = Math.asin(Math.max(-1, Math.min(1, R[0][2])));    // Top edge (Y)
  const rollZ  = Math.atan2(-R[0][1], R[0][0]);                    // Screen/Display (Z)

  return {
    rightEdge_X: pitchX * radToDeg, // Tilt top forward/backward (-180° to 180°)
    topEdge_Y:   yawY   * radToDeg, // Swivel left/right like a door (-90° to 90°)
    display_Z:   rollZ  * radToDeg  // Spin clockwise/counter-clockwise (-180° to 180°)
  };
}
// T: FAIL 1 (END)

// T: FAIL 2 (START)
function getFullBodyAngles(alpha, beta, gamma) {
  const degToRad = Math.PI / 180;
  const radToDeg = 180 / Math.PI;

  const a = (alpha || 0) * degToRad;
  const b = (beta  || 0) * degToRad;
  const g = (gamma || 0) * degToRad;

  const cA = Math.cos(a), sA = Math.sin(a);
  const cB = Math.cos(b), sB = Math.sin(b);
  const cG = Math.cos(g), sG = Math.sin(g);

  // 3x3 Rotation Matrix Elements
  const r00 = cA * cG - sA * sB * sG;
  const r01 = -sA * cB;
  const r02 = cA * sG + sA * sB * cG;

  const r10 = sA * cG + cA * sB * sG;
  const r11 = cA * cB;
  const r12 = sA * sG - cA * sB * cG;

  const r20 = -cB * sG;
  const r21 = sB;
  const r22 = cB * cG;

  return {
    // 1. Rotation around Display Z-axis (Steering wheel spin)
    display_Z: Math.atan2(r20, r21) * radToDeg,

    // 2. Rotation around Right Edge X-axis (Pitch forward/backward)
    rightEdge_X: Math.atan2(-r12, r22) * radToDeg,

    // 3. Rotation around Top Edge Y-axis (Compass swivel / Heading)
    topEdge_Y: Math.atan2(r01, r11) * radToDeg
  };
}
// T: FAIL 2 (END)

// T: On device rotation
// T: TODO I think that you will need a system that regulates the number of messages that are sent
// in an agnostic way in respect to devices.
// T: Adjust the way angles are represented using Quaternions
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

    if(alpha_trunc != input_data.alpha)
    {
        input_data.alpha = alpha_trunc;
        changed = true;
    }

    if(beta_trunc != input_data.beta)
    {
        input_data.beta = beta_trunc;
        changed = true;
    }

    if(gamma_trunc != input_data.gamma)
    {
        input_data.gamma = gamma_trunc;
        changed = true;
    }
    // T: Detect when at least one of the angles changed (END)

    // T: DEBUG
    debug_orientation(alpha_, beta_, gamma_);

    if (changed)
    {
        // T: FAIL 1 (START)
        // Step A: Calculate 3x3 Rotation Matrix
        const rotationMatrix = computeRotationMatrix(alpha_, beta_, gamma_);

        // Step B: Calculate Body-Centric Angles
        const bodyAngles = getBodyCentricAngles(rotationMatrix);

        console.log("3x3 Matrix:", rotationMatrix);
        console.log("Body Angles (deg):", bodyAngles);
        // T: FAIL 1 (END)



        let rotation_quaternion = convert_orientation_angles(new Vector3(alpha_, beta_, gamma_));

        const screen_angle_rad = (window.screen.orientation ? window.screen.orientation.angle : 0) * (Math.PI / 180);
        // const screen_rotation_q = rad_to_quaternion(-screen_angle_rad, new Vector3(0, 0, 1));

        // rotation_quaternion = quaternions_prod(rotation_quaternion, screen_rotation_q);

        // send_msg(device_rotation_category, { rotation: {x: rotation_quaternion.v.x, y: rotation_quaternion.v.y, z: rotation_quaternion.v.z, w: rotation_quaternion.w} });
        // send_msg(device_rotation_category_2, { alpha: alpha_trunc, beta: beta_trunc, gamma: gamma_trunc });
        send_msg(device_rotation_category_2, { alpha: alpha_, beta: beta_, gamma: gamma_ });
        
        // FAIL 1
        // send_msg(device_rotation_category_2, { alpha: bodyAngles.rightEdge_X, beta: bodyAngles.topEdge_Y, gamma: bodyAngles.display_Z });




        // FAIL 2 (START)
        const bodyAngles2 = getFullBodyAngles(alpha_, beta_, gamma_);

        // send_msg(device_rotation_category_2, { alpha: bodyAngles2.rightEdge_X, beta: bodyAngles2.topEdge_Y, gamma: bodyAngles2.display_Z });
        // FAIL 2 (END)
    }
}

// T: TODO Implement it to detec motion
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

// T: TODO Retrieve all the elements that represents working analog sticks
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

    setup_input();

    // T: DEBUG
    activate_debug_overlay();

    overlay = document.getElementsByClassName("overlay")[0];
    success_connection_text = document.getElementsByClassName("success-text")[0];
    error_connection_text = document.getElementsByClassName("error-text")[0];
    lost_connection_text = document.getElementsByClassName("lost-conn-text")[0];

    // T: Capture events (START)
    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('pointermove', react_pointer_move);
    document.addEventListener('input', react_input);

    const is_there_device_rotation = document.getElementsByClassName("type-device-rotation");
    if(is_there_device_rotation.length > 0)
    {
        window.addEventListener('deviceorientation', react_deviceorientation);
    }
    // T: Capture events (END)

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