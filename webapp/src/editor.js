// T: TODO Remove animations from highligh side
// T: TODO Show the cross only when you are hovering the tab
// T: TODO Add on the top the possibiltiy to specify a name for the project?
// T: TODO Add a real beginning section
// T: TODO Add a section where you can manage projects, files...

import { Vector2 } from './vector2.js';





const CONST = {
    tab_header_id: "tab-header",
    new_tab_id: "new-tab",
    tab_controller: "controller-tab",
    cross_tab: "close-tab",

    pages_div_id: "pages-div",
    hidden_editor_page_id: "page_hidden",

    section_class: "editor-page-section",
    section_header_div_class: "editor-page-section-header",
    section_header_arrow_class: "editor-page-section-header-arrow",
    section_header_content_class: "editor-page-section-content",
}

const UI = {
    selected_tab: null,
    current_page: null,

    // T: Progressive index for page ids
    next_page_id: 0,
}

// T: TODO Probably is it better to remove this class?
const INPUT_STATE = {
    grab_tab_offset: null,
    grabbed_tab: null,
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

        if (x >= rect_tab.left && x <= rect_tab.right)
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

// T: TODO In this case we will ad a new potential controller to the project.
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
    const section_content = section.children[1];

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

function setup_editor_page(editor_page)
{
    // T: TODO Here we can directly suppose that childrens are all sections
    for (let editor_el of editor_page.children)
    {
        // T: DEBUG
        console.log(editor_el);

        if (editor_el.classList.contains("editor-page-section"))
        {
            const editor_section_header = editor_el.children[0];
            editor_section_header.addEventListener("click", on_section_header);
        }
        else if (editor_el.classList.contains("editor-page-buttons"))
        {
            setup_base_buttons(editor_el.children);
        }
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

function new_button(event)
{
    // T: DEBUG
    console.log("new_button");
}

function new_slider(event)
{
    // T: DEBUG
    console.log("new_slider");
}

function new_analog_stick(event)
{
    // T: DEBUG
    console.log("new_analog_stick");
}

function new_dpad(event)
{
    // T: DEBUG
    console.log("new_dpad");
}

function new_radio_buttons(event)
{
    // T: DEBUG
    console.log("new_radio_buttons");
}

function new_checkbox(event)
{
    // T: DEBUG
    console.log("new_checkbox");
}

function create_section()
{
    const editor_page = document.getElementById(CONST.editor_page_hidden);
    // const new_section = editor_page.children[1].cloneNode(true);

    return new_section;
}

function setup_ui()
{
    const tab_header_div = document.getElementById(CONST.tab_header_id);

    UI.selected_tab = document.getElementsByClassName("tab controller-tab selected")[0];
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