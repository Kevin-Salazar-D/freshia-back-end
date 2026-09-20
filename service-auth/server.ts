import App from "./src/app.js";

const PORT_AUTH  = Number(process.env.PORT_AUTH || 4001);
const REDIS_HOST = process.env.REDIS_HOST  || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);

//CREO LA INSTACIA PARA INICIAR EL SERVICIO
const appAuth = new App(PORT_AUTH, REDIS_HOST, REDIS_PORT);
appAuth.start();