const targetIp = window.location.hostname;

let socket = null;

// T: Connect using Unity machine's local IP
function connectToUnity(hostIp) {
    const server_host = `ws://${hostIp}:8080`;

    socket = new WebSocket(server_host);

    socket.onopen = () => {
        console.log('Connected directly to Unity game!');
    };

    // Receive game state back from Unity
    socket.onmessage = (event) => {
        const gameState = JSON.parse(event.data);
        console.log('Received state from Unity:', gameState);
    };

    // T: TODO Check if it's here that is right place to put code for re-attempting connection.
    socket.onclose = () => {
        console.log('Disconnected from Unity.');
    };
}

// T: function to send an input to the 'server'
function sendInput(action, value) {
    if (socket && socket.readyState === WebSocket.OPEN)
    {
        socket.send(JSON.stringify({ action, value }));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('actionBtn');
    const slider = document.getElementById('slider');
    const sliderDisplay = document.getElementById('sliderDisplay');

    // T: Pointer events handle touch instantly without browser delays
    // button.addEventListener('pointerdown', () => 
    // {
    //     console.log('INPUT: Button Pressed');
    //     sendInput('BUTTON_PRESS', { id: 'actionBtn' });
    // });

    // button.addEventListener('pointerup', () => 
    // {
    //     console.log('INPUT: Button Released');
    //     sendInput('BUTTON_RELEASE', { id: 'actionBtn' })
    // });

    button.addEventListener('click', () => 
    {
        console.log('INPUT: Button Clicked');
        sendInput('BUTTON_CLICKED', { id: 'actionBtn' });
    });

    // T: Capture continuous slider values
    slider.addEventListener('input', (event) => 
    {
        const value = event.target.value;
        sliderDisplay.innerText = value;
        
        console.log(`INPUT: Slider Moved -> ${value}`);
        // sendInput('SLIDER_MOVE', { id: 'slider', val: e.target.value });
        sendInput('SLIDER_MOVE', { id: 'slider', val: 10 });
    });

    // T: Connect to the 'server' (START)
    connectToUnity(targetIp);

    if(socket == null || socket.readyState != WebSocket.open)
    {
        // T: TODO Display the error in the page... or a button to re-attempt connection...

        console.log("WebSocket isn't open!");
        return;
    }
    // T: Connect to the 'server' (END)
});