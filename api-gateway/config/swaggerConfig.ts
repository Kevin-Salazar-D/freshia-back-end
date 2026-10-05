import swaggerUi from "swagger-ui-express";
import type { Express } from "express";
import Logger from "./logs.js";
import path from "path";
import YAML from "yamljs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargamos cada módulo por separado
const authYaml = YAML.load(path.resolve(__dirname, "../swagger/auth-users.swagger.yaml")) || {};
const catalogYaml = YAML.load(path.resolve(__dirname, "../swagger/inventory-catalog.swagger.yaml")) || {};
const despensaYaml = YAML.load(path.resolve(__dirname, "../swagger/product-user.swagger.yaml")) || {};
const iaYaml = YAML.load(path.resolve(__dirname, "../swagger/ia-service.swagger.yaml")) || {};
const bffScanYaml = YAML.load(path.resolve(__dirname, "../swagger/bff-scan.swagger.yaml")) || {};

// Documento OpenAPI unificado
const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "API de Freshia",
    version: "1.0.0",
    description: "Gestiona usuarios, inventarios, visión por computadora y servicios BFF de Freshia.",
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ...(authYaml.components?.schemas || {}),
      ...(catalogYaml.components?.schemas || {}),
      ...(despensaYaml.components?.schemas || {}),
      ...(iaYaml.components?.schemas || {}),
      ...(bffScanYaml.components?.schemas || {}),
    },
  },
  paths: {
    ...(authYaml.paths || {}),
    ...(catalogYaml.paths || {}),
    ...(despensaYaml.paths || {}),
    ...(iaYaml.paths || {}),
    ...(bffScanYaml.paths || {}),
  },
};

const setupSwagger = (app: Express) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  Logger.info("Documentación Swagger disponible en http://localhost:4000/api-docs");
};

export default setupSwagger;