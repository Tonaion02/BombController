// T: TODO Investigate the incorrect use of "for" property of label
// T: TODO Remove animations from highligh side
// T: TODO Write a real beginning section
// T: TODO I think that is necessary to substitute some target.closest with currentTarget... search for them

import { Vector2 } from './vector2.js';





// T: TODO Re-Organize a little bit constants.
const CONST =
{
    editor_version: "1.0.0",
    indexedDB_name: "BombEditor_autosave",

    tab_header_id: "tab-header",
    // T: This need to be completed by the id of the controller
    tab_id: "tab_",
    new_tab_id: "new-tab",
    tab_controller: "controller-tab",
    cross_tab: "close-tab",

    pages_div_id: "pages-div",
    hidden_editor_page_id: "page_hidden",
    section_hidden_id: "editor_page_section_hidden",

    button_hidden_id: "button_hidden",
    slider_hidden_id: "slider_hidden",
    checkbox_hidden_id: "checkbox_hidden",
    radio_button_hidden_id: "radio_button_hidden",
    analog_stick_hidden_id: "analog_stick_hidden",
    dpad_hidden_id: "dpad_hidden",
    editor_page_buttons_id: "editor_page_buttons_hidden",
    scrollable_container_element_buttons_id: "scrollable_container_element_buttons_hidden",
    generic_element_title_id: "title_generic_element_hidden",
    cross_generic_element_id: "cross_generic_element_hidden",

    // T: This need to be completed by the id of the controller
    textbox_display_name_id: "display_name_",
    // T: This need to be completed by the id of the controller
    checkbox_device_orientation_id: "device_orientation_",
    // T: This need to be completed by the id of the controller
    checkbox_device_motion_id: "device_motion_",
    // T: This need to be completed by the id of the controller
    button_toggle_orientation_id: "orientation_",

    simple_textbox_id: "simple_textbox_hidden",
    simple_checkbox_id: "simple_checkbox_hidden",
    simple_slider_id: "simple_slider_hidden",
    simple_expandable_list_id: "simple_expandable_list_hidden",
    simple_textbox_class: "simple-textbox",

    // T: This need to be completed by the id of the controller
    editor_simulator_phone_frame_id: "editor_simulator_phone_frame_",
    editor_simulator_phone_frame_class: "editor-simulator-phone-frame",
    // T: This need to be completed by the id of the controller
    editor_simulator_phone_frame_container_id: "editor_simulator_phone_frame_container_",
    editor_simulator_phone_frame_container_class: "editor-simulator-phone-frame-container",
    aspect_ratio_selector_class: "aspect-ratio-selector",
    phone_frame_controller_viewport_class: "controller-viewport",
    phone_frame_controller_dynamic_styles_id: "dynamic-styles",
    phone_frame_controller_orientation: "portrait",

    editor_controller_settings_class :"editor-page-section-controller-settings",

    controller_content_class: "editor-page-controller-content",
    scrollable_container_element_class: "scrollable-container-element",

    section_class: "editor-page-section",
    section_header_div_class: "editor-page-section-header",
    section_header_arrow_class: "editor-page-section-header-arrow",
    section_header_cross_class: "editor-page-section-cross",
    section_content_class: "editor-page-section-content",

    save_project_button_id: "save_project",
    import_project_button_id: "import_project",
    import_project_input_id: "import_project_input",
    export_html_button_id: "export_html",
    update_simulator_button_id: "update_simulator",

    open_project_menu_btn_id: "project_menu_btn",
    close_project_menu_btn_id: "project_menu_close",
    overlay_project_menu_id: "project_menu_overlay",
    project_menu_controllers_list_id: "project_menu_controllers_list",
    project_menu_controller_entry_hidden_id: "project_menu_controller_entry_hidden",
}

const DRAG_TYPE = {
    TAB: "tab",
    SECTION_CONTENT: "section_content",
    CONTAINER_ELEMENT: "scrollable-container-element",
}

