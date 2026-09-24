# NOTES

The first phase to describe is the connection:
- First, you try the connection from a client. The client is each instance of the webapp that wants to connect a controller. (Basically, who access to the page where you can choose a controller).
- Then, you try a sort of phase of negotiation, you have this device, but it can be isn's supported, also, there can be some problem during connection, or something like that...
- Then, there is an attempt to connect with the UnityPlugin, and at that point, the UnityPlugin generate a random number that identify that session on that instance of UnityPlugin.
- Then, you can choose an username. (I don't know, probably, it's too much, it's something that you can develop from yourself)
- Then, you can choose the controller. (Obviously at this point we know what is the application and what are the controllers that are supported)

With this structure, the controller can't be used if it's not connected, but, I think that will start an offline option of the application.

I think that I want to create something that display the number of users in that moment. (More debug than other)

I have various doubt about WebApp client:
- Is it better to generate event thats you can answer in Javascript?
- Is it better to create class that represent the event that are received from messages from other device?

## TO-DO

- [ ] Find a basic library for math(at least vectors...)

- [ ] Understand how to handle multiple players.
- [ ] Understand how to handle sending of messages from Unity(Async, Await, maronn e patr extern).

- [ ] WebSocket Server(NATS):
    - [x] Solve the problem of re-establish WebSocket Server when the scripts are re-compiled.
    - [ ] Check better the code that start the WebSocket Server and the code of WebSocketHandler.
    - [x] Investigate what is DontDestroyOnLoad... can't understand
    - [x] Test if the new way of doing it works...
    - [x] Introduce a better way to build the project, so for example an automatic way to download all the DLLs.
    - [ ] Find a way to print in a sort of dynamic console the state of the WebSocket Server.
    - [x] Check what is the TLS.
    - [ ] Handle connections, especially the ones that are inactive...

- [ ] Understand how to create an ordering in how things happen(for example, if I need a OnEnable before another in Unity)
- [ ] There are some errors with Permissions-Policy, probably introduced by nats.js.

- Webapp:
    - [x] Implement a basic client to track gyroscope informations
    - [x] Investigate how angles are handled
    - [ ] Study quaternions to understand how to handle data that come from Compass
    - [x] Start implementing the analog stick
    - [ ] Fix the analog stick
    - [ ] Fix the bug of device motion on IoS
    - [ ] Check Touch Events API and Pointer Events API to handle multiple inputs contemporary
    - [ ] Pass to a PWA(Progressive WebApp)
    - [ ] For how message dispatching is handled, it's not possible to receive a message that isn't sent on a specific subject beside input.*.
    - [x] Give the possibility to forward messages of some button click... for multiple reasons.
    - [x] Implement the slider
    - [x] Sync the slider about all the connected devices
    - Client Connection:
        - [ ] Establish an id for each connection, or at least for each device that is connected
        - [x] Clients needs to connect to all the right topics(for example all the topics of the object that need to keep track of the state)
        - [x] Understand better how wildcards works.
        - [x] Enables controller only once the connection is established...
        - [x] Give error when the connection is failed
        - [x] Handle re-connection
        - [x] Handle disconnection
        - [ ] After re-connection the same client_id is used? In that case, is it correct?
    - Framework to create controllers:
        - [ ] Start at least to think this part of the client.

## LINKS AND REFERENCES

| Ref. Dependencies | Link | notes |
|-----|------|-------|
| Library to handle orientation + motion | https://github.com/adtile/Full-Tilt | It's useful because "theoritically" handle problems on different platforms and converting informations in a more useful format |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

| Ref. Dependencies | Link | notes |
|-----|------|-------|
| NATS.Client.Core | https://www.nuget.org/packages/NATS.Client.Core/ | This is necessary to connect Unity to NATS, download the package, rename with extension .zip and then exctract |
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

## Eventual competitors

| Ref | Link | notes |
|-----|------|-------|
| VirtualGamePad | https://kitswas.github.io/VirtualGamePad/ | It is an application. It's not clear how much is customizable. |
| NodeGamepad | https://github.com/carldanley/node-gamepad | Open-source but it seems that repo is archived. It seems that there is a list of limited controllers. |
| AirConsole |  | Very similar to what we want to develop. It's a Unity SDK + Javascript API that give the possibility to develop something like that. |
| HappyFunTime | https://github.com/greggman/happyfuntimes? | Really similar to AirConsole, currently deprecated for various problem. |
| Open Stage Control | https://framagit.org/jean-emmanuel/open-stage-control | Thereotically it's really good, pratically it seems that is really clunky. |
|  |  |  |

## Configuration

First of all, you need to choose the right scene. So, choose between scenes the 'SampleScene'.

Then you can setup some things:

0.0.0.0         ip of WebSocketServer Unity
8080            port of WebSocketServer Unity
(ip of the pc)  ip address of WebServer
8081            port of WebServer
link webapp     http://172.16.15.186:8081/src/index.html

It's necessary that all devices are connected to the same network and that where the server is hosted there is the option Private Network set in Network configuration of Windows 11.