// T: Super experimental part to re-architect the entire editor (START)
// T: With the editor that become a piece of software that grow rapidly, it's necessary to re-architect it
// to make easy to develop new features for it. Here there is a little bit of code that is unused now but
// that it's useful for the future re-engineering of the editor.

// T: This is the class project that we already have... probably we will remove some code from it, and
// we will move some logic outside of it.
class PROJECT
{

}





// T: First of all, we need to make a thing of all the elements that represent editable field and that compose
// web controller's elements and also that compose the entirety of the UI.
// T: I really prefer that the logic that represent the generation of this elements, the placing of information in it,
// the exctration of information from them, is placed in a specific part of the file, like an independent module.

// T: In create_element function, we create a web controller elements list of fields, and here there is the code to
// create each field and also placing information in it. Also, there is the code that is used to link the modification
// of whatever of this elements to the rest of the editor, firing a project update on the specific element(with auto
// retrieving of informations of the element) and also updating the entire editor interface. So for sure, the event
// needs to be listened from the phone_simulator...

// T: In the project, specifically in the update_project function there is the code that is used to exctract information
// for each field and so to update the information of the web controller element.




// T: This represent an operation that is performed on project(or some other state?)
class Command
{
    execute()
    {
        // T: DEBUG
        console.log("Not implemented a real execute for this command");
    }
}

// T: This is a comphrensive list of all the commands that are necessary to support all the operations on PROJECT.
// So even PROJECT is a sort of entity that listen for something? Or simply the command has an execute in it that
// does the operation that is necessary, and project is only a struct?

// T: Currently a serious problem is how modification are retrieved. Basically, for the update operation, PROJECT
// retrieve directly from the html the informations that are modified. We know that this isn't really correct.
// We need more to generate a command, and then with the information of this command we can modify the project
// and generate an event that can be fired and given to all the different pieces of the editor.

// T: Probably the best that we can make is to create the custom html elements where each one represent a specific
// type of elements for the web controller. So, basically you can easily write the code that retrieve the necessary
// information from the html element, then create the command embed the information and only then the informations
// are applied.

// T: Importing and exporting in my mind isn't really a big deal, these methods do natural things.

class CreateProjectElement extends Command
{
    controller_id;
    group_id;
    type_el;
}

class CreateProjectGroup extends Command
{
    controller_id;
}

// T: This command it's used to signal that a specific element of a specific group of a specific
// controller is updated. For update it's meant that one of the fields of the element is modified
// not that is for example deleted.
class UpdateProjectElement extends Command
{
    controller_id;
    group_id;
    el_id;
}

class RemoveProjectElement extends Command
{
    controller_id;
    group_id;
    el_id;
}

class RemoveProjectGroup extends Command
{
    controller_id;
    group_id;
}

class RemoveProjectController extends Command
{
    controller_id;
}

class UpdateProjectControllerSettings extends Command
{
    controller_id;
}

// T: For sure we are missing the commands that are necessary to rebuild the entirety

// T: One really complicate aspect, is once we have all this command, how we can support the undo. I think that it's obvious,
// with a command patter, to support this kind of pattern. At the same time, it's not pretty obvious how to do it.
// T: I think that it's something that needs to be thinked commmand for command...

// T: After a command is generated, what we do? We apply it? For applying it we call a specific object? What is necessary
// to do in this sense?
const SIZE_COMMANDS_STACK = 200;
// T: This is useful at least to mantain the stack(list) of commands...
class CommandExecutor
{
    // T: The stack that is used to keep the last executed commands.
    last_commands;

    execute(command)
    {
        if (this.last_commands.length >= SIZE_COMMANDS_STACK)
        {
            // T: Remove the first element <=> the oldest command
            this.last_commands.shift();
        }

        this.last_commands.push(command);

        // T: Probably the command will have an execute command.
        command.execute();
    }

    // T: This method needs to retrieve the last command on
    // the stack and then probably execute it(or execute the reverse method of it?)
    undo()
    {

    }
}




const EDITOR_EVENT_TYPES = 
Object.freeze({
    CREATED_PROJECT_ELEMENT_EVENT: 0,
    REMOVED_PROJECT_ELEMENT_EVENT: 1,
});

// T: In this case, based on the type of the event we will have different listeners
// for that event, so it's better to use a type field to distinguish the different
// type of events.
class EditorEvent
{
    type;
}

class EditorBus
{
    // T: This is an hashmap from the type of the event to the list of views
    // that listen for a specific event.
    listeners;

    constuctor()
    {
        for (const editor_event_type of Object.values(EDITOR_EVENT_TYPES))
        {
            this.listeners[editor_event_type] = [];
        }

        for (const [type, listeners_list] of Object.entries(listeners))
        {
            // T: DEBUG
            console.log(listener_list);
        }
    }

    // T: This will be probably called in the commands, so when a command is executed,
    // an event with necessary information is generated.
    fire(event)
    {
        const listeners_list = listeners[event.type];

        // T: DEBUG
        console.log(listeners_list);

        for (const listener of listeners_list)
        {
            // T: Here we are passing the event to
            // the views.
            listener.notify(event);
        }
    }

    // T: This is the function that is used to subscribe a new listener to a specific
    // topic, or event of some types.
    on(type, listener)
    {

    }
}

// T: A complex aspect, is once we have generated these events that represent what we have modified and what operations
// we've made, how we structure other views? What is a view?
// A view is the single UI field, like the slider of the position, or is something more "big", like the entirety of fields
// of a specific web controller element? Probably we can take a free approach? Where from times to times we can define
// the "grain" of what is a view?
// T: One proposal can be, views are:
// - web controller element "list of fields", basically they are considered a view because it's easy to have the code
// to extract informations, update them, rebuild them...
// - phone simulator, this is always rebuilt from zero, so the level of interaction with it for now it's only to call the
// operation to re-render it. Obviously, this will change, because we will have the possibility to move the elements
// directly with the mouse.
// - The tab of the header, because for example, when I remove a controller from a project, from the project_menu(that is
//  another view), we need to remove the tab. So or the tab is a view, or the tab header become a view.

// T: How we can structure a view? It's simply a piece of data(object) that receive an events and then operates on the UI?
// T: I think that can be a good way to think to it.

class View
{
    // T: The notify is called each time a new event of the type
    // where we are listening on is generated. We can use this
    // method to implement the entire reaction to that event.
    notify(event)
    {
        // T: DEBUG
        console.log(`Received event: ${event}`);
    }
}




// T: In this super re-engineering of the entire editor, I want to include also the necessity to create plugins.
// T: The most trivial, is the idea that we can at least create new web controller elements, where the aspect
// change even if it has the behaviour of other elements.
// T: I think that supporting this can become something really really trivial. We for sure need to move
// from the classical controller_base css file where all the necessary css is contained and also to move
// the html from the export of element in the Project class, to something that it's more extensible.
// T: I think that at least this part it's really easy.


// T: Super experimental part to re-architect the entire editor (END)