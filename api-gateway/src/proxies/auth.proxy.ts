//Es el proxy del microservicio de Auth
import { createProxyMiddleware, fixRequestBody, } from 'http-proxy-middleware';
import Logger from '../../config/logs';

const authProxy = createProxyMiddleware({
  target: process.env.AUTH_SERVICE_URL || 'http://localhost:4001',
  changeOrigin: true,
  onProxyReq: fixRequestBody,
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

    if (req.originalUrl.includes("/delete") && proxyRes.statusCode === 200) {
      const deletedId = req.originalUrl.split('/').pop(); 
      Logger.info(`[Gateway Auth] Cuenta desactivada para el usuario con ID: ${deletedId}`);
    }
  },
  onError: (error, req, res) => {
    Logger.error(`[Proxy Auth Error] ${error.message}`);
    res.status(502).json({ message: "Servicio de Autenticación no disponible" });
  }
});

export default authProxy;