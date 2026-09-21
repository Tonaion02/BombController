// T: Import directly from your local files or CDN
import { connect, StringCodec } from "./nats.js";

const target_ip = window.location.hostname;

let connection = null;

const type_btn = '.type-btn';
const type_slider = '.type-slider';
const slider_label = '.type-slider-label';

const string_codec = StringCodec();

// T: TODO Check if is it possible to substitute that with something that is better suited to categories
const slider_move_category = "slider_move";
const button_press_category = "button_press";

async function connect_to_unity(host_ip)
{
    const server_host = `ws://${host_ip}:8080`;

    try
    {
        // T: Connect to the WebSocket Server of Unity
        connection = await connect({
            servers: [server_host] 
        });

        // T: Receive messages and process them (START)
        const sub = connection.subscribe("input.>");

        // T: TODO I want to move this out in a another fuction
        (async () => {
            for await (const msg of sub)
            {
                process_msg(msg);
            }
        })();
        // T: Receive messages and process them (END)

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

function process_msg(msg)
{
    // T: Retrieve category of from the subject
    const first_dot_index = msg.subject.indexOf(".") + 1;
    const category = msg.subject.substring(first_dot_index);

    // T: Decode the payload from uint8 to json
    const text_payload = string_codec.decode(msg.data);
    // T: Parse event from json
    const event = JSON.parse(text_payload);

    // T: DEBUG
    console.log(`Received: ${category}`);
    console.log(event);

    // T: Dispatch messages on the base of the category (START)
    if (category == slider_move_category)
    {
        const value_string = event.value.toString();

        const slider = document.getElementById(event.id);
        slider.value = value_string;
        const slider_display = document.getElementById(event.id + "_sliderDisplay");
        slider_display.textContent = value_string;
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
        send_input(button_press_category, { id: button_id });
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

        send_input(slider_move_category, { id: slider_id, value: slider_val});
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