import { CONST } from "./const.js";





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