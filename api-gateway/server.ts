import express from 'express';
import dotenv from 'dotenv'; 
import morgan from 'morgan';
import cors from "cors";
import Logger from './config/logs.ts';
import setupSwagger from './config/swaggerConfig.ts';

//Configuración inicial
dotenv.config(); 
const app = express();
const PORT = process.env.PORT_API_GATEWAY || 4000;

// MIDDLEWARES
app.use(express.json()); 
app.use(morgan("dev"));  // Para ver los logs en consola
app.use(cors());      

// meremante de prueba por el momento
app.get('/home', (req, res) => {
  Logger.info("Un usuario acaba de visitar la página de bienvenida"); 
  const htmlSencillo: string = `
    <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
      <h1 style="color: #4CAF50;">🌱 Bienvenido a Freshia Backend</h1>
      <p style="font-size: 18px; color: #555;">
        El API Gateway está en construcción, espera un tiempo para agregar futures.
      </p>
    </div>
  `;
  res.send(htmlSencillo);
});

//agremaos el setupSwagger
setupSwagger(app);
// 4. ENCENDIDO
app.listen(PORT, () => {
  Logger.info(` API Gateway de Freshia arrancando en http://localhost:${PORT}`); 
});