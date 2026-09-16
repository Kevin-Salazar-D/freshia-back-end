import type InventoryProductService from "../services/inventoryProduct.services.js";
import type { AuthRequest } from "../interfaces/inventory.interfaces.js";
import type { Request, Response } from "express";
import { HttpError } from "../utils/http.error.js";

class InventoryProductController {
    private inventoryService: InventoryProductService;

    constructor(inventoryService: InventoryProductService) {
        this.inventoryService = inventoryService;
    }

    public createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            const { name, description, unit, defaultExpirationDays, refrigeratedExpirationDays, categoryId, imageUrl} = req.body;

            const cleanData = { name, description, unit, defaultExpirationDays, categoryId,imageUrl,refrigeratedExpirationDays };
            const newProduct = await this.inventoryService.createProduct(cleanData);

            res.setHeader("X-Freshia-create-product-inventory", newProduct.id);

            res.status(201).json({
                success: true,
                message: `Se creó el producto ${newProduct.name} correctamente`,
                product_id: newProduct.id
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };

    public updateProduct = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            
            // Extraemos el ID de la URL y los datos del cuerpo
            const { id } = req.params;
            const { name, description, unit, defaultExpirationDays, refrigeratedExpirationDays, categoryId,imageUrl } = req.body;

            const cleanData = { name, description, unit, defaultExpirationDays, refrigeratedExpirationDays, categoryId,imageUrl };
            const updateProduct = await this.inventoryService.updateProduct(id, cleanData);

            res.setHeader("X-Freshia-update-product-inventory", updateProduct.id);

            res.status(200).json({
                success: true,
                message: `Se actualizó el producto ${updateProduct.name} correctamente`,
                data: updateProduct
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };

    public deleteProduct = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            const { id } = req.params;
            
            const deleteProduct = await this.inventoryService.deleteProduct(id);

            res.setHeader("X-Freshia-delete-product-inventory", id);

            res.status(200).json({
                success: deleteProduct,
                message: `Se borró el producto ${id} correctamente`,   
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };

    public getProducts = async (req: AuthRequest, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            const getProducts = await this.inventoryService.getProducts();

            res.status(200).json({
                success: true,
                message: `Los productos se han obtenido correctamente`,
                data: getProducts   
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };

    public getProductsName = async (req: AuthRequest<{ name: string }>, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            const { name } = req.params;

            const products = await this.inventoryService.getProductsName(name);

            res.status(200).json({
                success: true,
                message: `Búsqueda exitosa`,
                data: products
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };

    public getProductsCategory = async (req: AuthRequest<{ categoryID: string, name: string }>, res: Response): Promise<void> => {
        try {
            if (!req.user) throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
            const { categoryID, name } = req.params;

            const products = await this.inventoryService.getProductsCategory(name, categoryID);

            res.status(200).json({
                success: true,
                message: `Productos filtrados por categoría correctamente`,
                data: products
            });
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.statusCode).json(error.formatErrorJson());
                return;
            }
            res.status(500).json({
                message: "Error interno del servidor",
                success: false,
            });
        }
    };
}

export default InventoryProductController;