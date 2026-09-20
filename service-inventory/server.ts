import App from "./src/app.js";

const PORT = Number(process.env.PORT || 4002);
const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);

const application = new App(PORT, REDIS_HOST, REDIS_PORT);
application.start();