const UI = {
    selected_tab: null,
    current_page: null,

    // T: TODO This will be used in a near future to remember what are the elements that are selected
    selected_elements: [],

    // T: TODO Remove it and everything that is related to it because it's useless(probably)
    next_section: 0,
    next_option_id: 0,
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

const storage =
{
    local_storage_connection: null,
    loaded_project: null,
    is_saving: false,
}





// T: This is the part of the code that interact with the project (START)
// T: Add methods to change the settings, because otherwise it's difficult to put is_dirty flag to the
// T: TODO Note that in this part group is the correspondent of a section, it is obvious that is necessary
// that names become equals.
// T: TODO This class express the structure of the project and also the structure of the element
// that will be then displayed in the UI. But a lot of this code is expressed like setting elements
// in JSON. I think that this code needs at least to be re-structured.
class PROJECT {

    // T: This is the object that represent the project
    static CURRENT_PROJ =
    {
        project_version: CONST.editor_version,

        // T: A flag that is used to indicate if the project is updated and
        // it's not already saved.
        is_dirty: false,

        next_controller_id: 0,
        next_group_id: 0,
        next_element_id: 0,

        controllers:
        {

        },
    }

    static new_controller()
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller_id = "controller_" + this.CURRENT_PROJ.next_controller_id;
        this.CURRENT_PROJ.controllers[controller_id] =
        {
            controller_name: controller_id,
            display_name: controller_id,             // T: This is the name that is displayed, so that is seen
            settings:
            {
                device_orientation:     false,
                device_motion:          false,
                orientation:            "landscape",
            },
            groups_order: [],
            groups: {},
        };
        this.CURRENT_PROJ.next_controller_id += 1;

        this.CURRENT_PROJ.controllers[controller_id];

        // T: DEBUG
        console.log(this.CURRENT_PROJ);

        return controller_id;
    }

    static new_group(controller_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const new_group_id = "group_" + this.CURRENT_PROJ.next_group_id;
        this.CURRENT_PROJ.next_group_id += 1;
        const new_group =
        {
            elems_order: [],
            elems: {},
        };
        const controller = this.CURRENT_PROJ.controllers[controller_id];
        controller.groups_order.push(new_group_id);
        controller.groups[new_group_id] = new_group;

        return new_group_id;
    }

    static new_element(controller_id, group_id, type_el)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];
        const new_el_id = "el_" + this.CURRENT_PROJ.next_element_id;

        this.CURRENT_PROJ.next_element_id += 1;

        const web_controller_element = WebControllerElements.create(type_el);

        const group = controller.groups[group_id];
        group.elems_order.push(new_el_id);
        group.elems[new_el_id] = web_controller_element;

        return new_el_id;
    }

    static remove_controller(controller_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        delete this.CURRENT_PROJ.controllers[controller_id];
    }

    static remove_group(controller_id, group_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];

        // T: DEBUG
        console.log(controller);

        delete controller.groups[group_id];

        const index = controller.groups_order.indexOf(group_id);
        if (index > -1)
        {
            controller.groups_order.splice(index, 1);
        }
    }

    // T: This function is used to remove a generic element with id: el_id contained in the group with id: group_id and in the
    // controller with id: controller_id.
    static remove_el(controller_id, group_id, el_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];
        const group = controller.groups[group_id];
        delete group.elems[el_id];

        const index = group.elems_order.indexOf(el_id);
        if (index > -1)
        {
            group.elems_order.splice(index, 1);
        }
    }

    static move_group(controller_id, group_id_to_move, group_id_where_to_move)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];

        const index_to_move = controller.groups_order.indexOf(group_id_to_move);
        const index_where_to_move = controller.groups_order.indexOf(group_id_where_to_move);

        const group_to_remove = controller.groups_order[index_to_move];
        controller.groups_order.splice(index_to_move, 1);
        controller.groups_order.splice(index_where_to_move, 0, group_to_remove);
    }

    static move_el(controller_id, el_id_to_move, el_id_where_to_move, group_id_from, group_id_to)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];

        const group_from = controller.groups[group_id_from];
        const group_to = controller.groups[group_id_to];

        const index_el_to_move = group_from.elems_order.indexOf(el_id_to_move);
        const index_el_where_to_move = group_to.elems_order.indexOf(el_id_where_to_move);

        const el_to_move = group_from.elems[el_id_to_move];

        group_from.elems_order.splice(index_el_to_move, 1);
        delete group_from.elems[el_id_to_move];
        group_to.elems_order.splice(index_el_where_to_move, 0, el_id_to_move);
        group_to.elems[el_id_to_move] = el_to_move;
    }

    static move_el_same_section(controller_id, el_id_to_move, el_id_where_to_move, group_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];

        const group = controller.groups[group_id];

        const index_el_to_move = group.elems_order.indexOf(el_id_to_move);
        const index_el_where_to_move = group.elems_order.indexOf(el_id_where_to_move);

        group.elems_order.splice(index_el_to_move, 1);
        group.elems_order.splice(index_el_where_to_move, 0, el_id_to_move);
    }

    // T: TODO Probably it's possible to make more granular this update, putting a specific id
    // on the HTML of each field.
    // T: TODO Probably it's better to make this as possible independent from the html,
    // so for example the root element of the controller is passed from outside, this can
    // be an idea.
    static update(controller_id, group_id, el_id)
    {
        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];

        // T: DEBUG
        // console.log(controller);

        const group = controller.groups[group_id];

        // T: DEBUG
        // console.log(group);

        const element = group.elems[el_id];

        // T: DEBUG
        // console.log(element);

        const html_element = document.getElementById(el_id);

        WebControllerElements.update(element, html_element);
    }

    // T: Update the settings in this function.
    static update_settings(controller_id)
    {
        // T: DEBUG
        console.log("update settings");

        this.CURRENT_PROJ.is_dirty = true;

        const controller = this.CURRENT_PROJ.controllers[controller_id];
        const settings = controller.settings;

        const html_page_controller = document.getElementById(controller_id);
        const html_settings = html_page_controller.querySelector("." + CONST.editor_controller_settings_class);
        const html_settings_section = html_settings.children[1];

        const textbox_display_name = html_settings_section.children[0];
        const checkbox_device_orientation = html_settings_section.children[1];
        const checkbox_device_motion = html_settings_section.children[2];
        const button_toggle_orientation = html_settings_section.children[3];

        let textbox;
        let checkbox;

        textbox = textbox_display_name.children[1];

        // T: DEBUG
        console.log(textbox);

        controller.display_name = textbox.value;

        checkbox = checkbox_device_orientation.children[0];
        settings.device_orientation = checkbox.checked;

        checkbox = checkbox_device_motion.children[0];
        settings.device_motion = checkbox.checked;

        const orientation = button_toggle_orientation.dataset.orientation;
        settings.orientation = orientation;
    }



    // T: TODO Add the import of multimedia content here
    static async import(project_archive)
    {
        const zip = new JSZip();

        try
        {
            const content = await zip.loadAsync(project_archive);

            const json_text = await content.file("project.json").async("string");

            // T: DEBUG
            console.log(json_text);

            this.CURRENT_PROJ = JSON.parse(json_text);

            // T: DEBUG
            console.log(this.CURRENT_PROJ);
        }
        catch(error)
        {
            // T: Error
            console.error("Error reading or parsing JSON file:", error);
        }
    }

    // T: TODO Temporary function to export in JSON the object.
    static async export()
    {
        const json = JSON.stringify(this.CURRENT_PROJ);

        // T: DEBUG
        console.log(json);

        let zip = new JSZip();

        zip.file("project.json", json);

        zip.folder("assets");

        const blob = await zip.generateAsync({type:"blob"})
        return blob;
    }

    // T: TODO This is temporary, we will decide in the future how to export
    // the project so that can be runned.
    static export_html(minimized)
    {
        const files = [];

        const controllers = this.CURRENT_PROJ.controllers;
        let css_text = "";

        for(const [controller_name, controller] of Object.entries(controllers))
        {
            let html_text = "";

            if (controller.settings.device_orientation)
            {
                html_text += `<div class="type-device-rotation hidden"></div>`;
            }

            if (controller.settings.device_motion)
            {
                html_text += `<div class="type-device-acceleration hidden"></div>`;
            }

            if (controller.settings.orientation === "landscape")
            {
                html_text += `<div class="type-orientation hidden" data-orientation="landscape"></div>`;
            }
            else
            {
                html_text += `<div class="type-orientation hidden" data-orientation="portrait"></div>`;
            }

            // T: DEBUG
            console.log(`controller_name=${controller_name}`);
            console.log(controller);

            let html_file = html_text;
            let css_file = css_text;

            for(const [group_name, group] of Object.entries(controller.groups))
            {
                // T: DEBUG
                console.log(`group_name=${group_name}`);
                console.log(group);

                for(const [element_name, element] of Object.entries(group.elems))
                {
                    // T: DEBUG
                    console.log(`element_name=${element_name}`);
                    console.log(element);

                    let html_element;
                    let css_element;

                    let aspect_ratio = "1/1";
                    if (Object.hasOwn(element.properties, "aspect-ratio"))
                    {
                        // T: DEBUG
                        console.log("different aspect-ratio");

                        aspect_ratio = element.properties["aspect-ratio"];
                    }

                    if (minimized)
                    {
                        html_element = WebControllerElements.export_html(element, element_name);

                        css_element = `#${element_name}{left:${element.fields.x.value}%;top:${element.fields.y.value}%;height:${element.fields.size.value}cqmin;aspect-ratio:${aspect_ratio};}`;
                    }
                    else
                    {
                        html_element = WebControllerElements.export_html(element, element_name);

                        css_element = `\n#${element_name}\n{\n\tleft:${element.fields.x.value}%;\n\ttop:${element.fields.y.value}%;\n\theight:${element.fields.size.value}cqmin;\naspect-ratio:${aspect_ratio};\n}\n`;
                    }

                    html_file += html_element;
                    css_file += css_element;
                }
            }

            files.push([controller_name, html_file, css_file]);
        }

        return files;
    }

    // T: This is used to export a single controller like html so it's possible to make a granular update
    static export_html_controller(controller_name)
    {
        let html_text = "";
        let css_text = "";

        const controller = this.CURRENT_PROJ.controllers[controller_name];
        let minimized = false;

        // T: DEBUG
        console.log(controller);

        for(const [group_name, group] of Object.entries(controller.groups))
        {
            // T: DEBUG
            console.log(`group_name=${group_name}`);
            console.log(group);

            for(const [element_name, element] of Object.entries(group.elems))
            {
                // T: DEBUG
                console.log(`element_name=${element_name}`);
                console.log(element);

                let html_element;
                let css_element;

                let aspect_ratio = "1/1";
                if (Object.hasOwn(element.properties, "aspect-ratio"))
                {
                    // T: DEBUG
                    console.log("different aspect-ratio");

                    aspect_ratio = element.properties["aspect-ratio"];
                }

                if (minimized)
                {
                    html_element = WebControllerElements.export_html(element, element_name);

                    css_element = `#${element_name}{left:${element.fields.x.value}%;top:${element.fields.y.value}%;height:${element.fields.size.value}cqmin;\naspect-ratio:${aspect_ratio};\n}\n`;
                }
                else
                {
                    html_element = WebControllerElements.export_html(element, element_name);

                    css_element = `\n#${element_name}\n{\n\tleft:${element.fields.x.value}%;\n\ttop:${element.fields.y.value}%;\n\theight:${element.fields.size.value}cqmin;\naspect-ratio:${aspect_ratio};\n}\n`;
                }

                // T: DEBUG
                console.log(html_element);

                html_text += html_element;
                css_text += css_element;
            }
        }

        return [html_text, css_text];
    }
}

// T: DEBUG Only for debugging
window.PROJECT = PROJECT;
// T: This is the part of the code that interact with the project (END)





// T: This is the part that is dedicated to "Simple UI Editor Elements" (START)
const TYPE_SIMPLE_UI_EDITOR_ELEMENT =
Object.freeze({
    SIMPLE_TEXT:                CONST.simple_textbox_id,
    SIMPLE_CHECKBOX:            CONST.simple_checkbox_id,
    SIMPLE_SLIDER:              CONST.simple_slider_id,
    SIMPLE_EXPANDABLE_LIST:     CONST.simple_expandable_list_id,
});

class SimpleUIEditorElements
{
    static new_option_radio_button(option_name, option_value)
    {
        const simple_textbox = document.getElementById(TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT);
        const option = simple_textbox.cloneNode(true);

        // T: TODO This id doesn't make sense at all.
        option.dataset.id = UI.next_option_id;
        // T: TODO Also using this variable is't a very good thing
        UI.next_option_id++;

        option.children[0].textContent = option_name;
        option.children[1].value = option_value;

        return option;
    }

    static create(type, element_name, info)
    {
        const html_el = document.getElementById(type).cloneNode(true);

        // T: Remove the previous id
        html_el.removeAttribute("id");

        // T: Add in the generated html of the field the information that will
        // be necessary to update the information in the JSON.
        html_el.dataset.type         = type;

        if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT)
        {
            // T: Here we assume that:
            // - children[0] = span with the element_name in it.
            // - children[1] = text with value properties that bring the value to retrieve.
            const span = html_el.children[0];
            const text_field = html_el.children[1];

            if (Object.hasOwn(info, "text_displayed"))
            {
                span.textContent = info.text_displayed;
            }
            else
            {
                span.textContent = element_name;
            }

            text_field.value = info.value;
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX)
        {
            // T: Here we assume that:
            // - children[0] = input with name equal to element_name and contain the value in checked
            // - children[1] = label with textContent equal to element_name
            const input = html_el.children[0];
            const label = html_el.children[1];

            input.name = element_name;
            input.checked = info.value;
            label.for = element_name;

            if (Object.hasOwn(info, "text_displayed"))
            {
                label.textContent = info.text_displayed;
            }
            else
            {
                label.textContent = element_name;
            }
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER)
        {
            // T: Here we assume that:
            // - children[0] = label with name equal to the element_name.
            // - children[1] = input that represent the slider.
            // - children[2] = the div that contains the slider that represent min and max values.
            // - children[3] = the span that represent the current value of the slider.
            const label_name    = html_el.children[0];
            const input         = html_el.children[1];
            const labels        = html_el.children[2];
            const span_value    = html_el.children[3];

            input.value = info.value;
            input.min = info.min;
            input.max = info.max;
            if (Object.hasOwn(info, "text_displayed"))
            {
                label_name.textContent = info.text_displayed;
            }
            else
            {
                label_name.textContent = element_name;
            }
            labels.children[0].textContent = info.min;
            labels.children[1].textContent = info.max;
            span_value.textContent = info.value;

            input.addEventListener("input", (event) =>
            {
                span_value.textContent = input.value;
            });
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST)
        {
            for (const value of info.value)
            {
                const option = SimpleUIEditorElements.new_option_radio_button(`option_${UI.next_option_id}:`, value);

                html_el.appendChild(option);
            }
        }
        else
        {
            // T: DEBUG
            console.log(`Not handled type of simple UI editor element: ${type}`);
        }

