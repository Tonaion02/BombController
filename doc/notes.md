# NOTES

## TO-DO

- [x] Find a basic library for math js(at least vectors...)

- [ ] Understand how is possible to ask for permissions for NATS, Cloudflare and static WebServer on Windows.

- Unity:
    - [x] Support an event that is generated when a new connection si created.
    - [x] Support an event that is generated when a connection is closed
    - [x] Check for uniqueness of ids.
    - [x] Establish ids that has more sense.
    - [ ] Find an easy way to establish what are the available controllers for each game.
    - [x] Start implementing QRCode generation for connection
    - [x] Understand how to handle multiple players.
    - [ ] Understand how to handle sending of messages from Unity(Async, Await, maronn e patr extern).
    - [x] Understand how placement of objects work in unitypackage, because I don't want that you need to place too many objects after the installation of unitypackage.
    - [ ] Probably ProcessWebSocketServer and WebSocketHandler needs to become something that are created directly on the fly, and not obejcts that are instantiated with prefabs.
    - [ ] Give to the end-user an Object that is editable from Unity Editor and that is used to setup everything of ProcessWebSocketServer and WebSocketHandler.
    - [x] Implement in Unity the possibility to send a private message to a client.

- WebSocket Server(NATS):
    - [x] Solve the problem of re-establish WebSocket Server when the scripts are re-compiled.
    - [x] Check better the code that start the WebSocket Server and the code of WebSocketHandler.
    - [x] Investigate what is DontDestroyOnLoad... can't understand
    - [x] Test if the new way of doing it works...
    - [x] Introduce a better way to build the project, so for example an automatic way to download all the DLLs.
    - [x] Find a way to print in a sort of dynamic console the state of the WebSocket Server.
    - [x] Check what is the TLS.
    - [x] Handle connections, especially the ones that are inactive...
    - [ ] Substitute the ConcurrentQueue with a CustomQueue that exploit the pattern Single Producer - Single consumer.
    - [ ] Is it possible to establish a priority for messages?
    - [ ] Is it necessary to establish a limit of messages that are processed in each frame?
    - [x] Pass to UnityEvent, so that function that responds to events can be also established from Unity UI.
    - [ ] Understands how hubs are handled(especially how inactive hubs are handled...).

- WebServer:
    - [ ] Pass to a real WebServer
    - [ ] Try to understand if a WebServer is ok to serve Media-Contents.
    - [ ] There are some errors with Permissions-Policy, probably introduced by nats.js.
    - [x] Distribute through WebServer the certificate

