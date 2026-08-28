import type { Category, CategoryInterfaz } from "../interfaces/inventory.interfaces.js";
import { PrismaClient } from "@prisma/client";

class CategoryRepository {
 
  private databasePrisma: PrismaClient;

  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  //  Crear categoría
  public createCategory = async (categoryData: CategoryInterfaz): Promise<Category> => {
    const newCategory = await this.databasePrisma.category.create({
      data: categoryData, 
    });

    return newCategory;
  };

  // Actualizar categoría (REQUIERE EL ID POR SEPARADO)
  public updateCategory = async (id: string, categoryData: CategoryInterfaz): Promise<Category> => {
    const updatedCategory = await this.databasePrisma.category.update({
      where: { 
        id: id 
      },
      data: categoryData,
    });

    return updatedCategory;
  };

  // Obtener todas las categorías (Cambiado a plural: getCategories)
  public getCategories = async (): Promise<Category[]> => {
    const categories = await this.databasePrisma.category.findMany();
    return categories;
  };

  // Borrar categoría 
  public deleteCategory = async (id: string): Promise<Category> => {
    const deletedCategory = await this.databasePrisma.category.delete({
      where: { 
        id: id 
      }
    });

    return deletedCategory;
  };

  //validar que no se intorduzcan la misma categoria
 public verifyCategory = async (nameCategory: string): Promise<boolean> => {
  const existingCategory = await this.databasePrisma.category.findUnique({
    where: {
      name: nameCategory
    }
  });

  // Si encontró algo devuelve true (sí existe), si es null devuelve false (no existe)
  return existingCategory !== null;
};
}

export default CategoryRepository;