        return html_el;
    }

    // T: Simply retrieve the information that are kept in a Simple UI Editor Element
    static get_info(html_el)
    {
        const type = html_el.dataset.type;

        // T: This is a super-generic object, but we are a little bit obbligated to do that...
        const info = {};

        if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT)
        {
            info.value = html_el.children[1].value;
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX)
        {
            info.checked = html_el.children[0].checked;
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER)
        {
            info.value = html_el.children[1].value;
        }
        else if (type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST)
        {
            // T: OPT This can be optimized at various levels. For example it's at
            // least possible to retrieve directly from the html the fields. We
            // can also update in a more smart way the expandable list without
            // recreating it from zero.

            info.value = [];

            const options_text_field = html_el.querySelectorAll("." + CONST.simple_textbox_class);

            for(const option_text_field of options_text_field)
            {
                const option = option_text_field.children[1].value;
                info.value.push(option);
            }
        }
        else
        {
            // T: DEBUG
            console.log("Not defined a way to retrieve info from this Simple UI Editor Element");
            console.log(html_el);
        }

        return info;
    }
}
// T: This is the part that is dedicated to "Simple UI Editor Elements" (END)



// T: This is the part that is dedicated to "Web Controller Elements" (START)

// T: TODO At some point probably I want to support the possibility to
// customize existing Web Controller Elements and also to add new ones from
//  outside, like a sort of plugin.
// To support customization I can operate directly on css and html. I need
// at least to divide from functional types to style type.
// To support new one, I will probably need the possibility to extend the
// list of possible types (functional and not functional) to make possible
// that I think I will need a list where I can add a new couple key(type_name)
// and the type value is probably autocomputed. At that point this can be
// converted to an enum(enum in javascript style, freezed object assigned to
// a const reference).

// T: TODO Here we will include the code that is used to create the Web
// Controller Element in terms of the JSON structure, so basically,
// how the object is defined, the html Web Controller Element that is
// included directly in the html of the final virtual controllers.

// T: TODO Currently I don't know if is it better to pose this like static
// class, where I use the type to distinguish different Web Controller
// Element and the code necessary for that, or interpret them like different
// instances so they can be used also as "views".
// Probably it's better to distinguish this concepts.

const TYPE_WEB_CONTROLLER_ELEMENT =
Object.freeze({
    BUTTON:         "button",
    SLIDER:         "slider",
    CHECKBOX:       "checkbox",
    RADIO_BUTTON:   "radio_button",
    ANALOG_STICK:   "analog_stick",
    DPAD:           "dpad",
});

// T: Currently, this is all contained in this class, I think that once
// I've exctracted the code from the rest of the codebase it's easy to
// make this more extensible.
class WebControllerElements
{
    static new_button()
    {
        const new_button =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.BUTTON,

            fields:
            {
                id:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT, value: "new_button_id" },
                "text displayed":   { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT, value: "new_button" },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Button",
                "aspect-ratio":     "2.5/1",
            },
        };

        return new_button;
    }

    static new_slider()
    {
        const new_slider =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.SLIDER,

            fields:
            {
                id:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "new_slider_id" },
                "text displayed":   { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "new_slider" },
                "min value":        { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "0" },
                "max value":        { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "100" },
                "default value":    { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "0" },
                sync:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX,   value: false },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Slider",
                "aspect-ratio":     "3/1",
            },
        };

        return new_slider;
    }

    static new_checkbox()
    {
        const new_checkbox =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.CHECKBOX,

            fields:
            {
                id:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "new_checkbox_id" },
                "text displayed":   { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "new_checkbox" },
                "default value":    { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX,   value: true },
                sync:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX,   value: false },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Checkbox",
                "aspect-ratio":     "2/1",
            },
        };

        return new_checkbox;
    }

    static new_analog_stick()
    {
        const new_analog_stick =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.ANALOG_STICK,

            fields:
            {
                id:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "new_analog_stick_id" },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Analog stick",
                "aspect-ratio":     "1/1",
            },
        };

        return new_analog_stick;
    }

    static new_dpad()
    {
        const new_dpad =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.DPAD,

            fields:
            {
                up:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "up_id", text_displayed: "▲" },
                right:              { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "right_id", text_displayed: "▶" },
                down:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "down_id", text_displayed: "▼" },
                left:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT,       value: "left_id", text_displayed: "◀" },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Dpad",
                "aspect-ratio":     "1/1",
            },
        };

        return new_dpad;
    }

    static new_radio_buttons()
    {
        const new_radio_buttons =
        {
            type: TYPE_WEB_CONTROLLER_ELEMENT.RADIO_BUTTON,

            fields:
            {
                id:                 { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT, value: "new_radio_button_id" },
                name:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT, value: "new_radio_button" },
                options:            { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST, value: [ "option_0", "option_1" ] },

                x:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                y:                  { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "0", min: "0", max: "100" },
                size:               { type: TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER, value: "20", min: "0", max: "100" },
            },

            properties:
            {
                "title element":    "Radio buttons",
                "aspect-ratio":     "1.3/1",
            },
        };

        return new_radio_buttons;
    }

    // T: This create a Web Controller Element, intended like the JSON mappable object
    // that is stored directly in the project.
    static create(type_el)
    {
        let element = null;

        if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.BUTTON)
        {
            element = WebControllerElements.new_button();
        }
        else if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.SLIDER)
        {
            element = WebControllerElements.new_slider();
        }
        else if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.CHECKBOX)
        {
            element = WebControllerElements.new_checkbox();
        }
        else if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.RADIO_BUTTON)
        {
            element = WebControllerElements.new_radio_buttons();
        }
        else if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.ANALOG_STICK)
        {
            element = WebControllerElements.new_analog_stick();
        }
        else if (type_el == TYPE_WEB_CONTROLLER_ELEMENT.DPAD)
        {
            element = WebControllerElements.new_dpad();
        }
        else
        {
            // T: DEBUG
            console.log("Not handled type_el", type_el);
        }

        return element;
    }

    // T: This generate the hmtl and css for a specific Web Controller Element
    // T: TODO Move here the production of the necessary css for each element.
    static export_html(element, element_name)
    {
        const f = element.fields;

        let html_element = "";
        html_element += `\n<div class=\"control-element\" id=\"${element_name}\">\n`;

        if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.BUTTON)
        {
            const id = f.id.value;
            const text = f["text displayed"].value;
            html_element +=
                `<button id="${id}" class="type-btn style-btn">
                    <span class="btn-label">${text}</span>
                </button>`;
        }
        else if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.SLIDER)
        {
            const id = f.id.value;
            const label = f["text displayed"].value;
            const min = f["min value"].value;
            const max = f["max value"].value;
            const val = f["default value"].value;
            const forward = f.sync.value === true || f.sync.value === "true";

            html_element +=
                `<div class="control-slider-box">
                    <label for="${id}">${label} <span id="${id}_sliderDisplay" class="type-slider-label">${val}</span></label>
                    <div class="slider-wrapper">
                        <input type="range" id="${id}" class="type-slider" min="${min}" max="${max}" value="${val}" data-forward="${forward}">
                    </div>
                </div>`;
        }
        else if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.CHECKBOX)
        {
            const id = f.id.value;
            const label = f["text displayed"].value;
            // T: TODO Why this double check on string and also boolean?
            const checked = (f["default value"].value === true || f["default value"].value === "true") ? "checked" : "";
            // T: TODO Why this double check on string and also boolean?
            const forward = f.sync.value === true || f.sync.value === "true";

            html_element +=
                `<label class="checkbox-switch">
                    <span class="checkbox-label">${label}</span>
                    <span class="checkbox-slider-wrapper">
                        <input class="type-checkbox" type="checkbox" id="${id}" ${checked} data-forward="${forward}">
                        <span class="checkbox-slider"></span>
                    </span>
                </label>`;
        }
        else if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.RADIO_BUTTON)
        {
            const groupId = f.id.value;
            const groupName = f.name.value;
            const options = f.options.value;

            let optionsHtml = "";
            options.forEach((optText, index) => {
                const checked = index === 0 ? "checked" : "";
                optionsHtml += `
                    <label class="radio-option">
                        <input id="${groupId}_${index}" class="type-radio-button" type="radio" name="${groupName}" value="${optText}" ${checked}>
                        <span class="radio-mark"></span>
                        <span class="radio-label">${optText}</span>
                    </label>
                `;
            });

            html_element += `<div id="${groupId}" class="type-radio-group radio-group" data-forward="true">${optionsHtml}</div>`;
        }
        else if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.DPAD)
        {
            html_element +=
                `<div class="dpad">
                    <button id="${f.up.value}" class="dpad-btn up" aria-label="Up">${f.up.text_displayed}</button>
                    <button id="${f.left.value}" class="dpad-btn left" aria-label="Left">${f.left.text_displayed}</button>
                    <div class="dpad-center"></div>
                    <button id="${f.right.value}" class="dpad-btn right" aria-label="Right">${f.right.text_displayed}</button>
                    <button id="${f.down.value}" class="dpad-btn down" aria-label="Down">${f.down.text_displayed}</button>
                </div>`;
        }
        else if (element.type === TYPE_WEB_CONTROLLER_ELEMENT.ANALOG_STICK)
        {
            const id = f.id.value;
            html_element +=
                `<div id="${id}" class="type-analog-stick analog-stick-base">
                    <div id="${id}_knob" class="analog-stick-knob"></div>
                </div>`;
        }

        html_element += `\n</div>\n`;

        return html_element;
    }

    // T: This will update the Web Controller Element information retrieving
    // them directly from the html code.
    static update(element, html_element)
    {
        for(const html_field of html_element.children)
        {
            const field_name = html_field.dataset.field_name;

            // T: Skip if the element isn't a field.
            if (! Object.hasOwn(html_field.dataset, "type"))
            {
                // T: DEBUG
                console.log("Skipped:");
                console.log(html_field);

                continue;
            }

            // T: Retrieve info from html, relying on the right class to do it.
            const info = SimpleUIEditorElements.get_info(html_field);

            // T: TOOD It's clear that we can simplify a lot the code, changing the name of the info property
            // from "checked" to value, at the same time, I think that probably in the future one of them
            // can become more complicate.
            if (html_field.dataset.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT)
            {
                element.fields[field_name].value = info.value;
            }
            else if (html_field.dataset.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX)
            {
                element.fields[field_name].value = info.checked;
            }
            else if (html_field.dataset.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER)
            {
                element.fields[field_name].value = info.value;
            }
            else if (html_field.dataset.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST)
            {
                element.fields[field_name].value = info.value;
            }
            else
            {
                // T: DEBUG
                console.log("It's not possible to handle this field:");
                console.log(html_field);
            }
        }
    }
}

