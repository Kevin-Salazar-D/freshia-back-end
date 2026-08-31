//parte del inventario que CONTIENE TODOS LOS DATOS DE LAS FRUTAS, VERDURAS DE FRESHIA
import { PrismaClient } from "@prisma/client";
import type { InventoryProduct } from "@prisma/client";
import type { InventoryProductInterfaz, UpdateInventoryProduct, InventoryProductWithCategory } from "../interfaces/inventory.interfaces.js";

class InventoryProductRepository {

    private prismaDB: PrismaClient;

    //CONSTRUCTOR
    constructor(prismaDB: PrismaClient){
        this.prismaDB = prismaDB;
    }

    public createProduct = async (data: InventoryProductInterfaz): Promise<InventoryProduct> => { 
        const createProduct = await this.prismaDB.inventoryProduct.create({
            data: data 
        });
        return createProduct;
    }

    public updateProduct = async (id: string, data: UpdateInventoryProduct): Promise<InventoryProduct> => {
        const updateProduct = await this.prismaDB.inventoryProduct.update({
            where: {
                id: id
            },
            data: data
        });

        return updateProduct;
    }

    public deleteProduct = async (id: string): Promise<boolean> => {
        const result = await this.prismaDB.inventoryProduct.updateMany({
            where: { 
                id: id, 
                status: true 
            },
            data: { status: false }
        });

        return result.count > 0;
    }

    public getProducts = async (): Promise<InventoryProductWithCategory[]> => {
        const products = await this.prismaDB.inventoryProduct.findMany({
            where: {
                status: true 
            },
            include: {
                category: {
                    select: {
                        name: true 
                    }
                }
            }
        });

        return products;
    }

    public getProductsName = async (name: string): Promise<InventoryProductWithCategory | null> => {
        const product = await this.prismaDB.inventoryProduct.findFirst({
            where: {
                name: name,
                status: true
            },
            include: {
                category: {
                    select: {
                        name: true 
                    }
                }
            }
        });

        return product;
    }

    public getProductsCategory = async (name: string, categoryId: string): Promise<InventoryProductWithCategory[]> => {
        const products = await this.prismaDB.inventoryProduct.findMany({
            where: {
                categoryId: categoryId, // Filtra obligatoriamente por la categoría
                name: {
                    contains: name,       // Busca coincidencias parciales (ej. "Manz" encuentra "Manzana")
                    mode: 'insensitive'   // Ignora si escriben en mayúsculas o minúsculas
                },
                status: true // Solo productos activos
            },
            include: {
                category: {
                    select: {
                        name: true 
                    }
                }
            }
        });

        return products;
    }

    public verifyProduct = async (nameProduct: string): Promise<boolean> => {
        const count = await this.prismaDB.inventoryProduct.count({
            where: {
                name: nameProduct,
                status: true
            }
        });
  
        return count > 0;
    }

}

export default InventoryProductRepository;