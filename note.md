This needs to be enabled on chrome to support accelerometer and gyroscope: chrome://flags/#unsafely-treat-insecure-origin-as-secure.

You don't really need to use this to support accelerometer and gyroscope. You need to use https with a valid certificate, that is impossible to produce in a local enviroment. You will need a domain or to use CloudFlare.