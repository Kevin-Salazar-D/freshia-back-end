import "dotenv/config";
import App from "./src/app.js";
import Logger from "./config/logs.js";

const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);

const serviceNotification = new App(REDIS_HOST, REDIS_PORT);

// Arrancamos el servicio
serviceNotification.start().catch((error) => {
  console.error("Error fatal al arrancar service-notifications:", error);
  Logger.fatal({ err: error }, "Fallo crítico al iniciar service-notifications");
  process.exit(1);
});