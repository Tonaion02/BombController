// T: TODO Remove animations from highligh side
// T: TODO Show the cross only when you are hovering the tab
// T: TODO Add on the top the possibiltiy to specify a name for the project?
// T: TODO Add a real beginning section
// T: TODO Add a section where you can manage projects, files...
// T: TODO I think it's necessary to add a transition for the section when it's closed and when it's opened.
// T: TODO Add an image of an analog stick in sections dedicated to it
// T: TODO Probably it's better to put scrolling on y-axis in Controller Content, so the rest of the 
// UI will be remain fixed where it is.
// T: OPT Once we have fixed a structure for the front-end, base on that to optimize the building of that...

// T: TODO I think that is necessary to substitute some target.closest with currentTarget... search for them

import { Vector2 } from './vector2.js';





const CONST = {
    tab_header_id: "tab-header",
    new_tab_id: "new-tab",
    tab_controller: "controller-tab",
    cross_tab: "close-tab",

    pages_div_id: "pages-div",
    hidden_editor_page_id: "page_hidden",

    button_hidden_id: "button_hidden",
    slider_hidden_id: "slider_hidden",
    checkbox_hidden_id: "checkbox_hidden",
    radio_button_hidden_id: "radio_button_hidden",
    analog_stick_hidden_id: "analog_stick_hidden",
    dpad_hidden_id: "dpad_hidden",
    editor_page_buttons_id: "editor_page_buttons_hidden",
    scrollable_container_element_buttons_id: "scrollable_container_element_buttons_hidden",

    controller_content_class: "editor-page-controller-content",
    scrollable_container_element_class: "scrollable-container-element",

    section_class: "editor-page-section",
    section_header_div_class: "editor-page-section-header",
    section_header_arrow_class: "editor-page-section-header-arrow",
    section_header_cross_class: "editor-page-section-cross",
    section_content_class: "editor-page-section-content",
}

const DRAG_TYPE = {
    TAB: "tab",
    SECTION_CONTENT: "section_content",
    CONTAINER_ELEMENT: "scrollable-container-element",
}

const UI = {
    selected_tab: null,
    current_page: null,

    // T: Progressive index for page ids
    next_page_id: 0,

    next_section: 0,
    next_element: 0,
}

const INPUT_STATE = {
    grab_tab_offset: null,
    grabbed_tab: null,
    grabbed_section: null,
    grabbed_container_element: null,
    last_overed_container_element: null,

    // T: This variable represent the type of elements that are dragged around
    grabbed_type: null,
}

// T: This is the object that represent the project
const CURRENT_PROJ = {
    controllers: [],
}





function on_click_tab(event)
{
    // T: DEBUG
    console.log(event);

    // T: TODO It will be necessary to find another solution to generate
    // only the event for when is clicked the close tab and not the rest
    // of the tab.
    if (event.target.classList.contains(CONST.cross_tab))
    {
        return;
    }

    const new_selected_tab = event.target.closest("." + CONST.tab_controller);
    if (new_selected_tab != UI.selected_tab)
    {
        UI.selected_tab.classList.remove("selected");
        new_selected_tab.classList.add("selected");
        UI.selected_tab = new_selected_tab;

        UI.current_page.classList.remove("selected");
        const new_selected_page = document.getElementById(UI.selected_tab.dataset.page_id);
        console.log(new_selected_page);
        UI.current_page = new_selected_page;
        UI.current_page.classList.add("selected");
    }
}

// T: TODO Investigate why when I change the new selected tab, it needs some time
// to update in the UI it.
function on_close_tab(event)
{
    // T: DEBUG
    console.log(event);

    const closed_tab = event.target.closest("." + CONST.tab_controller);
    closed_tab.remove();

    if (closed_tab == UI.selected_tab)
    {
        const tab_header_div = document.getElementById(CONST.tab_header_id);
        UI.selected_tab = tab_header_div.children[0];
        UI.selected_tab.classList.add("selected");

        UI.current_page = document.getElementById(UI.selected_tab.dataset.page_id);
        UI.current_page.classList.add("selected");
    }

    const page = document.getElementById(closed_tab.dataset.page_id);
    page.remove();
}

