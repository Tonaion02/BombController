const CONST = {
    tab_header_id: "tab-header",
    new_tab_id: "new-tab",
    tab_controller: "controller-tab",
    cross_tab: "close-tab",
}

const UI = {
    selected_tab: null,
}





function on_click_tab(event)
{
    // T: DEBUG
    console.log(event);

    UI.selected_tab.classList.remove("selected");
    const new_selected_tab = event.target.closest("." + CONST.tab_controller);
    new_selected_tab.classList.add("selected");
    UI.selected_tab = new_selected_tab;
}

// T: TODO What happens if all tab are closed?
function on_close_tab(event)
{
    // T: DEBUG
    console.log(event);

    const closed_tab = event.target.closest("." + CONST.tab_controller);
    if (closed_tab == UI.selected_tab)
    {
        closed_tab.remove();

        const tab_header_div = document.getElementById(CONST.tab_header_id);    
        UI.selected_tab = tab_header_div.children[0];
        UI.selected_tab.classList.add("selected");
    }
}

function new_tab(event)
{
    // T: DEBUG
    console.log("new tab pressed.");
}





function on_dom_content_loaded()
{
    const tab_header_div = document.getElementById(CONST.tab_header_id);

    UI.selected_tab = document.getElementsByClassName("tab controller-tab selected")[0];

    // T: DEBUG
    console.log(UI.selected_tab);

    for (let tab_el of tab_header_div.children)
    {
        // T: DEBUG
        console.log(tab_el);

        if (tab_el.classList.contains("new-tab"))
        {
            tab_el.addEventListener("click", new_tab);
        }
        else
        {
            tab_el.addEventListener("click", on_click_tab);
            tab_el.chil
        }
    }

    // T: DEBUG
    console.log("On dom content loaded");
}

document.addEventListener("DOMContentLoaded", on_dom_content_loaded);