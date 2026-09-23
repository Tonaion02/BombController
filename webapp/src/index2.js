// T: TODO Keep in mind that for IoS isn't so simple to retrieve the orientation
// and acceleration, you need to ask explictly for permissions
let tilt_x_p = null;
let tilt_y_p = null;
let tilt_z_p = null;

let accel_x_p = null;
let accel_y_p = null;
let accel_z_p = null;



let device_orientation = 0;
let device_motion = 0;

function on_device_orientation(event)
{
    // T: DEBUG
    console.log(event);

    // device_orientation += 1;
    // tilt_x_p.textContent = device_orientation;

    const alpha = event.alpha; // T: Z-axis rotation (0° to 360°) - Yaw / Compass
    const beta  = event.beta;  // T: X-axis rotation (-180° to 180°) - Pitch (Front/Back)
    const gamma = event.gamma; // T: Y-axis rotation (-90° to 90°) - Roll (Left/Right)

    tilt_x_p.textContent = `x: ${alpha.toFixed(2)}`;
    tilt_y_p.textContent = `y: ${gamma.toFixed(2)}`;
    tilt_z_p.textContent = `z: ${beta.toFixed(2)}`;
}

function on_device_motion(event)
{
    // T: DEBUG
    console.log(event);

    // device_motion += 1;
    // accel_x_p.textContent = device_motion;
}

function on_dom_content_loaded()
{
    tilt_x_p = document.getElementById("tilt_x");
    tilt_y_p = document.getElementById("tilt_y");
    tilt_z_p = document.getElementById("tilt_z");

    accel_x_p = document.getElementById("accel_x");
    accel_y_p = document.getElementById("accel_y");
    accel_z_p = document.getElementById("accel_z");



    window.addEventListener("deviceorientation", on_device_orientation);
    window.addEventListener("devicemotion", on_device_motion);
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);