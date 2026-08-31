import "dotenv/config";
import express from 'express';
import morgan from 'morgan';
import cors from "cors";
import Logger from './config/logs.ts';
import setupSwagger from './config/swaggerConfig.ts';
import authProxy from "./src/proxies/auth.proxy.ts";
import inventoryProxy from "./src/proxies/inventory.proxy.ts";

// Configuración inicial
const app = express();
const PORT = process.env.PORT_API_GATEWAY || 4000;

app.use(morgan("dev"));  
app.use(cors());   

// RUTAS / PROXIES DE MICROSERVICIOS
app.use(['/freshia/auth', '/freshia/users'], authProxy);
app.use(['/freshia/inventory'], inventoryProxy);

// Documentación Swagger
setupSwagger(app);

// Iniciar servidor
app.listen(PORT, () => {
  Logger.info(`🚀 API Gateway de Freshia arrancando en http://localhost:${PORT}`); 
});