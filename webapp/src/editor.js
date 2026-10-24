import { Vector2 } from './vector2.js';





const CONST = {
    tab_header_id: "tab-header",
    new_tab_id: "new-tab",
    tab_controller: "controller-tab",
    cross_tab: "close-tab",

    pages_div_id: "pages-div",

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
// For now I will ad only the tab, but in the future you will need the to add
// the tab with the initial menu, for example at least to write the name of
// the controller, that will be saved in the project file.
function new_tab(event)
{
    // T: DEBUG
    console.log("new tab pressed.");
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





function on_dom_content_loaded()
{
    // T: UI part (START)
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
            tab_el.addEventListener("pointerdown", on_click_tab);
            tab_el.children[1].addEventListener("click", on_close_tab);

            tab_el.addEventListener("dragstart", on_drag_tab);
            tab_el.addEventListener("dragend", on_drag_end_tab);
        }
    }

    const editor_pages_div = document.getElementById(CONST.pages_div_id);

    for (let editor_page of editor_pages_div.children)
    {
        // T: DEBUG
        console.log(editor_page);

        // T: TODO Here we can directly suppose that childrens are all sections
        for (let editor_section of editor_page.children)
        {
            // T: DEBUG
            console.log(editor_section);

            const editor_section_header = editor_section.children[0];
            editor_section_header.addEventListener("click", on_section_header);
        }
    }
    // T: UI part (END)



    // T: DEBUG
    console.log("On dom content loaded");
}

document.addEventListener("DOMContentLoaded", on_dom_content_loaded);