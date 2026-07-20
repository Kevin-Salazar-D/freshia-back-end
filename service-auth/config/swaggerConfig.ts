import swaggerUi from "swagger-ui-express";
import type { Express } from "express";
import path from "path";
import YAML from "yamljs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const yamlPath = path.resolve(__dirname, '../swagger/swagger.yaml');

const swaggerDocument = YAML.load(yamlPath);
swaggerDocument.openapi = "3.0.0";

swaggerDocument.info = {
  title: "Microservicio de Autenticacion Freshia",
  version: "1.0.0",
  description: "Gestion de cuentas y login del sistema.",
};

const setupSwagger = (app: Express) => {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));    
}

export default setupSwagger;