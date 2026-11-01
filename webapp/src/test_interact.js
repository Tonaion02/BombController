function on_click_control_element(event)
{
    // T: DEBUG
    console.log(event.target.closest("." + "control-element"));
}

function setup()
{
    eruda.init();

    const control_elements = document.querySelectorAll("." + "control-element")

    for(const control_element of control_elements)
    {
        // T: DEBUG
        console.log(control_element);

        control_element.addEventListener("pointerdown", on_click_control_element);
    }
}

document.addEventListener("DOMContentLoaded", setup);