// T: This is the part that is dedicated to "Web Controller Elements" (END)





// T: Events generation and events listening part (START)

// T: TODO A big issue is caused by situations like the one for
// CreateControllerWebElementEvent. In the case in which this event
// is generated, this will cause that all the EditorPage will be
// notified... I don't think that this is a correct thing.

// T: TODO Probably it's very easy to obtain something that is better.
// For example we can make easy to add a new kind of event,
// creating a function that give the possibility to add a
// new kind of events...
const EDITOR_EVENT_TYPES =
Object.freeze({
    CREATED_PROJECT_ELEMENT_EVENT:              0,
    DELETED_PROJECT_ELEMENT_EVENT:              1,

    CREATED_CONTROLLER_EVENT:                   2,
    DELETED_CONTROLLER_EVENT:                   3,
    CREATED_CONTROLLER_WEB_ELEMENT_EVENT:       4,
});

class EditorEvent
{
    type;
    generator_id = -1;
}

class CreateControllerEvent extends EditorEvent
{
    controller_id;
}

class CreateControllerWebElementEvent extends EditorEvent
{
    controller_id;
    group_id;
    type_el;

    // T: TODO This is temporary, it's kept here only to make possible
    // that the EditorPage create the new element in the EditorPage.
    section;

    new_el_id;
}

class EditorBus
{
    static listeners;
    static generic_listeners;
    static next_event_generator_id;

    static setup_editor_bus()
    {
        // T: TODO Probably it's not necessary a map, it's only necessary something 
        // like a an array, because all the ids are consecutive...
        this.generic_listeners = new Map();

        this.next_event_generator_id = 0;
        this.listeners = new Map();

        for (const editor_event_type of Object.values(EDITOR_EVENT_TYPES))
        {
            this.generic_listeners.set(editor_event_type, []);
        }

        // T: DEBUG (START)
        for (const [type, listeners_list] of this.generic_listeners)
        {
            // T: DEBUG
            console.log(type);
            console.log(listeners_list);
        }
        // T: DEBUG (END)
    }

    static new_generator()
    {
        const next_event_generator_id = this.next_event_generator_id;
        this.next_event_generator_id += 1;
        return next_event_generator_id;
    }

    static fire(event)
    {
        const listeners_list = this.generic_listeners.get(event.type);

        // T: DEBUG
        console.log(listeners_list);

        for (const listener of listeners_list)
        {
            // T: Here we are calling the listeners
            listener(event);
        }

        // T: In the case an generator id is specified, the event
        // will be fired on that specific topic.
        if (event.generator_id != -1)
        {
            const listeners_map = this.listeners.get(event.generator_id);
            const listeners_list_2 = listeners_map.get(event.type);

            for (const listener of listeners_list_2)
            {
                // T: DEBUG
                console.log(listener);

                listener(event);
            }
        }
    }

    static sub_generic(type, listener)
    {
        const listeners_list = this.generic_listeners.get(type);

        // T: DEBUG
        console.log(type);
        console.log(listeners_list);

        listeners_list.push(listener);
    }

    static sub(generator_id, type, listener)
    {
        let specific_listeners = this.listeners.get(generator_id);

        if (specific_listeners == null)
        {
            specific_listeners = new Map();
            this.listeners.set(generator_id, specific_listeners);
        }

        let listeners = specific_listeners.get(type);

        if (listeners == null)
        {
            listeners = [];
            specific_listeners.set(type, listeners);
        }

        listeners.push(listener);
    }

    // T: TODO Check if this method is correct to remove a listener from the list of listeners...
//     static delete(type, listener)
//     {
//         const listeners_list = this.listeners.get(type);
// 
//         // T: DEBUG
//         console.log(listeners_list);
// 
//         const index = listeners_list.indexof(listener);
//         if (index > -1)
//         {
//             listeners_list.splice(index, 1);
//         }
//     }

}

// T: Events generation and events listening part (END)





// T: Commands (START)
class Command
{
    execute()
    {
        // T: DEBUG
        console.log("Not impleented a real execute method for this command");
    }
}

class CreateController extends Command
{
    execute()
    {
        const event = new CreateControllerEvent();
        event.type = EDITOR_EVENT_TYPES.CREATED_CONTROLLER_EVENT;
        event.controller_id = PROJECT.new_controller();

        EditorBus.fire(event);
    }
}

class CreateControllerWebElement extends Command
{
    controller_id;
    group_id;
    type_el;

    // T: TODO This is temporary, it's kept here only to make possible
    // that the EditorPage create the new element in the EditorPage.
    section;

    generator_id;

    execute()
    {
        const event = new CreateControllerWebElementEvent();

        event.type = EDITOR_EVENT_TYPES.CREATED_CONTROLLER_WEB_ELEMENT_EVENT;
        event.generator_id = this.generator_id;

        event.controller_id = this.controller_id;
        event.group_id      = this.group_id;
        event.type_el       = this.type_el;

        // T: TODO Temporary.
        event.section       = this.section;

        event.new_el_id = PROJECT.new_element(this.controller_id, this.group_id, this.type_el);

        EditorBus.fire(event);
    }
}

const SIZE_COMMANDS_STACK = 200;

// T: This is useful to mantain the stack(list) of commands...
class CommandExecutor
{
    // T: The stack that is used to keep the last executed commands.
    last_commands;

    execute(command)
    {
        if (this.last_commands.length >= SIZE_COMMANDS_STACK)
        {
            // T: Remove the first element <=> the oldest command,
            // if the buffer of commands is full.
            this.last_commands.shift();
        }

        this.last_commands.push(command);

        command.execute();
    }

    // T: TODO It's necessary to find an easy way to implement it.
    undo()
    {
        
    }
}

const command_executor = new CommandExecutor();
command_executor.last_commands = [];
// T: Commands (END)





class EditorPage
{
    event_generator;

    on_create_controller_web_element = (event) =>
    {
        // T: DEBUG
        console.log("EditorPage...");

        const new_html_el = create_element(event.controller_id, event.group_id, event.new_el_id, event.type_el, event.section);

        const current_section_content = event.section.querySelector("." + CONST.section_content_class);

        current_section_content.appendChild(new_html_el);
    }
}

// T: TODO Temporary...
const editor_page_views = new Map();

class PhoneSimulator
{
    event_generator;

    on_create_controller_web_element = (event) =>
    {
        // T: DEBUG
        console.log("PhoneSimulator...");

        update_simulator_phone(event.controller_id);
    }
}





// T: Tabs menu part (START)
class TabHeaderBar
{
    on_create_controller_event = (event) => 
    {
        // T: TODO In create_tab2 we make multiple things, for example
        // we create the tab, but also we create the editor page 
        // and the phone simulator for that controller. So, basically,
        // the idea
        create_tab2(event.controller_id);
    }
}

function new_controller(event)
{
    const create_controller_element_command = new CreateController();
    command_executor.execute(create_controller_element_command);
}

function create_tab(tab_el, page_id)
{
    tab_el.dataset.page_id = page_id;
    tab_el.id = CONST.tab_id + page_id;

    tab_el.addEventListener("pointerdown", on_click_tab);
    tab_el.children[1].addEventListener("click", on_close_tab);

    tab_el.addEventListener("dragstart", on_drag_tab);
    tab_el.addEventListener("dragend", on_drag_end_tab);
}

