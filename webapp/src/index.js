// T: Import directly from your local files or CDN
import { connect, StringCodec } from "./nats.js";

const target_ip = window.location.hostname;

let connection = null;

const type_btn = '.type-btn';
const type_slider = '.type-slider';
const slider_label = '.type-slider-label';

const string_codec = StringCodec();

async function connect_to_unity(host_ip)
{
    const server_host = `ws://${host_ip}:8080`;

    try
    {
        // T: Connect to Unity with WebSocket
        connection = await connect({
            servers: [server_host] 
        });

        // T: DEBUG
        console.log("Connected to Unity via NATS!");
    }
    catch (err)
    {
        // T: TODO Display the error
        // T: Error
        console.error("Connection to Unity failed:", err);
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
        return;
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
        const slider_val = slider.valueAsNumber;

        const slider_display = document.getElementById(slider_id + "_sliderDisplay");
        slider_display.textContent = slider_val;

        // T: DEBUG
        console.log(`Slider [${slider_id}] changed to: ${slider_val}`);

        send_input('SLIDER_MOVE', { id: slider_id, val: slider_val});
    }

    // T: DEBUG
    console.log(event);
}

function send_input(action, value)
{
    if (!connection)
    {
        return;
    }

    // T: Create your message payload
    // const payload = JSON.stringify({
    //     value: value,
    //     timestamp: Date.now()
    // });

    const payload = JSON.stringify(value);

    // T: Publish payload to the subject Unity is listening to
    // connection.publish("unity.input", string_codec.encode(payload));
    connection.publish(`input.${action.toLowerCase()}`, string_codec.encode(payload));

    // T: DEBUG
    console.log("Sent to Unity:", payload);
}

function on_dom_content_loaded()
{
    document.addEventListener('pointerdown', react_pointer_down);
    document.addEventListener('pointerup', react_pointer_up);
    document.addEventListener('input', react_input);

    // T: Connect to the 'server'
    connect_to_unity(target_ip);
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);