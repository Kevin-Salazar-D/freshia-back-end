import { createProxyMiddleware, fixRequestBody, } from "http-proxy-middleware";
import Logger from "../../config/logs";

//crreamos el proxy para el microservicio de IA 
const IAProxy = createProxyMiddleware({
    target: process.env.IA_SERVICE_URL || 'http://localhost:4003',
    changeOrigin: true,
    onProxyReq: (proxyReq, req, res) => {
        Logger.info(`[Gateway Vision] Reenviando imagen hacia IA: ${req.method} ${req.originalUrl}`);
    },

    onProxyRes: (proxyRes, req, res) => {
    if (proxyRes.statusCode === 200) {
      Logger.info(`[Gateway Vision] Inferencia de imagen completada exitosamente.`);
    } else {
      Logger.warn(`[Gateway Vision] Servicio de IA respondió con status: ${proxyRes.statusCode}`);
    }
  },
  onError: (error, req, res) => {
    Logger.error(`[Proxy Vision Error] ${error.message}`);
    res.status(502).json({
      status: "error",
      message: "Servicio de Inteligencia Artificial (Visión) no disponible"
    });
  }
});

export default IAProxy;