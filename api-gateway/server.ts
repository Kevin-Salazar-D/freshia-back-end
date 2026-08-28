import "dotenv/config";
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

// =========================================================
// 1. MICROSERVICIO DE IDENTIDAD (Auth y Users) -> PUERTO 4001
// =========================================================
app.use(
  ['/freshia/auth', '/freshia/users'],
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:4001',
    changeOrigin: true,
    onProxyRes: (proxyRes, req, res) => {
      const userId = proxyRes.headers['x-freshia-user-id'];

      if (req.originalUrl.includes("/register") && proxyRes.statusCode === 201) {
        Logger.info(`[Gateway Auth] Usuario creado con ID: ${userId}`);
      }

      if (req.originalUrl.includes("/login") && proxyRes.statusCode === 200) {
        Logger.info(`[Gateway Auth] Usuario ha ingresado con ID: ${userId}`);
      }

      if (req.originalUrl.includes("/update") && proxyRes.statusCode === 200) {
        Logger.info(`[Gateway Auth] Perfil actualizado para el usuario con ID: ${userId}`);
      }

      // Corregido: Solo un bloque delete con la extracción dinámica
      if (req.originalUrl.includes("/delete") && proxyRes.statusCode === 200) {
        const deletedId = req.originalUrl.split('/').pop(); 
        Logger.info(`[Gateway Auth] Cuenta desactivada para el usuario con ID: ${deletedId}`);
      }
    },
    onError: (error, req, res) => {
      Logger.error(`[Proxy Auth Error] ${error.message}`);
      res.status(502).json({ message: "Servicio de Autenticación no disponible" });
    }
  })
);

// =========================================================
// 2. MICROSERVICIO DE INVENTARIO (Categorías) -> PUERTO 4002
// =========================================================
app.use(
  ['/freshia/inventory'],
  createProxyMiddleware({
    target: process.env.INVENTORY_SERVICE_URL || 'http://localhost:4002', // Asegúrate de que corra en el 4002
    changeOrigin: true,
    onProxyRes: (proxyRes, req, res) => {
      
      // CREATE: Cachamos la creación (en tu controller le dejaste x-freshia-user-id a la cabecera)
      if (req.method === 'POST' && req.originalUrl.includes("/category") && proxyRes.statusCode === 201) {
        const categoryId = proxyRes.headers['X-Freshia-create-category']; 
        Logger.info(`[Gateway Inventory] Categoría creada con ID: ${categoryId}`);
      }

      // UPDATE: Cachamos la actualización
      if (req.method === 'PUT' && req.originalUrl.includes("/category") && proxyRes.statusCode === 200) {
        const categoryId = proxyRes.headers['x-freshia-update-category'];
        Logger.info(`[Gateway Inventory] Categoría actualizada con ID: ${categoryId}`);
      }

      // DELETE: Cachamos la eliminación (mandaste el nombre en la cabecera)
      if (req.method === 'DELETE' && req.originalUrl.includes("/category") && proxyRes.statusCode === 200) {
        const categoryName = proxyRes.headers['x-freshia-delete-category'];
        Logger.info(`[Gateway Inventory] Categoría eliminada: ${categoryName}`);
      }
    },
    onError: (error, req, res) => {
      Logger.error(`[Proxy Inventory Error] ${error.message}`);
      res.status(502).json({ message: "Servicio de Inventario no disponible" });
    }
  })
);

// Agregamos el setupSwagger
setupSwagger(app);

app.listen(PORT, () => {
  Logger.info(`🚀 API Gateway de Freshia arrancando en http://localhost:${PORT}`); 
});