function on_click_tab(event)
{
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

// T: TODO OPT Investigate why when I change the new selected tab, it needs some time
// to update in the UI it.
function on_close_tab(event)
{
    const closed_tab = event.target.closest("." + CONST.tab_controller);
    closed_tab.classList.add("hidden");

    // T: TODO This is good, because in the case we are closing the selected tab we
    // are simply selecting the first tab, that is the "begin" tab for now, and
    // it's always available. In the future, is better to select the first
    // tab that isn't hidden.
    if (closed_tab == UI.selected_tab)
    {
        const tab_header_div = document.getElementById(CONST.tab_header_id);
        UI.selected_tab = tab_header_div.children[0];
        UI.selected_tab.classList.add("selected");

        UI.current_page = document.getElementById(UI.selected_tab.dataset.page_id);
        UI.current_page.classList.add("selected");
    }

    const page = document.getElementById(closed_tab.dataset.page_id);
    // T: This is enough to hide the page associated to the tab, we want only
    // to hide it and not to delete it.
    page.classList.remove("selected");
}

function on_drag_tab(event)
{
    INPUT_STATE.grabbed_type = DRAG_TYPE.TAB;

    const grabbed_tab = event.target.closest("." + CONST.tab_controller);
    const rect = grabbed_tab.getBoundingClientRect();

    INPUT_STATE.grab_tab_offset = new Vector2(event.clientX - rect.left, event.clientY - rect.top);

    INPUT_STATE.grabbed_tab = grabbed_tab;
}

function on_drag_end_tab(event)
{
    // T: DEBUG
    // console.log(event);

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
    // console.log(event);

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
}
// T: Tabs menu part (END)



// T: Section menu part (START)
function on_section_header(event)
{
    // T: DEBUG
    console.log(event);

    const section = event.target.closest("." + CONST.section_class);
    const section_header = section.children[0];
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

    PROJECT.remove_group(UI.current_page.id, section.id);

    section.remove();

    update_simulator_phone(UI.current_page.id);
}

function on_drag_section(event)
{
    INPUT_STATE.grabbed_type = DRAG_TYPE.SECTION_CONTENT;

    const grabbed_section = event.target.closest("." + CONST.section_class);

    INPUT_STATE.grabbed_section = grabbed_section;
}

function on_drag_over_section(event)
{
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
    for (const editor_section of controller_content.children)
    {
        editor_section.classList.remove("top_highligth");
    }
    // T: Clear the border highligthing (END)

    const section = event.currentTarget;

    section.classList.add("top_highligth");
}

function on_drag_drop_section(event)
{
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

    const section_overed = event.currentTarget;

    if (section_overed != INPUT_STATE.grabbed_section)
    {
        // T: DEBUG
        console.log("Section dropped!");

        controller_content.insertBefore(INPUT_STATE.grabbed_section, section_overed);

        PROJECT.move_group(UI.current_page.id, INPUT_STATE.grabbed_section.id, section_overed.id);
    }
}

function on_drag_leave_section(event)
{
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

    if (event.currentTarget.contains(event.relatedTarget))
    {
        return;
    }

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);

    // T: Clear the border highligthing (START)
    for (let editor_section of controller_content.children)
    {
        editor_section.classList.remove("top_highligth");
    }
    // T: Clear the border highligthing (END)
}
// T: Section menu part (END)



// T: Container element menu part (START)
function on_drag_container_element(event)
{
    INPUT_STATE.grabbed_type = DRAG_TYPE.CONTAINER_ELEMENT;

    const grabbed_container = event.target.closest("." + CONST.scrollable_container_element_class);

    INPUT_STATE.grabbed_container_element = grabbed_container;

    const section = event.target.closest("." + CONST.section_class);

    INPUT_STATE.grabbed_section = section;

    // T: Stop the propagation of the event
    event.stopPropagation();
}

function on_drag_over_container_element(event)
{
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
    const section = event.currentTarget.closest("." + CONST.section_class);
    // T: TODO Better way to find the section_content?
    const section_content = section.children[1];

    section_content.insertBefore(INPUT_STATE.grabbed_container_element, container_element_dropped);

    const el_id_to_move = INPUT_STATE.grabbed_container_element.id;
    const el_id_where_to_move = container_element_dropped.id;
    const group_id_to = section.id;
    const group_id_from = INPUT_STATE.grabbed_section.id;

    if (INPUT_STATE.grabbed_section == section)
    {
        PROJECT.move_el_same_section(UI.current_page.id, el_id_to_move, el_id_where_to_move, group_id_from);
    }
    else
    {
        PROJECT.move_el(UI.current_page.id, el_id_to_move, el_id_where_to_move, group_id_from, group_id_to);
    }

    // T: Stop the propagation of the event
    event.stopPropagation();
}

function on_drag_leave_container_element(event)
{
    if (INPUT_STATE.grabbed_type != DRAG_TYPE.CONTAINER_ELEMENT)
    {
        // T: DEBUG
        console.log(`Filtered drag type: ${INPUT_STATE.grabbed_type}`);

        return;
    }

    if (event.currentTarget.contains(event.relatedTarget))
    {
        return;
    }

    if (INPUT_STATE.last_overed_container_element != null)
    {
        INPUT_STATE.last_overed_container_element.classList.remove("top_highligth");
        INPUT_STATE.last_overed_container_element = null;
    }

    // T: Stop the propagation of the event
    event.stopPropagation();
}
// T: Container element menu part (START)



// T: Project menu part (START)
function setup_project_menu()
{
    const open_project_menu_btn = document.getElementById(CONST.open_project_menu_btn_id);
    open_project_menu_btn.addEventListener("click", open_project_menu);
    const close_project_menu_btn = document.getElementById(CONST.close_project_menu_btn_id);
    close_project_menu_btn.addEventListener("click", close_project_menu);

    const overlay = document.getElementById(CONST.overlay_project_menu_id);

    // T: This is necessary to close the overlay if we click outside the space of the overlay,
    // even if doesn't seems that this is it.
    overlay.addEventListener("click", (event) =>
    {
        if (event.target === overlay)
        {
            close_project_menu();
        }
    })
}

function open_project_menu()
{
    render_project_menu();
    const overlay_project_menu = document.getElementById(CONST.overlay_project_menu_id);
    overlay_project_menu.classList.add("open");
}

function close_project_menu()
{
    const overlay_project_menu = document.getElementById(CONST.overlay_project_menu_id);
    overlay_project_menu.classList.remove("open");
}

// T: TODO Currently this is one of the perfect examples of why we need something like
// a model-view-controller architecture to come up to this excessive complexity.
// Here we are in the situation where we need to remember to change selection of tabs,
// for this it's really probable that we need to re-architect at least this part.
function on_click_project_menu_entry(entry, controller_id)
{
    // T: DEBUG
    console.log("on_click_project_menu_entry");

    // T: TODO Duplicate code from on_click_tab (START)
    UI.selected_tab.classList.remove("selected");

    const tab_to_select = document.getElementById(CONST.tab_id + controller_id);
    tab_to_select.classList.add("selected");
    tab_to_select.classList.remove("hidden");
    UI.selected_tab = tab_to_select;

    UI.current_page.classList.remove("selected");
    const page_to_select = document.getElementById(controller_id);
    UI.current_page = page_to_select;
    UI.current_page.classList.add("selected");
    // T: TODO Duplicate code from on_click_tab (END)

    close_project_menu();
}

// T: This is the function that is used to delete a controller from a project.
// T: TODO Probably it's better to add a sort of "Are you sure to delete this element from the project piece of shit?"
function on_close_project_menu_entry(new_entry, controller_id)
{
    PROJECT.remove_controller(controller_id);

    new_entry.remove();

    const tab_to_remove = document.getElementById(CONST.tab_id + controller_id);

    // T: TODO This is good, because in the case we are closing the selected tab we
    // are simply selecting the first tab, that is the "begin" tab for now, and
    // it's always available. In the future, is better to select the first
    // tab that isn't hidden.
    if (tab_to_remove == UI.selected_tab)
    {
        const tab_header_div = document.getElementById(CONST.tab_header_id);
        UI.selected_tab = tab_header_div.children[0];
        UI.selected_tab.classList.add("selected");

        UI.current_page = document.getElementById(UI.selected_tab.dataset.page_id);
        UI.current_page.classList.add("selected");
    }

    tab_to_remove.remove();

    const page_to_remove = document.getElementById(controller_id);
    page_to_remove.remove();
}

// T: Fullfill the elements that are necessary to show in this menu
// T: OPT Probably it's not really necessary to re-create everything from zero each time. We can
// probably cache the menu in a more appropriate way.
function render_project_menu()
{
    const list = document.getElementById(CONST.project_menu_controllers_list_id);
    list.innerHTML = "";

    const controllers_list = Object.entries(PROJECT.CURRENT_PROJ.controllers);
    const hidden_entry = document.getElementById(CONST.project_menu_controller_entry_hidden_id);

    for (const [controller_id, controller] of controllers_list)
    {
        const new_entry = hidden_entry.cloneNode(true);
        new_entry.classList.remove("hidden");

        const project_name_span = new_entry.children[0].children[0];
        project_name_span.textContent = controller.display_name;
        const project_id_span = new_entry.children[0].children[1];
        project_id_span.textContent = controller_id;

        const project_menu_actions = new_entry.children[1];
        const trash_bin_action = project_menu_actions.children[0];

        // T: Add listeners to this elements (START)
        new_entry.addEventListener("click", (event) =>
        {
            on_click_project_menu_entry(new_entry, controller_id);
        });

        trash_bin_action.addEventListener("click", (event) =>
        {
            on_close_project_menu_entry(new_entry, controller_id);
            event.stopPropagation();
        });
        // T: Add listeners to this elements (END)

        list.appendChild(new_entry);
    }
}
// T: Project menu part (END)





