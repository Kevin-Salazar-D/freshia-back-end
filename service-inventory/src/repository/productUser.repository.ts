// LOGICA PARA EL MANEJO DE LAS CONSULTAS CON PRISMA
import { PrismaClient } from "@prisma/client";
import type {
  ProductUserInterfaz,
  ProductUser,
  ProductUserAllDetails,
  ProductDetails,
  UpdateProductUserData,
  ExpirationProductsUser,
  ExpirationProduct
} from "../interfaces/inventory.interfaces.js";

class ProductUserRepository {
  private db: PrismaClient;

  constructor(db: PrismaClient) {
    this.db = db;
  }

  // Almacenar uno o varios productos a la vez (escaneo masivo / cámara)
  public createProductUser = async (
    data: ProductUserInterfaz[],
  ): Promise<ProductUser[]> => {
    return await this.db.productUser.createManyAndReturn({
      data: data,
      skipDuplicates: false,
    });
  };

  // Actualizar datos de un producto (cantidad, fecha, locación)
  public updateProductUserData = async (
    id: string,
    data: UpdateProductUserData,
  ): Promise<ProductUser> => {
    return await this.db.productUser.update({
      where: { id },
      data: {
        ...data,
        ...(data.expirationDate && {
          expirationDate: new Date(data.expirationDate),
        }),
      },
    });
  };

  // Borrar de forma segura asegurando pertenencia del usuario
  public deleteProductUser = async (
    id: string,
    userId: string,
  ): Promise<boolean> => {
    const result = await this.db.productUser.deleteMany({
      where: {
        id: id,
        userId: userId,
      },
    });
    return result.count > 0;
  };

  // Obtener un solo producto por su ID y validar propietario
  public getProductUserById = async (
    id: string,
    userId: string,
  ): Promise<ProductDetails | null> => {
    return await this.db.productUser.findFirst({
      where: {
        id: id,
        userId: userId,
      },
      select: {
        id: true,
        userId: true,
        expirationDate: true,
        quantity: true,
        inventoryProduct: {
          select: {
            id: true,
            name: true,
            unit: true,
            imageUrl: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        locationStorage: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  };

  // Inventario con todos los campos relacionales
  public getInventoryAllUser = async (
    userID: string,
  ): Promise<ProductUserAllDetails[]> => {
    return await this.db.productUser.findMany({
      where: { userId: userID },
      include: {
        inventoryProduct: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        locationStorage: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        expirationDate: "asc",
      },
    });
  };

  // Inventario optimizado/ligero para la app móvil
  public getInventoryCleanUser = async (
    userID: string,
  ): Promise<ProductDetails[]> => {
    return await this.db.productUser.findMany({
      where: { userId: userID },
      select: {
        id: true,
        userId: true,
        expirationDate: true,
        quantity: true,
        inventoryProduct: {
          select: {
            id: true,
            name: true,
            unit: true,
            imageUrl: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        locationStorage: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        expirationDate: "asc",
      },
    });
  };

  // Filtrar productos por categoría
  public getInventoryByCategoryUser = async (
    userID: string,
    categoryId: string,
  ): Promise<ProductDetails[]> => {
    return await this.db.productUser.findMany({
      where: {
        userId: userID,
        inventoryProduct: {
          categoryId: categoryId,
        },
      },
      select: {
        id: true,
        userId: true,
        expirationDate: true,
        quantity: true,
        inventoryProduct: {
          select: {
            id: true,
            name: true,
            unit: true,
            imageUrl: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        locationStorage: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        expirationDate: "asc",
      },
    });
  };

  // Filtrar productos por locación física (Refrigerador, Congelador, Alacena)
  public getInventoryByLocationUser = async (
    userID: string,
    locationId: string,
  ): Promise<ProductDetails[]> => {
    return await this.db.productUser.findMany({
      where: {
        userId: userID,
        locationStorageId: locationId,
      },
      select: {
        id: true,
        userId: true,
        expirationDate: true,
        quantity: true,
        inventoryProduct: {
          select: {
            id: true,
            name: true,
            unit: true,
            imageUrl: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        locationStorage: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        expirationDate: "asc",
      },
    });
  };

  //obtener  el tiempo de caducidad de los productos
   public getExpirationProductos = async ( startDay: Date, finishDay: Date): Promise<ExpirationProductsUser[]> => {
  const result = await this.db.productUser.findMany({
    where: {
      expirationDate: {
        gte: startDay,
        lte: finishDay,
      },
      quantity: {
        gt: 0,
      },
    },
    select: {
      userId: true,
      quantity: true,
      expirationDate: true,
      inventoryProduct: {
        select: {
          name: true,
        },
      },
    },
  });

  const groupedMap = new Map<string, ExpirationProduct[]>();

  for (const item of result) {
    const currentList = groupedMap.get(item.userId) ?? [];

    currentList.push({
      name: item.inventoryProduct.name,
      quantity: item.quantity,
      expirationDate: item.expirationDate,
    });

    groupedMap.set(item.userId, currentList);
  }

  return Array.from(groupedMap.entries(), ([userId, data]) => ({
    userId,
    data,
  }));
};
}

export default ProductUserRepository;
