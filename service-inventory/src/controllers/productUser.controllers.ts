import type { Response } from "express";
import type { AuthRequest, CreateProductUser,UpdateProductUserData} from "../interfaces/inventory.interfaces.js";
import type ProductUserService  from "../services/productUser.services.js";
import { HttpError } from "../utils/http.error.js";

class ProductUserController {
  private productService: ProductUserService;

  constructor(productService: ProductUserService) {
    this.productService = productService;
  }

  public createProductUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
    }
    
    const body = req.body;
    // Valida que el body exista y que no sea un objeto o arreglo vacío {} / []
    if (!body || (Array.isArray(body) && body.length === 0) || (typeof body === "object" && Object.keys(body).length === 0)) {
      throw new HttpError(400, "El cuerpo de la petición es requerido");
    }

    const userId = req.user.id_user;
    const productsList = Array.isArray(body) ? body : [body];

    // Mapeo seguro protegiendo contra NaN
    const cleanData: CreateProductUser[] = productsList.map((item) => ({
      quantity: Number(item.quantity ?? 0),
      daysElapsed: Number(item.daysElapsed ?? 0),
      userId: userId,
      inventoryProductId: item.inventoryProductId,
      locationStorageId: item.locationStorageId,
    }));

    const newProducts = await this.productService.createProductUser(cleanData);

    res.status(201).json({ 
      status: "success", 
      message: "Producto(s) agregado(s) correctamente",
      data: newProducts 
    });
  } catch (error) {
    if (error instanceof HttpError) {
      res.status(error.statusCode).json(error.formatErrorJson());
      return;
    }
    res.status(500).json({ success: false, message: "Error interno del servidor" });
  }
};
  public updateProductUser = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");

      const id = req.params.id;
      if (!id) throw new HttpError(400, "El identificador del producto es obligatorio");

      const { quantity, expirationDate, inventoryProductId, locationStorageId } = req.body;
      const userId = req.user.id_user;

      const cleanData: UpdateProductUserData = {};
      if (quantity !== undefined) cleanData.quantity = Number(quantity);
      if (expirationDate) cleanData.expirationDate = expirationDate;
      if (inventoryProductId) cleanData.inventoryProductId = inventoryProductId;
      if (locationStorageId) cleanData.locationStorageId = locationStorageId;

      const updateProduct = await this.productService.updateProductUserData(id, userId, cleanData);

      res.status(200).json({
        status: "success",
        message: "Producto actualizado correctamente",
        data: updateProduct
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  public deleteProductUser = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      
      const userID = req.user.id_user;
      const id = req.params.id;
      if (!id) throw new HttpError(400, "El identificador del producto es obligatorio");

      const deleteProduct = await this.productService.deleteProductUser(id, userID);

      res.status(200).json({
        status: "success",
        message: "El producto ha sido eliminado correctamente",
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  public getInventoryAllUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      const userID = req.user.id_user;

      const productsAll = await this.productService.getInventoryAllUser(userID);

      res.status(200).json({
        status: "success",
        message: productsAll.length === 0 ? 
          "Actualmente este usuario no cuenta con productos" : 
          "Productos encontrados del usuario",
        data: productsAll
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  // Inventario optimizado/ligero para la app móvil
  public getInventoryCleanUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      const userID = req.user.id_user;

      const cleanInventory = await this.productService.getInventoryCleanUser(userID);

      res.status(200).json({
        status: "success",
        message: cleanInventory.length === 0 ? 
          "No hay productos registrados en el inventario" : 
          "Inventario obtenido correctamente",
        data: cleanInventory
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  public getProductUserById = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      
      const userID = req.user.id_user;
      const id = req.params.id;
      if (!id) throw new HttpError(400, "El identificador del producto es obligatorio");

      const productsUserID = await this.productService.getProductUserById(id, userID);

      res.status(200).json({
        status: "success",
        message: "Producto encontrado con éxito",
        data: productsUserID
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  public getInventoryByCategory = async (req: AuthRequest<{ categoryId: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      
      const userID = req.user.id_user;
      const { categoryId } = req.params;
      if (!categoryId) throw new HttpError(400, "El identificador de la categoría es obligatorio");

      const productsByCategory = await this.productService.getInventoryByCategory(userID, categoryId);

      res.status(200).json({
        status: "success",
        message: productsByCategory.length === 0 ? 
          "No se encontraron productos en esta categoría" : 
          "Productos de la categoría obtenidos con éxito",
        data: productsByCategory
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };

  public getInventoryByLocation = async (req: AuthRequest<{ locationId: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) throw new HttpError(401, "No tienes permiso para ejecutar esta acción");
      
      const userID = req.user.id_user;
      const { locationId } = req.params;
      if (!locationId) throw new HttpError(400, "El identificador de la ubicación es obligatorio");

      const productsByLocation = await this.productService.getInventoryByLocation(userID, locationId);

      res.status(200).json({
        status: "success",
        message: productsByLocation.length === 0 ? 
          "No se encontraron productos en este espacio" : 
          "Productos de la ubicación obtenidos con éxito",
        data: productsByLocation
      });
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  };
}

export default ProductUserController