import "dotenv/config"
import express from 'express';
import morgan from 'morgan';
import cors from "cors";
import Logger from './config/logs.ts';
import setupSwagger from './config/swaggerConfig.ts';
import { createProxyMiddleware } from 'http-proxy-middleware';

//Configuración inicial
const app = express();
const PORT = process.env.PORT_API_GATEWAY || 4000;

// MIDDLEWARES
app.use(morgan("dev"));  
app.use(cors());   

//ruta del microservicio de autenticacion
app.use(
  '/freshia/auth',

  //creamos el tunel
   createProxyMiddleware(
    {
      target: 'http://localhost:4001',
      changeOrigin: true,

      //aqui obtenemos la respues que nos de el servidor
      onProxyRes: (proxyRes, req, res)=>{


        //OBETEMOS EL ID DEL usuario creado 
        const userId = proxyRes.headers['x-freshia-user-id'];
        //catchamos cuando se crea una cuenta
        if(req.originalUrl.includes("/CreateAccount") && proxyRes.statusCode === 201){
          Logger.info(`[Gateway] Usuario creado con ID: ${userId}`);
        }

        //catchamoms cuando un usuario se loggue
         if(req.originalUrl.includes("/login") && proxyRes.statusCode === 200){
          Logger.info(`[Gateway] Usuario ha ingresado con ID: ${userId}`);
        }

      },

      onError: (error, req, res)=>{

        //si hay un error lo catchamos
        Logger.error(`[Proxy Error] ${error.message}`);
        res.status(502).json({ message: "Servicio no disponible" });
      }
    }
   )

)

//agremaos el setupSwagger
setupSwagger(app);
// 4. ENCENDIDO
app.listen(PORT, () => {
  Logger.info(` API Gateway de Freshia arrancando en http://localhost:${PORT}`); 
});