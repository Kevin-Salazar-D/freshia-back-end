import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import type { Express } from "express";
import Logger from "./logs.ts";

// Agregamos las configuraciones
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API de Freshia",
      version: "1.0.0",
      description: "API para el manejo de las demás apis",
    },
    servers: [
      {
        url: "http://localhost:4000", 
        description: "Servidor en localhost",
      },
    ],
  },
  apis: ['./server.ts'],
};

// Ya que tenemos la estructura la agregamos a la UI
const swaggerDocs = swaggerJSDoc(swaggerOptions);


const setupSwagger = (app: Express) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));
    
    Logger.info(`Documentación disponible en http://localhost:4000/api-docs`); 
}

export default setupSwagger;