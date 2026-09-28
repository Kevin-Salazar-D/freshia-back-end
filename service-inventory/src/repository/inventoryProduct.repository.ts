//parte del inventario que CONTIENE TODOS LOS DATOS DE LAS FRUTAS, VERDURAS DE FRESHIA
import { PrismaClient } from "@prisma/client";
import type { InventoryProduct } from "@prisma/client";
import type { InventoryProductInterfaz, UpdateInventoryProduct, InventoryProductWithCategory, InventoryProductExpiration } from "../interfaces/inventory.interfaces.js";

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

    public getProductsName = async (name: string): Promise<InventoryProductWithCategory[]> => {
        const product = await this.prismaDB.inventoryProduct.findMany({
            where: {
                name: {
                    contains: name.trim(),
                    mode: "insensitive"
                },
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

    public getProductsCategory = async (categoryId: string): Promise<InventoryProductWithCategory[]> => {
        const products = await this.prismaDB.inventoryProduct.findMany({
            where: {
                categoryId: categoryId, // Filtra obligatoriamente por la categoría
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

    public verifyProduct = async (nameProduct: string, excludeId?: string): Promise<boolean> => {
        const count = await this.prismaDB.inventoryProduct.count({
            where: {
                name: nameProduct,
                status: true,
                ...(excludeId && {
                id: { not: excludeId } 
                })
            }
        });
  
        return count > 0;
    }

    public getProductsByIdsExpiration = async (ids: string[]):Promise<InventoryProductExpiration[]> =>{
        return await this.prismaDB.inventoryProduct.findMany({
            where: {
                id: { in: ids },
                status: true,
            },
            select: {
                id: true,
                defaultExpirationDays: true,
                refrigeratedExpirationDays: true,
            },
    });
    };

    public getProductById = async (id: string): Promise<InventoryProduct | null> => {
        return await this.prismaDB.inventoryProduct.findFirst({
            where: {
            id,
            status: true,
        },
        });
    };

}

export default InventoryProductRepository;