function on_drag_tab(event)
{
    // T: DEBUG
    console.log(event);

    INPUT_STATE.grabbed_type = DRAG_TYPE.TAB;

    const grabbed_tab = event.target.closest("." + CONST.tab_controller);
    const rect = grabbed_tab.getBoundingClientRect();

    INPUT_STATE.grab_tab_offset = new Vector2(event.clientX - rect.left, event.clientY - rect.top);

    INPUT_STATE.grabbed_tab = grabbed_tab;

    // T: DEBUG
    // console.log(`x: ${INPUT_STATE.grab_tab_offset.x}, y: ${INPUT_STATE.grab_tab_offset.y}`);
}

function on_drag_end_tab(event)
{
    // T: DEBUG
    console.log(event);

    // T: Filter when the type of the element is dragged 
    if (INPUT_STATE.grabbed_type != DRAG_TYPE.TAB)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    const tab_header_div = document.getElementById(CONST.tab_header_id);
    const rect = tab_header_div.getBoundingClientRect();

    const x = event.clientX - rect.left - INPUT_STATE.grab_tab_offset.x;
    // const y = event.clientY - rect.top - INPUT_STATE.grab_tab_offset.y;

    const last_tab = tab_header_div.children[tab_header_div.children.length - 2];
    last_tab.classList.remove("right_highlight_side");

    let moved = false;

    for (let tab of tab_header_div.children)
    {
        // T: Clear precedent highlighted side from tabs
        tab.classList.remove("highlight_side");

        // T: Understand between what tabs are placed the dragged tab
        const rect_tab = tab.getBoundingClientRect();

        if (x >= rect_tab.left && x <= rect_tab.right)
        {
            tab_header_div.insertBefore(INPUT_STATE.grabbed_tab, tab);
            moved = true;
        }
    }

    if (! moved)
    {
        tab_header_div.insertBefore(INPUT_STATE.grabbed_tab, last_tab);
    }
}

function on_drag_over_tab(event)
{
    // T: DEBUG
    console.log(event);

    // T: Filter when the type of the element is dragged 
    if (INPUT_STATE.grabbed_type != DRAG_TYPE.TAB)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    const tab_header_div = document.getElementById(CONST.tab_header_id);
    const rect = tab_header_div.getBoundingClientRect();

    const x = event.clientX - rect.left - INPUT_STATE.grab_tab_offset.x;
    // const y = event.clientY - rect.top - INPUT_STATE.grab_tab_offset.y;

    const last_tab = tab_header_div.children[tab_header_div.children.length - 2];
    last_tab.classList.remove("right_highlight_side");

    let in_tab_controller = false;

    for (let tab of tab_header_div.children)
    {
        // T: Clear precedent highlighted side from tabs
        tab.classList.remove("highlight_side");

        // T: Understand between what tabs are placed the dragged tab
        const rect_tab = tab.getBoundingClientRect();

        if (x >= rect_tab.left && x < rect_tab.right)
        {
            if (tab.classList.contains(CONST.tab_controller))
            {
                in_tab_controller = true;

                tab.classList.add("highlight_side");
            }
        }
    }

    if (! in_tab_controller)
    {
        last_tab.classList.add("right_highlight_side");
    }

    // T: DEBUG
    console.log(`x: ${x}`);
}

// T: TODO In this case we will add a new potential controller to the project.
function new_tab(event)
{
    // T: DEBUG
    console.log("new tab pressed.");

    const tab_header_div = document.getElementById(CONST.tab_header_id);
    const new_tab = tab_header_div.children[0].cloneNode(true);
    new_tab.classList.remove("selected");
    const new_button = tab_header_div.children[tab_header_div.children.length - 1];
    tab_header_div.insertBefore(new_tab, new_button);

    create_tab(new_tab, "page_" + UI.next_page_id);
    create_editor_page();
}

function on_section_header(event)
{
    // T: DEBUG
    console.log(event);

    const section = event.target.closest("." + CONST.section_class);
    const section_header = section.children[0];
    // const section_content = section.children[1];
    const section_content = section.querySelector("." + "editor-page-section-content");

    if (section_header.classList.contains("open"))
    {
        section_header.classList.remove("open");

        // T: Remove the "open" class for styling to the arrow
        section_header.children[0].classList.remove("open");

        // T: Hide the content of this section
        section_content.classList.remove("open");
    }
    else
    {
        section_header.classList.add("open");

        // T: Add the "open" class for styling to the arrow
        section_header.children[0].classList.add("open");

        // T: Show the content of this section
        section_content.classList.add("open");
    }
}

