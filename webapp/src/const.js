export const CONST = Object.freeze({
    type_btn: 'type-btn',
    type_checkbox: 'type-checkbox',
    type_radio_btn: 'type-radio-button',
    type_radio_grp: 'type-radio-group',
    type_slider: 'type-slider',
    // T: TODO Fix the values(you need to use plain without dot for get by className)
    slider_label: '.type-slider-label',
    type_dpad_area: 'dpad',
    type_dpad_btn: 'dpad-btn',
    type_analog_stick: "type-analog-stick",
    type_orientation: 'type-orientation',
    type_device_rotation: "type-device-rotation",
    type_device_acceleration: "type-device-acceleration",

    input_send_subject: "input.unity",
    input_receive_subject: "input.client.>",
    input_priv_receive_subject: "input.priv",
    connection_subject: "connection",

    // T: TODO Check if is it possible to substitute that with something that is better suited to categories
    slider_move_category: "slider_move",
    button_press_category: "button_press",
    button_released_category: "button_released",
    radio_button_change_state_category: "radio_button_change_state",
    checkbox_change_state_category: "checkbox_change_state",
    analog_stick_move_category: "analog_stick_move",
    raw_device_rotation_category: "raw_device_rotation",
    device_rotation_category: "device_rotation",
    device_acceleration_category: "device_acceleration",
    play_sound_category: "remote_play_sound",
    remote_vibrate_category: "remote_vibrate",
    change_controller_category: "change_controller",


    controller_root_div_id: "controller-root",
    controller_viewport_class: "controller-viewport",
    dyncamic_style_tag_id: "dynamic-styles",
    rotate_overlay_id: "rotate-overlay",
});