// T: TODO Rename this function
function create_tab2(controller_id)
{
    const controller = PROJECT.CURRENT_PROJ.controllers[controller_id];

    const tab_header_div = document.getElementById(CONST.tab_header_id);
    const new_tab = tab_header_div.children[0].cloneNode(true);
    new_tab.classList.remove("selected");

    new_tab.children[0].textContent = controller.display_name;
    new_tab.title = controller.display_name;

    const new_button = tab_header_div.children[tab_header_div.children.length - 2];
    tab_header_div.insertBefore(new_tab, new_button);

    create_tab(new_tab, controller_id);
    create_editor_page(controller_id);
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

// T: TODO Probably it's not a really good practice to append the last choosen aspect-ratio class
// directly to the HTML element selector class.
function aspect_ratio_option_selection(event)
{
    const selector = event.target;
    const selected_option = selector.options[selector.selectedIndex];

    const current_aspect_ratio_opt = selector.dataset.aspect_ratio;
    const value_option = selected_option.value;

    const editor_simulator_phone_frame_container = document.getElementById(CONST.editor_simulator_phone_frame_container_id + UI.current_page.id);

    // T: Remove the precedence aspect-ratio class
    editor_simulator_phone_frame_container.classList.remove(current_aspect_ratio_opt);

    // T: Update the last aspect-ratio you've chosen
    selector.dataset.aspect_ratio = value_option;

    // T: Update the class for aspect-ratio
    editor_simulator_phone_frame_container.classList.add(value_option);
}

// T: TODO Probably it's necessary to re-architect how the entire settings and not settings part of the controller
// is handled because otherwise each time we need to add something will be a fucking nightmare...
function setup_editor_page_section_controller_settings(editor_page)
{
    const textbox_display_name = document.getElementById(CONST.textbox_display_name_id + editor_page.id);
    const textbox = textbox_display_name.children[1];
    textbox.addEventListener("input", (event) =>
    {
        PROJECT.update_settings(editor_page.id);

        const display_name = PROJECT.CURRENT_PROJ.controllers[editor_page.id].display_name;

        // T: It's necessary to update the tab name and also the title (START)
        const tab_of_controller = document.getElementById(CONST.tab_id + editor_page.id);
        tab_of_controller.title = display_name;
        const span_title = tab_of_controller.children[0];
        span_title.textContent = display_name;
        // T: It's necessary to update the tab name and also the title (END)
    });

    const checkbox_device_orientation = document.getElementById(CONST.checkbox_device_orientation_id + editor_page.id);
    checkbox_device_orientation.addEventListener("change", (event) =>
    {
        PROJECT.update_settings(editor_page.id);
    });

    const checkbox_device_motion = document.getElementById(CONST.checkbox_device_motion_id + editor_page.id);
    checkbox_device_motion.addEventListener("change", (event) =>
    {
        PROJECT.update_settings(editor_page.id);
    });

    const button_toggle_orientation = document.getElementById(CONST.button_toggle_orientation_id + editor_page.id);
    button_toggle_orientation.addEventListener("click", (event) =>
    {
        const orientation_label = button_toggle_orientation.children[1];

        if (button_toggle_orientation.dataset.orientation === "landscape")
        {
            button_toggle_orientation.dataset.orientation = "portrait";
            orientation_label.textContent = "Portrait";

            button_toggle_orientation.classList.remove("is-landscape");
        }
        else
        {
            button_toggle_orientation.dataset.orientation = "landscape";
            orientation_label.textContent = "Landscape";

            button_toggle_orientation.classList.add("is-landscape");
        }

        PROJECT.update_settings(editor_page.id);

        update_simulator_orientation(editor_page.id);
    });
}

function setup_editor_page(editor_page)
{
    const sections = editor_page.querySelectorAll(".editor-page-section");

    for (const section of sections)
    {
        const editor_section_header = section.children[0];
        editor_section_header.addEventListener("click", on_section_header);
    }

    // T: Setup for editor page section settings ids (START)
    if (sections.length > 0)
    {
        // T: NOTE I will assume that the first section is the settings section.
        const settings_section = sections[0];
        const settings_section_content = settings_section.children[1];

        const textbox_display_name = settings_section_content.children[0];
        textbox_display_name.id = CONST.textbox_display_name_id + editor_page.id;
        const textbox = textbox_display_name.children[1];
        textbox.value = editor_page.id;

        const checkbox_device_orientation = settings_section_content.children[1];
        checkbox_device_orientation.id = CONST.checkbox_device_orientation_id + editor_page.id;

        const checkbox_device_motion = settings_section_content.children[2];
        checkbox_device_motion.id = CONST.checkbox_device_motion_id + editor_page.id;

        const button_toggle_orientation = settings_section_content.children[3];
        button_toggle_orientation.id = CONST.button_toggle_orientation_id + editor_page.id;

        // T: Setup the editor part for the controller settings
        setup_editor_page_section_controller_settings(editor_page);
    }
    // T: Setup for editor page section settings ids (END)

    const editor_page_buttons = editor_page.querySelector(".editor-page-buttons");

    if (editor_page_buttons != null)
    {
        setup_base_buttons(editor_page_buttons.children);
    }

    const editor_simulator_phone_frame_container = editor_page.querySelector("." + CONST.editor_simulator_phone_frame_container_class);
    const phone_frame = editor_page.querySelector("." + CONST.editor_simulator_phone_frame_class);
    // T: TODO This check will probably be eliminated in the future, it is here only because I will
    // have some pages in some tabs that aren't real editors pages.
    if (editor_page.id != "page_hidden" && phone_frame != null)
    {
        phone_frame.id = CONST.editor_simulator_phone_frame_id + editor_page.id;
        editor_simulator_phone_frame_container.id = CONST.editor_simulator_phone_frame_container_id + editor_page.id;

        const phone_frame_doc = phone_frame.contentDocument;

        // T: DEBUG
        console.log(phone_frame_doc);

        setup_simulator_phone(editor_page.id);

        update_simulator_orientation(editor_page.id);

        // T: Attach the event listener for selection of aspect-ratio (START)
        const aspect_ratio_selector = editor_page.querySelector("." + CONST.aspect_ratio_selector_class);

        aspect_ratio_selector.addEventListener("input", aspect_ratio_option_selection);
        // T: Attach the event listener for selection of aspect-ratio (END)
    }





    // T: Events part (START)
    const editor_page_view = new EditorPage();
    editor_page_view.event_generator = EditorBus.new_generator();

    // T: TODO Temporary...
    editor_page_views.set(editor_page.id, editor_page_view);

    const phone_simulator = new PhoneSimulator();
    EditorBus.sub(editor_page_view.event_generator, EDITOR_EVENT_TYPES.CREATED_CONTROLLER_WEB_ELEMENT_EVENT, phone_simulator.on_create_controller_web_element);
    EditorBus.sub(editor_page_view.event_generator, EDITOR_EVENT_TYPES.CREATED_CONTROLLER_WEB_ELEMENT_EVENT, editor_page_view.on_create_controller_web_element);
    // T: Events part (END)
}

function create_editor_page(page_id)
{
    const editor_pages_div = document.getElementById(CONST.pages_div_id);
    const editor_page_hidden = document.getElementById(CONST.hidden_editor_page_id);

    const new_editor_page = editor_page_hidden.cloneNode(true);
    new_editor_page.id = page_id;

    editor_pages_div.appendChild(new_editor_page);

    setup_editor_page(new_editor_page);
}

// T: TODO Add a boolean that control if a close button will be added to the section or not.
function create_section(setup_buttons, new_section_id)
{
    const editor_page_section = document.getElementById(CONST.section_hidden_id);
    const section_to_copy = editor_page_section;
    const new_section = section_to_copy.cloneNode(false);

    new_section.id = new_section_id;

    const new_section_header = section_to_copy.children[0].cloneNode(true);
    new_section.appendChild(new_section_header);
    new_section_header.addEventListener("click", on_section_header);

    const close_button = new_section_header.querySelector("." + CONST.section_header_cross_class);
    close_button.addEventListener("click", on_cross_section_header);

    let new_section_content = section_to_copy.children[1].cloneNode(false);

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

function new_section(setup_buttons)
{
    const new_section_id = PROJECT.new_group(UI.current_page.id);
    const new_section = create_section(setup_buttons, new_section_id);
    return new_section;
}

// T: TODO This is a temporary function that will be deleted in the future...
function next_section()
{
    UI.next_section += 1;
    return "section_" + UI.next_section;
}



function create_element(controller_id, group_id, el_id, type_element, section)
{
    const html_element = document.getElementById("generic_element_hidden").cloneNode(true);

    html_element.id = el_id;

    // T: Append title and cross to the generic element (START)
    const title_generic_element = document.getElementById(CONST.generic_element_title_id).cloneNode(true);
    const title_text_generic_element = title_generic_element.children[0];
    const cross_generic_element = title_generic_element.children[1];
    html_element.appendChild(title_generic_element);

    // T: This function is called each time you click the cross.
    function on_cross_generic_element(event)
    {
        PROJECT.remove_el(controller_id, group_id, el_id);

        html_element.remove();

        update_simulator_phone(controller_id);
    }

    cross_generic_element.addEventListener("click", on_cross_generic_element);
    // T: Append title and cross to the generic element (END)

    const controller = PROJECT.CURRENT_PROJ.controllers[controller_id];
    const group = controller.groups[group_id];
    const element = group.elems[el_id];

    for (const [field_name, field] of Object.entries(element.fields))
    {
        const html_field = SimpleUIEditorElements.create(field.type, field_name, field);

        // T: Add in the generated html of the field the information that will
        // be necessary to update the information in the JSON.
        html_field.dataset.field_name   = field_name;

        if (field.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT)
        {
            // T: Here we assume that:
            // - children[0] = span with the field_name in it.
            // - children[1] = text with value properties that bring the value to retrieve.

            const text_field = html_field.children[1];

            text_field.addEventListener("input", (event) => {
                PROJECT.update(controller_id, group_id, el_id);

                update_simulator_phone(controller_id);
            });
        }
        else if (field.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX)
        {
            // T: Here we assume that:
            // - children[0] = input with name equal to field_name and contain the value in checked
            // - children[1] = label with textContent equal to field_name

            const input = html_field.children[0];

            input.addEventListener("change", (event) => {
                PROJECT.update(controller_id, group_id, el_id);

                update_simulator_phone(controller_id);
            });
        }
        else if (field.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER)
        {
            // T: Here we assume that:
            // - children[0] = label with name equal to the field_name.
            // - children[1] = input that represent the slider.
            // - children[2] = the div that contains the slider that represent min and max values.
            // - children[3] = the span that represent the current value of the slider.

            const input = html_field.children[1];

            // T: Prevent dragging of section and element (START)
            // T: These listeners are used to block the dragging of element and section
            // where the slider is contained and when the slider is dragged around.
            input.addEventListener("dragstart", (event) =>
            {
                event.preventDefault();
                event.stopPropagation();
            });

            input.addEventListener("pointerdown", (event) =>
            {
                event.stopPropagation();
                html_element.draggable = false;
                section.draggable = false;
            });

            // T: OPT Try to solve the problem that we are adding a new listener
            // each time we are creating a slider.
            window.addEventListener("pointerup", (event) =>
            {
                html_element.draggable = true;
                section.draggable = true;
            });
            // T: Prevent dragging of section and element (END)

            input.addEventListener("input", (event) =>
            {
                PROJECT.update(controller_id, group_id, el_id);

                update_simulator_phone(controller_id);
            });
        }

        // T: TODO It's necessary to add a cross to delete an option...
        else if (field.type == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST)
        {
            // T: Here we assume that:
            // - children[0]                    = button to add more option.
            // - children from [1] to [n - 1]   = these are all options, like html elements.

            function on_change_option_field(event)
            {
                PROJECT.update(controller_id, group_id, el_id);

                update_simulator_phone(controller_id);
            }

            function on_more_option_button(event)
            {
                const buttons_group = event.target.parentElement;

                const new_option = SimpleUIEditorElements.new_option_radio_button(`option_${UI.next_option_id}:`, `option_${UI.next_option_id}`);

                buttons_group.appendChild(new_option);

                const new_option_text_field = new_option.children[1];
                new_option_text_field.addEventListener("input", on_change_option_field);

                PROJECT.update(controller_id, group_id, el_id);

                update_simulator_phone(controller_id);
            }

            let index = 0;
            for (const html_el of html_field.children)
            {
                if (index >= 1)
                {
                    const html_option_text_field = html_el.children[1];

                    html_option_text_field.addEventListener("input", on_change_option_field);
                }

                index += 1;
            }

            const more_option_button = html_field.children[0];
            more_option_button.addEventListener("click", on_more_option_button);
        }
        else
        {
            // T: DEBUG
            console.log(`Not handled type of field: ${field.type}`);
        }

        // T: Add to the container that we are building...
        html_element.appendChild(html_field);
    }

    // T: TODO Add all the other categories that can be moved between sections
    if (type_element == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_TEXT
        || type_element == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_SLIDER
        || type_element == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_CHECKBOX
        || type_element == TYPE_SIMPLE_UI_EDITOR_ELEMENT.SIMPLE_EXPANDABLE_LIST
    )
    {
        html_element.addEventListener("dragstart", on_drag_container_element);
        html_element.addEventListener("dragover", on_drag_over_container_element);
        html_element.addEventListener("drop", on_drag_drop_container_element);
        html_element.addEventListener("dragleave", on_drag_leave_container_element);
    }

    // T: Assign the title to the element (START)
    // T: This is the default value to not get an empty title.
    let title_generic_element_text_content = "Title generic element";
    if (Object.hasOwn(element.properties, "title element"))
    {
        title_generic_element_text_content = element.properties["title element"];
    }
    title_text_generic_element.textContent = title_generic_element_text_content;
    // T: Assign the title to the element (END)

    return html_element;
}

// T: This is the function that is used to generate the UI from the JSON that represent the project.
function generate_ui_from_project()
{
    const project = PROJECT.CURRENT_PROJ;

    for(const [controller_id, controller] of Object.entries(project.controllers))
    {
        // T: DEBUG
        console.log(controller_id);
        console.log(controller);

        create_tab2(controller_id);

        const controller_html = document.getElementById(controller_id);

        // T: DEBUG
        console.log(controller_html);

        const controller_content = controller_html.querySelector("." + CONST.controller_content_class);

        // T: Setup the UI based on the settings part of this controller (START)
        const settings = controller.settings;

        let checkbox;
        let textbox;

        const textbox_display_name = document.getElementById(CONST.textbox_display_name_id + controller_id);
        textbox = textbox_display_name.children[1];
        textbox.value = controller.display_name;

        const checkbox_device_motion = document.getElementById(CONST.checkbox_device_motion_id + controller_id);
        checkbox = checkbox_device_motion.children[0];
        checkbox.checked = settings.device_motion;

        const checkbox_device_orientation = document.getElementById(CONST.checkbox_device_orientation_id + controller_id);
        checkbox = checkbox_device_orientation.children[0];
        checkbox.checked = settings.device_orientation;

        const button_toggle_orientation = document.getElementById(CONST.button_toggle_orientation_id + controller_id);
        if (settings.orientation === "landscape")
        {
            button_toggle_orientation.dataset.orientation = "landscape";
            button_toggle_orientation.classList.add("is-landscape");
            const button_toggle_orientation_text_span = button_toggle_orientation.children[1];
            button_toggle_orientation_text_span.textContent = "Landscape";
        }
        else
        {
            button_toggle_orientation.dataset.orientation = "portrait";
            button_toggle_orientation.classList.remove("is-landscape");
            const button_toggle_orientation_text_span = button_toggle_orientation.children[1];
            button_toggle_orientation_text_span.textContent = "Portrait";
        }
        // T: Setup the UI based on the settings part of this controller (END)

        for(const group_id of controller.groups_order)
        {
            // T: DEBUG
            console.log(group_id);

            const group = controller.groups[group_id];

            // T: DEBUG
            console.log(group);

            const section = create_section(true, group_id);
            section.children[0].children[1].textContent = group_id;

            const section_content = section.children[1];

            for(const el_id of group.elems_order)
            {
                const el = group.elems[el_id];

                // T: DEBUG
                console.log(el);

                const element = create_element(controller_id, group_id, el_id, el.type, section);
                section_content.appendChild(element);
            }

            controller_content.appendChild(section);
        }
    }
}

// T: TODO More generic code between this method and new_element...
function new_element_new_section(type_el)
{
    const section = new_section(true);

    section.children[0].children[1].textContent = next_section();

    const controller_content = UI.current_page.querySelector("." + CONST.controller_content_class);
    controller_content.appendChild(section);

    new_element_in_section(type_el, section);
}

function new_element_in_section(type_el, section)
{
    // const current_section_content = section.querySelector("." + CONST.section_content_class);

    const create_controller_web_element = new CreateControllerWebElement();
    create_controller_web_element.controller_id = UI.current_page.id;
    create_controller_web_element.group_id      = section.id;
    create_controller_web_element.type_el       = type_el;

    create_controller_web_element.section = section;

    // T: TODO Temporary...
    create_controller_web_element.generator_id = editor_page_views.get(UI.current_page.id).event_generator;

    command_executor.execute(create_controller_web_element);

//     const new_el_id = PROJECT.new_element(UI.current_page.id, section.id, type_el);
// 
//     const new_html_el = create_element(UI.current_page.id, section.id, new_el_id, type_el, section);
// 
//     current_section_content.appendChild(new_html_el);
// 
//     update_simulator_phone(UI.current_page.id);
}

function new_element(type_el, event)
{
    const section = event.currentTarget.closest("." + CONST.section_class);
    new_element_in_section(type_el, section);
}

function new_button(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.BUTTON);
}

function new_slider(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.SLIDER);
}

