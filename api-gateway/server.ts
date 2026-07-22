import "dotenv/config"
import express from 'express';
import morgan from 'morgan';
import cors from "cors";
import Logger from './config/logs.ts';
import setupSwagger from './config/swaggerConfig.ts';
import { createProxyMiddleware } from 'http-proxy-middleware';

// Configuración inicial
const app = express();
const PORT = process.env.PORT_API_GATEWAY || 4000;

// MIDDLEWARES
app.use(morgan("dev"));  
app.use(cors());   

// Rutas del microservicio de Identidad (Auth y Users)
// Le pasamos un arreglo con ambas rutas base
app.use(
  ['/freshia/auth', '/freshia/users'],
  // creamos el tunel
  createProxyMiddleware({
    target: 'http://localhost:4001',
    changeOrigin: true,

    // aqui obtenemos la respuesta que nos de el servidor
    onProxyRes: (proxyRes, req, res) => {

      // OBTENEMOS EL ID del usuario creado o logueado 
      const userId = proxyRes.headers['x-freshia-user-id'];

      // catchamos cuando se crea una cuenta
      if (req.originalUrl.includes("/register") && proxyRes.statusCode === 201) {
        Logger.info(`[Gateway] Usuario creado con ID: ${userId}`);
      }

      // catchamos cuando un usuario se loggea
      if (req.originalUrl.includes("/login") && proxyRes.statusCode === 200) {
        Logger.info(`[Gateway] Usuario ha ingresado con ID: ${userId}`);
      }

      //  catchamos cuando un usuario actualiza su perfil
      if (req.originalUrl.includes("/update") && proxyRes.statusCode === 200) {
        Logger.info(`[Gateway] Perfil actualizado para el usuario con ID: ${userId}`);
      }

      //cachamos cuando el usuario borre su ´perfil
      if (req.originalUrl.includes("/delete") && proxyRes.statusCode === 200) {
        Logger.info(`[Gateway] Perfil actualizado para el usuario con ID: ${userId}`);
      }

      // cachamos cuando el usuario borre su perfil
      if (req.originalUrl.includes("/delete") && proxyRes.statusCode === 200) {
        // Extraemos el ID dinámico que viene al final de la URL
        const deletedId = req.originalUrl.split('/').pop(); 
        Logger.info(`[Gateway] Cuenta desactivada para el usuario con ID: ${deletedId}`);
      }

    },

    onError: (error, req, res) => {
      // si hay un error lo catchamos
      Logger.error(`[Proxy Error] ${error.message}`);
      res.status(502).json({ message: "Servicio no disponible" });
    }
  })
);

// agregamos el setupSwagger
setupSwagger(app);


app.listen(PORT, () => {
  Logger.info(` API Gateway de Freshia arrancando en http://localhost:${PORT}`); 
});