import { CONST } from "./const.js";
import { Vector2 } from './vector2.js';
import { CONN_DATA, request_client_id, send_msg } from "./msg.js";





// T: The state that is necessary to keep in memory to make possible that inputs work correctly
export let input_data =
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
export function setup_input()
{
    const analog_stick_elements = document.getElementsByClassName(CONST.type_analog_stick);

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





// T: DPAD CODE (START)

// T: This is the function that is used to retrieve all the active buttons of dpad
export function get_total_active_dpad_buttons()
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
export function buttons_pressed_dpad(dpad, event)
{
    const touch = new Vector2(event.clientX, event.clientY);

    const finger_radius = 12;

    const buttons = dpad.querySelectorAll('.' + CONST.type_dpad_btn);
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

                send_msg(CONST.button_press_category, { client_id: CONN_DATA.client_id, id: btn_id });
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

                send_msg(CONST.button_released_category, { client_id: CONN_DATA.client_id, id: btn_id });
            }
        }
    }
}

// T: Clear the states of buttons pressed
export function clear_button_dpad_pressed(dpad, event)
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

                send_msg(CONST.button_released_category, { client_id: CONN_DATA.client_id, id: btn_id });
            }
        }
    }
}

// T: DPAD CODE (END)





// T: ANALOG STICK CODE (START)

// T: DEBUG (purely for debug purpose)
export function debug_draw_vec2d_knob(knob_vec)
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
export function move_knob(analog_stick, new_pos)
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
export function retrieve_coords_analog_stick(analog_stick, event)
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
// T: ANALOG STICK CODE (END)