function on_cross_section_header(event)
{
    const section = event.target.closest("." + CONST.section_class);
    section.remove();
}

function on_drag_section(event)
{
    // T: DEBUG
    console.log(event);

    INPUT_STATE.grabbed_type = DRAG_TYPE.SECTION_CONTENT;

    const grabbed_section = event.target.closest("." + CONST.section_class);

    INPUT_STATE.grabbed_section = grabbed_section;
}

function on_drag_drop_section(event)
{
    // T: DEBUG
    console.log(event);

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.SECTION_CONTENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);

    // T: Clear the border highligthing (START)
    for (let editor_section of controller_content.children)
    {
        editor_section.classList.remove("top_highligth");
    }
    // T: Clear the border highligthing (END)

    const section_overed = event.currentTarget.closest("." + CONST.section_class);

    // T: DEBUG
    console.log(section_overed);

    if (section_overed != INPUT_STATE.grabbed_section)
    {
        // T: DEBUG
        console.log("Section dropped!");

        controller_content.insertBefore(INPUT_STATE.grabbed_section, section_overed);
    }
}

function on_drag_over_section(event)
{
    // T: DEBUG
    // console.log(event);

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.SECTION_CONTENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    // T: DEBUG
    console.log("on_drag_over_section");

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);

    // T: Clear the border highligthing (START)
    for (const editor_section of controller_content.children)
    {
        editor_section.classList.remove("top_highligth");
    }
    // T: Clear the border highligthing (END)

    const section = event.currentTarget;

    // T: DEBUG
    console.log(section);

    section.classList.add("top_highligth");
}

function on_drag_leave_section(event)
{
    // T: DEBUG
    console.log(event);

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.SECTION_CONTENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);

    // T: Clear the border highligthing (START)
    for (let editor_section of controller_content.children)
    {
        editor_section.classList.remove("top_highligth");
    }
    // T: Clear the border highligthing (END)
}

function on_drag_container_element(event)
{
    // T: DEBUG
    console.log(event);

    console.log("on_drag_container_element");

    INPUT_STATE.grabbed_type = DRAG_TYPE.CONTAINER_ELEMENT;

    const grabbed_container = event.target.closest("." + CONST.scrollable_container_element_class);

    INPUT_STATE.grabbed_container_element = grabbed_container;

    // T: Stop the propagation of the event
    event.stopPropagation();
}

function on_drag_over_container_element(event)
{
    // T: DEBUG
    // console.log(event);

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.CONTAINER_ELEMENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    if (INPUT_STATE.last_overed_container_element != null)
    {
        INPUT_STATE.last_overed_container_element.classList.remove("top_highligth");
    }

    const container_element_overed = event.target.closest("." + CONST.scrollable_container_element_class);
    container_element_overed.classList.add("top_highligth");

    INPUT_STATE.last_overed_container_element = container_element_overed;

    // T: DEBUG
    console.log("on_drag_over_container_element");

    // T: Stop the propagation of the event
    event.stopPropagation();
}

function on_drag_drop_container_element(event)
{
    // T: DEBUG
    console.log(event);

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.CONTAINER_ELEMENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }
    else
    {
        // T: Remove the stop-icon
        event.preventDefault();
    }

    INPUT_STATE.last_overed_container_element.classList.remove("top_highligth");
    INPUT_STATE.last_overed_container_element = null;

    const container_element_dropped = event.currentTarget.closest("." + CONST.scrollable_container_element_class);
    const section_content = event.currentTarget.closest("." + CONST.section_class).children[1];

    section_content.insertBefore(INPUT_STATE.grabbed_container_element, container_element_dropped);

    // T: Stop the propagation of the event
    event.stopPropagation();
}

function on_drag_leave_container_element(event)
{
    // T: DEBUG
    console.log("on_drag_leave_container_element");

    if (INPUT_STATE.grabbed_type != DRAG_TYPE.CONTAINER_ELEMENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }

    if (INPUT_STATE.last_overed_container_element != null)
    {
        INPUT_STATE.last_overed_container_element.classList.remove("top_highligth");
        INPUT_STATE.last_overed_container_element = null;
    }
}





function create_tab(tab_el, page_id)
{
    tab_el.dataset.page_id = page_id;

    tab_el.addEventListener("pointerdown", on_click_tab);
    tab_el.children[1].addEventListener("click", on_close_tab);

    tab_el.addEventListener("dragstart", on_drag_tab);
    tab_el.addEventListener("dragend", on_drag_end_tab);
}