function new_checkbox(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.CHECKBOX);
}

function new_analog_stick(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.ANALOG_STICK);
}

function new_dpad(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.DPAD);
}

function new_radio_buttons(event)
{
    new_element_new_section(TYPE_WEB_CONTROLLER_ELEMENT.RADIO_BUTTON);
}

function new_button_section(event)
{
    new_element(TYPE_WEB_CONTROLLER_ELEMENT.BUTTON, event);
}

function new_slider_section(event)
{
    new_element(TYPE_WEB_CONTROLLER_ELEMENT.SLIDER, event);
}

function new_checkbox_section(event)
{
    new_element(TYPE_WEB_CONTROLLER_ELEMENT.CHECKBOX, event);
}

function new_radio_buttons_section(event)
{
    new_element(TYPE_WEB_CONTROLLER_ELEMENT.RADIO_BUTTON, event);
}



// T: Phone simulator UI part (START)

// T: This function is necessary only because we aren't rebuilding from zero the entire
// Iframe each time we update it, so we expect that something is already settled down.
function setup_simulator_phone(controller_id)
{
    const iframe = document.getElementById(CONST.editor_simulator_phone_frame_id + controller_id);

    let html = `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
        <title>BombSimulatorPhone</title>
        <link rel="stylesheet" href="controller_base.css">
        <style id="dynamic-styles"></style>
        <script src="eruda.js"></script>
    </head>
    <body>
        <div class="${CONST.phone_frame_controller_viewport_class}"></div>
    </body>
    </html>`;

    iframe.srcdoc = html;

    iframe.addEventListener("load", () => {
        update_simulator_phone(controller_id);
    });
}

