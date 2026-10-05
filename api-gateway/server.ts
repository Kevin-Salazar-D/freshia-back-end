import App from "./src/app.js";

const PORT_API_GATEWAY    = Number(process.env.PORT_API_GATEWAY || 4000);

//CREO LA INSTACIA PARA INICIAR EL SERVICIO
const appAuth = new App(PORT_API_GATEWAY);
appAuth.start();