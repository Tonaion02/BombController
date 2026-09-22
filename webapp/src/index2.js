// T: TODO Keep in mind that for IoS isn't so simple to retrieve the orientation
// and acceleration, you need to ask explictly for permissions

const tilt_x_p = document.getElementById("tilt_x");
const tilt_y_p = document.getElementById("tilt_y");
const tilt_z_p = document.getElementById("tilt_z");

const accel_x_p = document.getElementById("accel_x_p");
const accel_y_p = document.getElementById("accel_y_p");
const accel_z_p = document.getElementById("accel_z_p");





let device_orientation = 0;
let device_motion = 0;

function on_device_orientation(event)
{
    // T: DEBUG
    console.log(event);

    device_orientation += 1;

    tilt_x_p.textContent = device_orientation;
}

function on_device_motion(event)
{
    // T: DEBUG
    console.log(event);

    device_motion += 1;

    accel_x_p.textContent = device_motion;
}

function on_dom_content_loaded()
{
    window.addEventListener("deviceorientation", on_device_orientation);
    window.addEventListener("devicemotion", on_device_motion);
}

document.addEventListener('DOMContentLoaded', on_dom_content_loaded);