function setup_base_buttons(buttons)
{
    const new_button_butt = buttons[0];
    const new_slider_butt = buttons[1];
    const new_radio_buttons_butt = buttons[2];
    const new_checkbox_butt = buttons[3];
    const new_analog_stick_butt = buttons[4];
    const new_dpad_butt = buttons[5];

    new_button_butt.addEventListener("click", new_button);
    new_slider_butt.addEventListener("click", new_slider);
    new_radio_buttons_butt.addEventListener("click", new_radio_buttons);
    new_checkbox_butt.addEventListener("click", new_checkbox);
    new_analog_stick_butt.addEventListener("click", new_analog_stick);
    new_dpad_butt.addEventListener("click", new_dpad);
}

function setup_base_buttons_section(buttons)
{
    const new_button_butt = buttons[0];
    const new_slider_butt = buttons[1];
    const new_radio_buttons_butt = buttons[2];
    const new_checkbox_butt = buttons[3];

    new_button_butt.addEventListener("click", new_button_section);
    new_slider_butt.addEventListener("click", new_slider_section);
    new_radio_buttons_butt.addEventListener("click", new_radio_buttons_section);
    new_checkbox_butt.addEventListener("click", new_checkbox_section);
}

function setup_editor_page(editor_page)
{
    const sections = editor_page.querySelectorAll(".editor-page-section");

    // T: DEBUG
    console.log(sections);

    for (const section of sections)
    {
        const editor_section_header = section.children[0];
        editor_section_header.addEventListener("click", on_section_header);
    }

    const editor_page_buttons = editor_page.querySelector(".editor-page-buttons");

    // T: DEBUG
    // console.log(editor_page_buttons);

    if (editor_page_buttons != null)
    {
        setup_base_buttons(editor_page_buttons.children);
    }
}

function create_editor_page()
{
    const editor_pages_div = document.getElementById(CONST.pages_div_id);
    const editor_page_hidden = document.getElementById(CONST.hidden_editor_page_id);

    const new_editor_page = editor_page_hidden.cloneNode(true);
    new_editor_page.id = "page_" + UI.next_page_id;
    UI.next_page_id += 1;

    editor_pages_div.appendChild(new_editor_page);

    setup_editor_page(new_editor_page);
}

// T: TODO This is a temporary function that will be deleted in the future...
function next_section()
{
    UI.next_section += 1;
    return "section_" + UI.next_section;
}

// T: TODO This is a temporary function that will be deleted in the future...
function next_element()
{
    UI.next_element += 1;
    return UI.next_element;
}

