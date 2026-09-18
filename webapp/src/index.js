const targetIp = window.location.hostname;

const type_btn = '.type-btn';
const type_slider = '.type-slider';
const slider_label = '.type-slider-label';

let socket = null;

let web_elements = null;

// T: Connect using Unity machine's local IP
function connect_to_unity(hostIp)
{
    const server_host = `ws://${hostIp}:8080`;

    socket = new WebSocket(server_host);

    socket.onopen = () =>
    {
        // T: DEBUG
        console.log('Connected directly to Unity game!');
    };

    // T: Receive game state back from Unity
    socket.onmessage = (event) =>
    {
        const gameState = JSON.parse(event.data);

        // T: DEBUG
        console.log('Received state from Unity: ', gameState);
    };

    // T: TODO Check if it's here that is right place to put code for re-attempting connection.
    socket.onclose = () => 
    {
        // T: DEBUG
        console.log('Disconnected from Unity.');
    };
}

// T: function to send an input to the 'server'
function send_input(action, value)
{
    if (socket && socket.readyState === WebSocket.OPEN)
    {
        socket.send(JSON.stringify({ action, value }));
    }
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
        send_input('BUTTON_PRESS', { id: button_id });
    }
}

// T: On pointerup
function react_pointer_up(event)
{
    // T: DEBUG
    console.log(event);
}

// T: On input reaction
function react_input(event)
{
    const slider = event.target.closest(type_slider);

    if (slider)
    {
        const slider_id = slider.id;
        send_input('SLIDER_MOVE', { id: slider_id, });
    }

    // T: DEBUG
    console.log(event);
}

function on_dom_content_loaded()
{
    const all_buttons = document.querySelectorAll(type_btn);
    const all_sliders = document.querySelectorAll(type_slider);
    const all_slider_labels = document.querySelectorAll(slider_label);

    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('input', react_input);

    // // T: Capture continuous slider values
    // slider.addEventListener('input', (event) => 
    // {
    //     const value = event.target.value;
    //     sliderDisplay.innerText = value;

    //     // T: DEBUG
    //     console.log(`INPUT: Slider Moved -> ${value}`);

    //     send_input('SLIDER_MOVE', { id: 'slider', val: value });
    // });

    // T: Connect to the 'server' (START)
    connect_to_unity(targetIp);

    // T: TODO Probably useless
    // if(socket == null || socket.readyState != WebSocket.open)
    // {
    //     // T: TODO Display the error in the page... or a button to re-attempt connection...

    //     // T: DEBUG
    //     console.log("WebSocket isn't open!");
    //     return;
    // }
    // T: Connect to the 'server' (END)
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);