// T: OPT This function is probably already faster then render_simulator_phone. In this case,
// we aren't updating the srcdoc, we are only updating the content of the html page.
// This is probably much faster becasue simply we aren't re-creating from zero the
// the Iframe that is probably the part that cost more.
// Also, this is more granular because we are updating only a single controller at time,
// and not all the controllers.
function update_simulator_phone(controller_id)
{
    const files = PROJECT.export_html_controller(controller_id);
    const html_file = files[0];
    const css_file = files[1];

    // T: DEBUG
    // console.log(html_file);
    // console.log(css_file);

    const iframe = document.getElementById(CONST.editor_simulator_phone_frame_id + controller_id);
    const iframe_doc = iframe.contentDocument;
    const viewport = iframe_doc.querySelector("." + CONST.phone_frame_controller_viewport_class);

    // T: DEBUG
    // console.log(viewport);

    viewport.innerHTML = html_file;

    const style_tag = iframe_doc.getElementById(CONST.phone_frame_controller_dynamic_styles_id);
    style_tag.textContent = "";
    style_tag.textContent +=
    `.control-element {
        background-color: rgba(165, 42, 42, 0.3);
    }\n`;
    style_tag.textContent += css_file;

    // T: DEBUG
    // console.log(style_tag);
}

function update_simulator_orientation(controller_id)
{
    // T: Retrieve the orientation of the controller
    const orientation = PROJECT.CURRENT_PROJ.controllers[controller_id].settings.orientation;

    const frame_container = document.getElementById(CONST.editor_simulator_phone_frame_container_id + controller_id);
    const frame_borders = frame_container.parentElement;

    if (orientation === "landscape")
    {
        frame_container.classList.remove(CONST.phone_frame_controller_orientation);
        frame_borders.classList.remove(CONST.phone_frame_controller_orientation);
    }
    else
    {
        frame_container.classList.add(CONST.phone_frame_controller_orientation);
        frame_borders.classList.add(CONST.phone_frame_controller_orientation);
    }
}

// T: Phone simulator UI part (END)





async function import_project(zip_file)
{
    try
    {
        await PROJECT.import(zip_file);

        // T: Reset the editor (START)
        const tab_header_div = document.getElementById(CONST.tab_header_id);
        const tabs_to_remove = [];

        for(const tab of tab_header_div.children)
        {
            // T: TODO Find a better way to select only the element that represent tab of the controllers.
            if (tab.id != CONST.new_tab_id && tab.id != CONST.open_project_menu_btn_id && tab.dataset.page_id != "page_0")
            {
                tabs_to_remove.push(tab);
            }
        }

        for (const tab_to_remove of tabs_to_remove)
        {
            const page_to_remove = document.getElementById(tab_to_remove.dataset.page_id);

            page_to_remove.remove();

            tab_to_remove.remove();
        }
        // T: Reset the editor (END)

        generate_ui_from_project();
    }
    catch(error)
    {
        // T: Error
        console.error("Error reading or parsing JSON file:", error);
    }
    finally
    {

    }
}

async function import_project_button_func(event)
{
    // T: DEBUG
    console.log("import_project");

    const zip_file = event.target.files[0];

    import_project(zip_file);
}

// T: TODO Add the possibility to save also the multimedia content here
async function save_project(event)
{
    // T: DEBUG
    console.log("save_project");

    const blob = await PROJECT.export();

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "project.bomb";

    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function export_html(event)
{
    // T: DEBUG
    console.log("export_html");

    const exported_project = PROJECT.export_html(false);

    for(const exported_controller of exported_project)
    {
        const controller_id = exported_controller[0];
        const html_text = exported_controller[1];
        const css_text = exported_controller[2];



        const blob = new Blob([html_text], { type: "text/html;charset=utf-8" });

        const url = URL.createObjectURL(blob);

        let a = document.createElement("a");
        a.href = url;
        a.download = `${controller_id}.html`;

        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);
        URL.revokeObjectURL(url);



        const blob2 = new Blob([css_text], { type: "text/css;charset=utf-8" });

        const url2 = URL.createObjectURL(blob2);

        a = document.createElement("a");
        a.href = url2;
        a.download = `${controller_id}.css`;

        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

function setup_ui()
{
    // T: Write the code to implement the view (START)
    const tab_header_bar = new TabHeaderBar();
    EditorBus.sub_generic(EDITOR_EVENT_TYPES.CREATED_CONTROLLER_EVENT, tab_header_bar.on_create_controller_event);
    // T: Write the code to implement the view (END)

    const tab_header_div = document.getElementById(CONST.tab_header_id);

    UI.selected_tab = tab_header_div.children[0];
    UI.current_page = document.getElementById(UI.selected_tab.dataset.page_id);

    tab_header_div.addEventListener("dragover", on_drag_over_tab);

    for (let tab_el of tab_header_div.children)
    {
        if (tab_el.id == CONST.new_tab_id)
        {
            tab_el.addEventListener("pointerdown", new_controller);
        }
        else if (tab_el.id == CONST.open_project_menu_btn_id)
        {
            // T: DEBUG
            console.log("We aren't doing nothing for the button menu");
        }
        else
        {
            create_tab(tab_el, tab_el.dataset.page_id);
        }
    }

    const editor_pages_div = document.getElementById(CONST.pages_div_id);

    for (let editor_page of editor_pages_div.children)
    {
        if (editor_page.id != 0)
        {
            setup_editor_page(editor_page);
        }
    }





    const save_project_button = document.getElementById(CONST.save_project_button_id);
    save_project_button.addEventListener("click", save_project);

    const import_project_button = document.getElementById(CONST.import_project_button_id);
    const import_project_input = document.getElementById(CONST.import_project_input_id);
    import_project_button.addEventListener("click", () => {
        import_project_input.click();
    });
    import_project_input.addEventListener("change", import_project_button_func);

    const export_html_button = document.getElementById(CONST.export_html_button_id);
    export_html_button.addEventListener("click", export_html);



    setup_project_menu();



    // T: if there is an old project stored, load it.
    if (storage.loaded_project != null)
    {
        import_project(storage.loaded_project);
    }
}





// T: These are all the necessary methods for handling the local storage part through IndexDB (START)
function start_archive_storage()
{
    return new Promise((resolve, reject) =>
    {
        const db_open_req = window.indexedDB.open(CONST.indexedDB_name);

        db_open_req.onerror = (event) => reject(event.target.result);
        db_open_req.onsuccess = (event) => resolve(event.target.result);

        db_open_req.onupgradeneeded = (event) =>
        {
            // T: DEBUG
            console.log("on upgrade executed");

            const db = event.target.result;

            db.createObjectStore("autosave");
        }
    });
}

// T: TODO Give the possibility to save multiple projects in this storage space
async function open_archive_storage()
{
    const db = await start_archive_storage();

    // T: DEBUG
    console.log(db);

    storage.local_storage_connection = db;

    storage.loaded_project = await read_project();
}

function read_project()
{
    // T: DEBUG
    console.log("Read the project");

    const db = storage.local_storage_connection;

    return new Promise((resolve, reject) =>
    {
        const tx = db.transaction("autosave", "readonly");
        const store = tx.objectStore("autosave");
        const request = store.get("autosave_zip");

        request.onsuccess = () =>
        {
            resolve(request.result ?? null);
        };

        request.onerror = () =>
        {
            reject(request.error);
        };
    });
}

function store_project(zip_file)
{
    storage.is_saving = true;

    // T: DEBUG
    console.log("Store the project");

    const db = storage.local_storage_connection;

    return new Promise((resolve, reject) =>
    {
        const tx = db.transaction("autosave", "readwrite");
        const store = tx.objectStore("autosave");

        store.put(zip_file, "autosave_zip");

        tx.oncomplete = () =>
        {
            storage.is_saving = false;
            PROJECT.CURRENT_PROJ.is_dirty = false;
            resolve();
        };

        tx.onerror = () =>
        {
            reject(tx.error);
        }

        tx.onabort = () =>
        {
            reject(tx.error);
        }
    });
}

// T: TODO This can be probably coalasced with open_archive_storage
function setup_storage_save()
{
    // T: from time to time the project is saved
    setInterval(async () => {
        const blob = await PROJECT.export();
        await store_project(blob);
    }, 30000);

    // T: When the tab is closed the project is saved
    window.addEventListener("beforeunload",async (event) => {
        if (storage.is_saving || PROJECT.CURRENT_PROJ.is_dirty)
        {
            event.preventDefault();
            event.returnValue = "";

            const blob = await PROJECT.export();
            await store_project(blob);
        }
    });
}

// T: Code to clean up database and make possible to make some tests (START)
function clear_db()
{
    // T: It's necessary to close the connection because otherwise we will
    // not be able to delete the database.
    storage.local_storage_connection.close();

    const req = indexedDB.deleteDatabase(CONST.indexedDB_name);
    req.onsuccess = () => console.log("Database deleted");
    req.onerror = () => console.error("Delete failed", req.error);
    req.onblocked = () => console.warn("Blocked: reload the page to finish deletion");
}

window.clear_db = clear_db;
// T: Code to clean up database and make possible to make some tests (END)

// T: These are all the necessary methods for handling the local storage part through IndexDB (END)





async function on_dom_content_loaded()
{
    // T: Retrieve the indexedDB instance if there is any
    await open_archive_storage();
    // T: Setup the routines to save projects
    setup_storage_save();

    EditorBus.setup_editor_bus();
    
    setup_ui();

    // T: DEBUG
    console.log("On dom content loaded");
}

document.addEventListener("DOMContentLoaded", on_dom_content_loaded);
