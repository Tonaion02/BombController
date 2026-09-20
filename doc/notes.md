# NOTES

- [ ] WebSocket Server(NATS):
    - [x] Solve the problem of re-establish WebSocket Server when the scripts are re-compiled.
    - [ ] Check better the code that start the WebSocket Server and the code of WebSocketHandler.
    - [ ] Indigate what is DontDestroyOnLoad... can't understand
    - [ ] Test if the new way of doing it works...
    - [ ] Introduce a better way to build the project, so for example an automatic way to download all the DLLs.
    - [ ] Find a way to print in a sort of dynamic console the state of the
- [ ] Enables controller only once the connection is established...
- [ ] Give error when the connection is failed
- [ ] Handle re-connection

I want that WebServer and WebSocket can be packed in a single UnityPackage with their dependencies.
Also, I want that WebServer and WebSocket are started directly from Unity when the game starts...
After that I generate a QRCode that can be used to connect to the controller.

I think that at this point, in some way, you can easily solve the problem of the standardadized ports... because they are decided during this phase, I think...

The first phase to describe is the connection:
- First, you try the connection from a client. The client is each instance of the webapp that wants to connect a controller. (Basically, who access to the page where you can choose a controller).
- Then, you try a sort of phase of negotiation, you have this device, but it can be isn's supported, also, there can be some problem during connection, or something like that...
- Then, there is an attempt to connect with the UnityPlugin, and at that point, the UnityPlugin generate a random number that identify that session on that instance of UnityPlugin.
- Then, you can choose an username. (I don't know, probably, it's too much, it's something that you can develop from yourself)
- Then, you can choose the controller. (Obviously at this point we know what is the application and what are the controllers that are supported)

With this structure, the controller can't be used if it's not connected, but, I think that will start an offline option of the application.

I think that I want to create something that display the number of users in that moment. (More debug than other)

Probably it's necessary to implement better the Server for the WebSocket. We are missing clarity and also scalability, probably only a thread is used in this version. Also, the implementation is notoriely missing necessary things(originally the possibility to send messages to the client).

# Configuration

First of all, you need to choose the right scene. So, choose between scenes the 'SampleScene'.

Then you can setup some things:

0.0.0.0         ip of WebSocketServer Unity
8080            port of WebSocketServer Unity
(ip of the pc)  ip address of WebServer
8081            port of WebServer
link webapp     http://172.16.15.186:8081/src/index.html

It's necessary that all devices are connected to the same network and that where the server is hosted there is the option Private Network set in Network configuration of Windows 11.

# LINKS AND REFERENCES

| Ref | Link | notes |
|-----|------|-------|
| NATS.Client.Core | https://www.nuget.org/packages/NATS.Client.Core/ | This is necessary to connect Unity to NATS, download the package, rename with extension .zip and then exctract |
| NATS.Client.Abstractions | https://www.nuget.org/packages/NATS.Client.Abstractions | This is necessary because it's used by the precedent package, same way to retrieve it. |
|  | https://www.nuget.org/packages/microsoft.extensions.primitives/ | Another package that is required. |
|  | https://www.nuget.org/packages/System.Threading.Channels/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/Microsoft.Extensions.Logging.Abstractions/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/System.Diagnostics.DiagnosticSource/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/System.Text.Json/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/NATS.NKeys |  |
|  | https://www.nuget.org/packages/System.IO.Pipelines/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/System.Runtime.CompilerServices.Unsafe |  |
|  | https://www.nuget.org/packages/System.Text.Encodings.Web/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/Microsoft.Bcl.AsyncInterfaces/11.0.0-rc.1.26425.128 |  |
|  | https://www.nuget.org/packages/Microsoft.Extensions.DependencyInjection.Abstractions/11.0.0-rc.1.26425.128 |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |