//PROXY PARA LA CONFIGURACION Y DIRRECIONAMIENTO DEL MICROSERVICIO INVENTARY
import { createProxyMiddleware, fixRequestBody,} from 'http-proxy-middleware';
import Logger from '../../config/logs';

const inventoryProxy = createProxyMiddleware({
  target: process.env.INVENTORY_SERVICE_URL || 'http://localhost:4002',
  changeOrigin: true,
  onProxyReq: fixRequestBody,
  onProxyRes: (proxyRes, req, res) => {
    
    // --- CATEGORÍAS ---
    if (req.method === 'POST' && req.originalUrl.includes("/category") && proxyRes.statusCode === 201) {
      const categoryId = proxyRes.headers['x-freshia-create-category']; 
      Logger.info(`[Gateway Inventory] Categoría creada con ID: ${categoryId}`);
    }

    if (req.method === 'PUT' && req.originalUrl.includes("/category") && proxyRes.statusCode === 200) {
      const categoryId = proxyRes.headers['x-freshia-update-category'];
      Logger.info(`[Gateway Inventory] Categoría actualizada con ID: ${categoryId}`);
    }

    if (req.method === 'DELETE' && req.originalUrl.includes("/category") && proxyRes.statusCode === 200) {
      const categoryName = proxyRes.headers['x-freshia-delete-category'];
      Logger.info(`[Gateway Inventory] Categoría eliminada: ${categoryName}`);
    }

    // --- LOCACIONES (STORAGE LOCATIONS) ---
    if (req.method === 'POST' && req.originalUrl.includes("/location-storage") && proxyRes.statusCode === 201) {
      const locationId = proxyRes.headers['x-freshia-location-id'];
      Logger.info(`[Gateway Inventory] Locación creada con ID: ${locationId}`);
    }

    if (req.method === 'PUT' && req.originalUrl.includes("/location-storage") && proxyRes.statusCode === 200) {
      const locationId = proxyRes.headers['x-freshia-update-location'];
      Logger.info(`[Gateway Inventory] Locación actualizada con ID: ${locationId}`);
    }

    if (req.method === 'DELETE' && req.originalUrl.includes("/location-storage") && proxyRes.statusCode === 200) {
      const locationId = proxyRes.headers['x-freshia-delete-location'];
      Logger.info(`[Gateway Inventory] Locación eliminada con ID: ${locationId}`);
    }

    // --- PRODUCTOS DEL INVENTARIO (CATÁLOGO BASE) ---
    if (req.method === 'POST' && req.originalUrl.includes("/inventory-product") && proxyRes.statusCode === 201) {
      const productId = proxyRes.headers['x-freshia-create-product-inventory'];
      Logger.info(`[Gateway Inventory] Producto creado con ID: ${productId}`);
    }

    if (req.method === 'PUT' && req.originalUrl.includes("/inventory-product") && proxyRes.statusCode === 200) {
      const productId = proxyRes.headers['x-freshia-update-product-inventory'];
      Logger.info(`[Gateway Inventory] Producto actualizado con ID: ${productId}`);
    }

    if (req.method === 'DELETE' && req.originalUrl.includes("/inventory-product") && proxyRes.statusCode === 200) {
      const productId = proxyRes.headers['x-freshia-delete-product-inventory'];
      Logger.info(`[Gateway Inventory] Producto eliminado con ID: ${productId}`);
    }

    // --- PRODUCTOS DEL USUARIO (DESPENSA) ---
    if (req.method === 'POST' && req.originalUrl.includes("/product-user") && proxyRes.statusCode === 201) {
      // Como puede ser un arreglo de productos (cámara), podemos registrar simplemente la acción y el usuario
      const userId = proxyRes.headers['x-freshia-user-id'] || 'Desconocido';
      Logger.info(`[Gateway Inventory] Nuevo(s) producto(s) agregado(s) a la despensa del usuario: ${userId}`);
    }

    if (req.method === 'PUT' && req.originalUrl.includes("/product-user") && proxyRes.statusCode === 200) {
      const productId = proxyRes.headers['x-freshia-update-product-user'];
      Logger.info(`[Gateway Inventory] Producto de despensa actualizado con ID: ${productId}`);
    }

    if (req.method === 'DELETE' && req.originalUrl.includes("/product-user") && proxyRes.statusCode === 200) {
      const productId = proxyRes.headers['x-freshia-delete-product-user'];
      Logger.info(`[Gateway Inventory] Producto eliminado de la despensa con ID: ${productId}`);
    }

  },
  onError: (error, req, res) => {
    Logger.error(`[Proxy Inventory Error] ${error.message}`);
    res.status(502).json({ message: "Servicio de Inventario no disponible" });
  }
});

export default inventoryProxy;