function new_button(event)
{
    // T: DEBUG
    console.log("new_button");

    const new_section = create_section(true);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_button = document.getElementById(CONST.button_hidden_id).cloneNode(true);
    const text_boxes = new_button.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    for(const text_box of text_boxes)
    {
        text_box.children[1].value = "new_button_" + next_id;
    }
    new_button.addEventListener("dragstart", on_drag_container_element);
    new_button.addEventListener("dragover", on_drag_over_container_element);
    new_button.addEventListener("drop", on_drag_drop_container_element);
    new_button.addEventListener("dragleave", on_drag_leave_container_element);
    new_section_content.appendChild(new_button);

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

function new_slider(event)
{
    // T: DEBUG
    console.log("new_slider");

    const new_section = create_section(true);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_slider = document.getElementById(CONST.slider_hidden_id).cloneNode(true);
    const text_boxes = new_slider.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    text_boxes[0].children[1].value = "new_slider_" + next_id;
    text_boxes[1].children[1].value = "new_slider_" + next_id;
    new_slider.addEventListener("dragstart", on_drag_container_element);
    new_slider.addEventListener("dragover", on_drag_over_container_element);
    new_slider.addEventListener("drop", on_drag_drop_container_element);
    new_slider.addEventListener("dragleave", on_drag_leave_container_element);
    new_section_content.appendChild(new_slider);

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

function new_option_button(event)
{
    // T: DEBUG
    console.log(event);

    const buttons_group = event.target.parentElement;

    const new_option = buttons_group.children[1].cloneNode(true);
    buttons_group.appendChild(new_option);
}

function new_radio_buttons(event)
{
    // T: DEBUG
    console.log("new_radio_buttons");

    const new_section = create_section(true);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_radio_buttons = document.getElementById(CONST.radio_button_hidden_id).cloneNode(true);
    const new_option_button_ = new_radio_buttons.querySelector("." + "simple-button");
    new_option_button_.addEventListener("click", new_option_button);
    new_radio_buttons.addEventListener("dragstart", on_drag_container_element);
    new_radio_buttons.addEventListener("dragover", on_drag_over_container_element);
    new_radio_buttons.addEventListener("drop", on_drag_drop_container_element);
    new_radio_buttons.addEventListener("dragleave", on_drag_leave_container_element);
    new_section_content.appendChild(new_radio_buttons);

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

function new_checkbox(event)
{
    // T: DEBUG
    console.log("new_checkbox");

    const new_section = create_section(true);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_checkbox = document.getElementById(CONST.checkbox_hidden_id).cloneNode(true);
    const text_boxes = new_checkbox.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    text_boxes[0].children[1].value = "new_checkbox_" + next_id;
    text_boxes[1].children[1].value = "new_checkbox_" + next_id;
    new_checkbox.addEventListener("dragstart", on_drag_container_element);
    new_checkbox.addEventListener("dragover", on_drag_over_container_element);
    new_checkbox.addEventListener("drop", on_drag_drop_container_element);
    new_checkbox.addEventListener("dragleave", on_drag_leave_container_element);
    new_section_content.appendChild(new_checkbox);
    
    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

function new_analog_stick(event)
{
    // T: DEBUG
    console.log("new_analog_stick");

    const new_section = create_section(false);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_analog_stick = document.getElementById(CONST.analog_stick_hidden_id).cloneNode(true);
    const text_boxes = new_analog_stick.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    text_boxes[0].children[1].value = "new_analog_stick_" + next_id;
    new_section_content.appendChild(new_analog_stick);

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

function new_dpad(event)
{
    // T: DEBUG
    console.log("new_dpad");

    const new_section = create_section(false);
    new_section.children[0].children[1].textContent = next_section();
    const new_section_content = new_section.children[1];

    const new_dpad = document.getElementById(CONST.dpad_hidden_id).cloneNode(true);
    const text_boxes = new_dpad.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    const new_dpad_id = "new_dpad_" + next_id;
    text_boxes[0].children[1].value = new_dpad_id + "_up";
    text_boxes[1].children[1].value = new_dpad_id + "_right";
    text_boxes[2].children[1].value = new_dpad_id + "_down";
    text_boxes[3].children[1].value = new_dpad_id + "_left";
    new_section_content.appendChild(new_dpad);

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(new_section);
}

// T: Buttons internal to the section (START)
function new_button_section(event)
{
    // T: DEBUG
    console.log("new_button_section");

    const section = event.currentTarget.closest("." + CONST.section_class);
    const current_section_content = section.querySelector("." + CONST.section_content_class);
    
    console.log(event.currentTarget);

    const new_button = document.getElementById(CONST.button_hidden_id).cloneNode(true);
    const text_boxes = new_button.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    for(const text_box of text_boxes)
    {
        text_box.children[1].value = "new_button_" + next_id;
    }
    new_button.addEventListener("dragstart", on_drag_container_element);
    new_button.addEventListener("dragover", on_drag_over_container_element);
    new_button.addEventListener("drop", on_drag_drop_container_element);
    new_button.addEventListener("dragleave", on_drag_leave_container_element);
    current_section_content.appendChild(new_button);
}

function new_slider_section(event)
{
    // T: DEBUG
    console.log("new_slider_section");

    const section = event.currentTarget.closest("." + CONST.section_class);
    const current_section_content = section.querySelector("." + CONST.section_content_class);

    const new_slider = document.getElementById(CONST.slider_hidden_id).cloneNode(true);
    const text_boxes = new_slider.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    text_boxes[0].children[1].value = "new_slider_" + next_id;
    text_boxes[1].children[1].value = "new_slider_" + next_id;
    new_slider.addEventListener("dragstart", on_drag_container_element);
    new_slider.addEventListener("dragover", on_drag_over_container_element);
    new_slider.addEventListener("drop", on_drag_drop_container_element);
    new_slider.addEventListener("dragleave", on_drag_leave_container_element);
    current_section_content.appendChild(new_slider);
}

function new_radio_buttons_section(event)
{
    // T: DEBUG
    console.log("new_radio_buttons_section");

    const section = event.currentTarget.closest("." + CONST.section_class);
    const current_section_content = section.querySelector("." + CONST.section_content_class);

    const new_radio_buttons = document.getElementById(CONST.radio_button_hidden_id).cloneNode(true);
    const new_option_button_ = new_radio_buttons.querySelector("." + "simple-button");
    new_option_button_.addEventListener("click", new_option_button);
    new_radio_buttons.addEventListener("dragstart", on_drag_container_element);
    new_radio_buttons.addEventListener("dragover", on_drag_over_container_element);
    new_radio_buttons.addEventListener("drop", on_drag_drop_container_element);
    new_radio_buttons.addEventListener("dragleave", on_drag_leave_container_element);
    current_section_content.appendChild(new_radio_buttons);
}

function new_checkbox_section(event)
{
    // T: DEBUG
    console.log("new_checkbox_section");

    const section = event.currentTarget.closest("." + CONST.section_class);
    const current_section_content = section.querySelector("." + CONST.section_content_class);

    const new_checkbox = document.getElementById(CONST.checkbox_hidden_id).cloneNode(true);
    const text_boxes = new_checkbox.querySelectorAll("." + "simple-textbox");
    const next_id = next_element();
    text_boxes[0].children[1].value = "new_checkbox_" + next_id;
    text_boxes[1].children[1].value = "new_checkbox_" + next_id;
    new_checkbox.addEventListener("dragstart", on_drag_container_element);
    new_checkbox.addEventListener("dragover", on_drag_over_container_element);
    new_checkbox.addEventListener("drop", on_drag_drop_container_element);
    new_checkbox.addEventListener("dragleave", on_drag_leave_container_element);
    current_section_content.appendChild(new_checkbox);
}
// T: Buttons internal to the section (END)

// T: TODO Add a boolean that control if a close button will be added to the section or not.
function create_section(setup_buttons)
{
    const editor_page = document.getElementById(CONST.hidden_editor_page_id);
    const controller_content = editor_page.querySelector("." + CONST.controller_content_class);
    const section_to_copy = controller_content.children[0];
    const new_section = section_to_copy.cloneNode(false);

    const new_section_header = section_to_copy.children[0].cloneNode(true);
    new_section.appendChild(new_section_header);
    new_section_header.addEventListener("click", on_section_header);

    const close_button = new_section_header.querySelector("." + CONST.section_header_cross_class);
    close_button.addEventListener("click", on_cross_section_header);

    let new_section_content = section_to_copy.children[1].cloneNode(false);
    console.log(new_section_content);

    if (setup_buttons)
    {
        const buttons = document.getElementById(CONST.scrollable_container_element_buttons_id).cloneNode(true);

        new_section_content.appendChild(buttons);

        setup_base_buttons_section(buttons.children);
    }

    new_section.appendChild(new_section_content);

    new_section.addEventListener("dragstart", on_drag_section);
    new_section.addEventListener("drop", on_drag_drop_section);
    new_section.addEventListener("dragleave", on_drag_leave_section);
    new_section.addEventListener("dragover", on_drag_over_section);

    return new_section;
}

function setup_ui()
{
    const tab_header_div = document.getElementById(CONST.tab_header_id);

    UI.selected_tab = tab_header_div.children[0];
    UI.current_page = document.getElementById(UI.selected_tab.dataset.page_id);

    tab_header_div.addEventListener("dragover", on_drag_over_tab);

    for (let tab_el of tab_header_div.children)
    {
        // T: DEBUG
        console.log(tab_el);

        if (tab_el.id == "new-tab")
        {
            tab_el.addEventListener("pointerdown", new_tab);
        }
        else
        {
            create_tab(tab_el, tab_el.dataset.page_id);
        }
    }

    const editor_pages_div = document.getElementById(CONST.pages_div_id);

    for (let editor_page of editor_pages_div.children)
    {
        // T: DEBUG
        console.log(editor_page);

        if (editor_page.id != 0)
        {
            setup_editor_page(editor_page);
        }
    }



    UI.next_page_id = 3;
}





function on_dom_content_loaded()
{
    setup_ui();

    // T: DEBUG
    console.log("On dom content loaded");
}

document.addEventListener("DOMContentLoaded", on_dom_content_loaded);