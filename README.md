# BOMB CONTROLLER

**"This controller is a bomb!"**

This project is a Unity package that can be used to have a ready-made WebApp that give the possibility to use smartphones like controllers.

## Development Configuration

```bash
git clone git@github.com:Tonaion02/BombController.git

cd BombController

# Retrieve all the dependencies that are necessary to make working NATS
dotnet publish Dependencies.csproj -c Release -o Assets/Plugins/NATS

cd ..

# Start the webserver
cd webapp
npm install
npm start
```

Open the Unity project BombController and start the game. The rest of the infrastructure is automatically started by scripts in Unity.