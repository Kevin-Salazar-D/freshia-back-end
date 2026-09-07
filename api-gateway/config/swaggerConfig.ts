import swaggerUi from "swagger-ui-express";
import type { Express } from "express";
import Logger from "./logs.js";
import path from "path";
import YAML from "yamljs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// cargamos cada módulo por separado desde la carpeta swagger
const authYaml = YAML.load(path.resolve(__dirname, '../swagger/auth-users.swagger.yaml')) || {};
const catalogYaml = YAML.load(path.resolve(__dirname, '../swagger/inventory-catalog.swagger.yaml')) || {};
const despensaYaml = YAML.load(path.resolve(__dirname, '../swagger/product-user.swagger.yaml')) || {};

// Unimos todo en un solo documento maestro
const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "API de Freshia",
    version: "1.0.0",
    description: "Gestiona usuarios, inventarios y el sistema automatizado de Freshia.",
  },
  components: {
    // Seguridad global
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    // Fusionamos los esquemas (schemas) de todos los archivos
    schemas: {
      ...(authYaml.components?.schemas || {}),
      ...(catalogYaml.components?.schemas || {}),
      ...(despensaYaml.components?.schemas || {})
    }
  },
  paths: {
    ...(authYaml.paths || {}),
    ...(catalogYaml.paths || {}),
    ...(despensaYaml.paths || {})
  }
};

const setupSwagger = (app: Express) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
    Logger.info(`Documentación disponible en http://localhost:4000/api-docs`); 
}

export default setupSwagger;