- Webapp:
    - [x] Start implementing the analog stick
    - [x] Fix the analog stick
    - [x] Check Touch Events API and Pointer Events API to handle multiple inputs contemporary
    - [x] **Discarded for now** Implement a mechanism that fix the orientation of the webapp(even if you rotate the phone, web-elements doesn't change orientation)
    - [x] Implement fixed controller orientation(This means that we set the controller orientation directly from the editor and there is only one for each controller).
    - [ ] Pass to a PWA(Progressive WebApp)
    - [ ] For how message dispatching is handled, it's not possible to receive a message that isn't sent on a specific subject beside input.*.
    - [x] Give the possibility to forward messages of some button click... for multiple reasons.
    - [x] Implement the slider
    - [x] Sync the slider about all the connected devices
    - [ ] Setup a VirtualMachine for IoS to make some testing on that browser.
    - [x] Implement UI radio buttons.
    - [x] Implement UI checkbox/toggleswitch.
    - Implement multi-stage controllers:
        - [x] Implement first versions of this mechanism
        - [x] Build dynamically the controller from a .html file.
        - [x] Change controller from an event in Unity.
        - [ ] Probably it's necessary to block everything during the period where the controller is loading the new layout.
    - Implement vibrations:
        - [x] Understand how we can make vibrate a device from browser.
        - [x] Remove all unnecessary vibrations.
        - [ ] Implement a mechanism to generate vibration from local events.
        - [x] Implement a mechanism to generate vibration from Unity.
        - [ ] Investigate what custom api can do better than normal navigator API.
    - Detect for the orientation and movement of the device:
        - [x] Implement a basic client to track compass informations
        - [x] Investigate how angles are handled
        - [x] Study quaternions to understand how to handle data that come from Compass
        - [x] Fix the bug of device orientation on IoS
        - [x] Create a 3D model that mimick the movement of the phone in Unity
        - [x] Implemented a fixed method to extract angle that coherent on each angle.
        - [x] Implemented a method to rotate a single angle at time.
        - [ ] Decide where the logic of extraction of angles needs to be placed, on the client or on the server.
        - [x] Start implementing the system for device motion.
        - [x] Try to implement a virtual pointer(With or without device motion).
        - [x] Map directly the rotation of the device to screen coords.
        - [ ] Consider a tangent relation to map rotation device to screen coords.
        - [x] Implement a scene that make sense with virtual pointers.
        - [ ] Introduce a locking system to really handle multiple players together.
        - [ ] Try to use the device motion to move a virtual pointer on the screen.
        - [ ] Try to implement the final raycast system from the smartphone to the Unity game.
    - Implement sounds:
        - [x] Implement reproduction of specific sounds from the controller.
        - [ ] Undestand betters how sounds are handled on browsers(Audio graphs etc.).
        - [ ] Implement streaming of sounds from Unity to the web controller.
    - Client Connection:
        - [x] Establish an id for each connection, or at least for each device that is connected.
        - [x] Clients needs to connect to all the right topics(for example all the topics of the object that need to keep track of the state).
        - [x] Understand better how wildcards works.
        - [x] Enables controller only once the connection is established...
        - [x] Give error when the connection is failed.
        - [x] Handle re-connection.
        - [x] Handle disconnection.
        - [x] Use ping to monitor the connection status with NATS/Unity.
        - [x] Add re-connection logic.
        - [ ] Add a debug interface to understand absence of connection (something similar to ping interface for games).
    - Framework to create controllers:
        - [x] Start at least to think this part of the client.
        - Implement the simplest version of the editor:
            - [x] Implement multiple tabs.
            - [x] Implement dragging tabs.
            - [x] Implement dragging for sections.
            - [x] Implement dragging for elements in the same section.
            - [x] Implement dragging for elements in different sections.
            - [x] Implement serialization of Editor's state in an object.
            - [x] Implement the export in html and css.
            - [x] Try to import a saved project.
            - [x] Try to put online this editor(github pages), to test it in multiple situations.
        - Implement the version with perfect placement:
            - [x] Investigate on how to realize this version of the editor.
            - [x] Implement an example in a separate .html and .css.
            - [x] Embed a phone simulator in the editor.
            - [ ] Store in the indexDB the last project that you are working on.
            - [x] Make the editor "composable"/"generic" as possible. There are basic elements that are offered by the editor that are used to characterize an element of a controller, so it's not necessary in the majority of cases to generate 
            - [x] Implement the generation of HTML and CSS for classical elements of the Web Controller.
            - [x] Export with perfect placement and classical elements on a real phone.
            - [ ] Work on the code to make really easy to add new elements for Web Controllers.
            - [ ] Work on the code to make really easy to add new elements for the editor.
            - [ ] Obtain resizable sections of the editor, in particular the editor for fields of the controller and the phone simulator.
            - [ ] Investigate what is the easiest way to implement zoom-in and zoom-out for a section of the editor.
            - [ ] Re-organize the architecture of the editor, now needs to be based on the Command pattern.
            So basically every action that is taken in the editor will be considered an action, stored in a stack of limited size.
            - Add to the editor a section where you can manage projects and controllers:
                - [ ] Add a side page of the editor where you can handle this.
                - [ ] Add the possibility to visualize the project(visualize controllers, their elements and etc.).
            - Better phone simulator:
                - [x] Implement in it the possibility to choose between different aspect ratios of devices.
                - [x] Mime real dimension of phones from reality in the simulator.
                - [x] Support different aspect-ratios.
                - [x] Support different orientation of the phone.
                - [x] Make this phone simulator a device simulator with the possibility to show how fits on different devices.
                - [ ] Support editing in the phone simulator.
        - Obtain a better style for the web editor:
            - [ ] Retrieve what is possible from generated example.
            - [ ] Obtain a base good coloring for the editor.
            - [ ] Shape buttons and all the sections in a better way.
            - [ ] Find a good palette of colors.

- Experimenting:
    - WebRTC:
        - [x] Study WebRTC protocol.
        - [x] Implement basic communication between Unity and a WebApp.
        - [x] Test localtunnel.
        - [x] Test FireBase tunneling.
        - [x] Use FireBase tunneling for WebSocketServer traffic.
        - [ ] Implement the possibility to handle N connections from Unity.
        - [ ] Test if FireBase tunneling is too slow.
        - [ ] Clean the solution.
        - [ ] Hide differences between WebRTC and WebSocket to make every single feature work also on this.
        - [ ] Create a scene that is specific for this experiment.
        - [ ] Include the resulting code of this experiment in the Unity project.

- Exporting:
    - [x] Try to export like unitypackage
    - [ ] During exporting, give the possibility to minify javascript and other files that are retrieved from the 

### BUGS - Minor To-Do

- Enlarge analog stick tolleration zone.
- Make the analog stick tolleration zone parametric?
- Check if multiple Dpads buttons can be touched together.
- EDITOR:
    - In the editor there is this bug, pratically, it seems that when I added a controller, it is not included in the exported controllers.

## Reminder of commits

| Commit description | Commit hash |
|-----|------|
| Commit before *pride* web controller element | 6d86dfcc2dde2c0dcabe2dace4e804128001d3e2 |
| Commit before starting the re-engineering of the architecture | 6f18dc22a130868594b04c84682c2a0118fcf543 |  |
|  |  |  |
|  |  |  |

## LINKS AND REFERENCES

| Ref. Dependencies | Link | notes |
|-----|------|-------|
| Library to handle orientation + motion | https://github.com/adtile/Full-Tilt | It's useful because "theoritically" handle problems on different platforms and converting informations in a more useful format |
| Discussion about quaternions | https://stackoverflow.com/questions/69216465/the-simplest-way-to-solve-gimbal-lock-when-using-deviceorientation-events-in-jav | Discuss how with quaternions is possible to solve the problem of data that represent device orientation. |
| Online converter of angles from various representation to quaternions | https://www.andre-gaschler.com/rotationconverter/ |  |
| W3C about deviceorientation | https://www.w3.org/TR/orientation-event/ |  |
|  | https://stackoverflow.com/questions/56769428/device-orientation-using-quaternion |  |
| SWS(Static Web Server) | https://static-web-server.net/v3/download-install | It's a web server based on Rust |
| On position calculated with acceleration | https://gist.github.com/micahstubbs/0d7ac58c57c9cd663de5ae136e8bc405 |  |
| On WebRTC protocol | https://webrtc.org/ |  |
| Library to create analog sticks? | https://yoannmoi.net/nipplejs/ |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

| Ref. Dependencies | Link | notes |
|-----|------|-------|
| NATS.Client.Core | https://www.nuget.org/packages/NATS.Client.Core/ | This is necessary to connect Unity to NATS, download the package, rename with extension .zip and then extract |
| NATS.Client.Abstractions | https://www.nuget.org/packages/NATS.Client.Abstractions | This is necessary because it's used by the precedent package, same way to retrieve it. |
|  | https://www.nuget.org/packages/microsoft.extensions.primitives/ | Another package that is required. |
|  | https://www.nuget.org/packages/System.Threading.Channels/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/Microsoft.Extensions.Logging.Abstractions/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/System.Diagnostics.DiagnosticSource/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/System.Text.Json/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/NATS.NKeys | Another package that is required. |
|  | https://www.nuget.org/packages/System.IO.Pipelines/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/System.Runtime.CompilerServices.Unsafe | Another package that is required. |
|  | https://www.nuget.org/packages/System.Text.Encodings.Web/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/Microsoft.Bcl.AsyncInterfaces/11.0.0-rc.1.26425.128 | Another package that is required. |
|  | https://www.nuget.org/packages/Microsoft.Extensions.DependencyInjection.Abstractions/11.0.0-rc.1.26425.128 | Another package that is required. |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

For styles:

| Ref. Dependencies | Link | notes |
|-----|------|-------|
|  | https://uiverse.io/ |  |
|  | https://codepen.io/ |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## Eventual competitors

| Ref | Link | notes |
|-----|------|-------|
| VirtualGamePad | https://kitswas.github.io/VirtualGamePad/ | It is an application. It's not clear how much is customizable. |
| NodeGamepad | https://github.com/carldanley/node-gamepad | Open-source but it seems that repo is archived. It seems that there is a list of limited controllers. |
| AirConsole |  | Very similar to what we want to develop. It's a Unity SDK + Javascript API that give the possibility to develop something like that. |
| HappyFunTime | https://github.com/greggman/happyfuntimes? | Really similar to AirConsole, currently deprecated for various problem. |
| Open Stage Control | https://framagit.org/jean-emmanuel/open-stage-control | Thereotically it's really good, pratically it seems that is really clunky. |
| RojX | https://rojx.io/blog | This give the possibility to create the controller that you want, with a real good editor. The inputs are then directly mapped to a xbox-controller. From what I've understood this will have a price and it's not open-source. |
| Netflix gamepad? | https://help.netflix.com/en/node/602905750076006 |  |
|  |  |  |
|  |  |  |
|  | https://www.airconsole.com/ |  |
|  | https://jackbox.tv/ |  |
|  |  |  |
|  |  |  |
|  |  |  |

## Retrieving angles from devices

Through **deviceorientation** event in Javascript is possible to retrieve angles of rotation of the device.

We can retrieve 3 angles, *alpha*, *beta* and *gamma*.

## Bubb notes

v += + a*dt // delta time degli ultimi 2 frame
dp += + v*dt

phoneQuat = euler_to_quaternion(device_orientation)
source = camera.pos + dp
Vector3 direction = Vector3.Forward * camera.rotation * recenterQuat * phoneQuat 
Physics.Raycast(source, direction, out hit) // sul coordsarea
virtualPoint = hit

## WebRTC Experiment

This is necessary instruction to run the development version of the experiment for WebRTC

```bash
git clone git@github.com:Tonaion02/BombController.git

cd experiments
cd WebRTCExperiment

cd BombController

# Retrieve all the dependencies that are necessary to make working NATS
dotnet publish Dependencies.csproj -c Release -o Assets/Plugins/NATS

cd ..

cd webapp

# Install necessary packages
npm install

# Start the webserver
npm start

# Start the tunneling for WebServer
npx cloudflared tunnel --url http://localhost:8081

# Start the game on pc and connect to the webapp with another device
```

The experiment born from the fact that isn't possible to use WebSocket and HTTP in a secure context without using their secure version, and so without having a certificates.

Rely on tunneling for all the communication isn't a good practice, because we are probably generating too much delay for each message(Little reminder that the virtual controllers will be used in games, so we want to limitate the latency).

WebRTC seems(at least in part) to bypass these problems. WebRTC give us the possibility to open a peer-to-peer connection to exchange messages, where we can exchange messages without relygin on tunneling or owning a certificate.

Pratically, the idea is that we can first create the connection between the clients relying on another secure channel, and then we can continue to exchange messaging on the created connection.

So the idea is that we can rely on tunneling to provide with HTTPS the webapp, then we can use the tunneling to exchange with WebSocket(Secure version of them, wss) the information to open the connection and then we will have an opened connection that we can use to exchange messages.

For now the experiment seems to be a little success, the tunneling doesn't seems to be too slow. At the same time, we are always relying, even if only in a little part on tunneling. So we are relying on the fact that we have connection to the extern of the network. So this method doesn't necessarily substitute the other methods, they are only two different methods.