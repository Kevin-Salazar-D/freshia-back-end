import type { Request, Response } from "express";
import type CategoryService from "../services/category.services.js";
import { HttpError } from "../utils/http.error.js";
import handlePrismaError from "../utils/prisma.error.js";

class CategoryController {
  
  private categoryService: CategoryService;

  constructor(categoryService: CategoryService) {
    this.categoryService = categoryService;
  }

  // 1. Crear categoría
  public createCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name } = req.body;
      
      const cleanData = { name };
      const newCategory = await this.categoryService.createCategory(cleanData);
      
      // mandamos el ID para registrarlo en los LOGS
      res.setHeader("X-Freshia-create-category", newCategory.id);

      res.status(201).json({ 
        status: "success", 
        message: "Categoría creada correctamente",
        data: newCategory 
      });
    } catch (error: unknown) {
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

  public updateCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, name } = req.body;
      
      const cleanData = { name };
      const updatedCategory = await this.categoryService.updateCategory(id, cleanData);
      
      res.setHeader("X-Freshia-update-category", updatedCategory.id);

      res.status(200).json({ 
        status: "success", 
        message: "Categoría Actualizada correctamente",
        data: updatedCategory 
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      const errorPrisma = handlePrismaError(error, res, "La categoría que intentas actualizar no existe o ya fue borrada.");
      if (errorPrisma) return;

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public deleteCategory = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      
      const deletedCategory = await this.categoryService.deleteCategory(id);
      res.setHeader("X-Freshia-delete-category", deletedCategory.name);

      res.status(200).json({ 
        status: "success", 
        message: "Categoría eliminada correctamente",
        data: deletedCategory 
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      const errorPrisma = handlePrismaError(error, res, "La categoría que intentas borrar no existe o ya fue borrada.");
      if (errorPrisma) return;

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public getCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const categories = await this.categoryService.getCategories();
      
      res.status(200).json({ 
        status: "success", 
        message: "Todas las categorias disponibles",
        data: categories 
      });
    } catch (error: unknown) {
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

export default CategoryController;