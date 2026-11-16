# BOMB CONTROLLER

**"This controller is a bomb!"**

This project is a Unity package that can be used to have a ready-made WebApp that give the possibility to use smartphones like controllers.

The documentation of this UnityPackage is contained here: [doc.md](./doc/doc.md)

## Development Configuration

```bash
git clone git@github.com:Tonaion02/BombController.git

cd BombController

# Retrieve all the dependencies that are necessary to make working NATS
dotnet publish Dependencies.csproj -c Release -o Assets/Plugins/NATS

cd ..

# Generate certificate that are necessary to bypass https and wss
# NOTE Substitute "your_ip_address" with your ip address
mkdir certs
mkcert -install
mkcert -cert-file ./certs/cert.pem -key-file ./certs/key.pem your_ip_address localhost 127.0.0.1
# Locate the rootCA.pem, provide it to every other client
mkcert -CAROOT

# Copy certificates also for WebSocket server
cp -r ./certs ./BombController/Assets/StreamingAssets

# Copy .pem to distribute to clients
$caroot_cert_path = (Get-Content cert_location.txt -Raw).Trim()
$caroot_cert_path_file = Join-Path -Path $caroot_cert_path -ChildPath "rootCA.pem"
Copy-Item -Path $caroot_cert_path_file -Destination "./webapp/src" -Force

cd webapp
# Start the webserver

npm install
npm start_secure
```

Open the Unity project BombController and start the game. All the other things of setup are done by Unity.

## Export the project like Unity Package

It's possible to export the package like a unity package going directly in the section "Tools" of Unity and selecting "Export NATS Package".

The exported package can directly imported in any Unity Project.

*Temporary: you will need to create two empty objects and put on them the script for ProcessWebSocker and WebSocketHandler*.