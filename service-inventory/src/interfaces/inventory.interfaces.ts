import { Prisma } from "@prisma/client";
import type{ Category } from "@prisma/client";
import type { LocationStorage } from "@prisma/client";
import type { InventoryProduct } from "@prisma/client";
import type{ ProductUser } from "@prisma/client";
import type { Request } from "express";

//-----creamos las interfaces de categorias
type CategoryInterfaz = Omit<Category, "id">;

//-----interfaces de locationStorage
type LocationStorageInterfaz = Omit<LocationStorage, "id">;
type LocationStorageGet = Omit<LocationStorage, "userID">;

//-----interfaces de InventoryProduct
type InventoryProductInterfaz = Omit<InventoryProduct, "id" |"status">
type ProductUserInterfaz = Omit<ProductUser, "id">
type UpdateProductUserData = Partial<Omit<ProductUser, "id" | "userId">>;
type UpdateInventoryProduct = Partial<Omit<InventoryProduct, "status"|"id">>;
// asi para hacer un join entre inventario y categoria
type InventoryProductWithCategory = Prisma.InventoryProductGetPayload<{
    include: {
        category: {
            select: { name: true }
        }
    }
}>;

//Pata mostrar todos los detalles de los productos
type ProductUserAllDetails = Prisma.ProductUserGetPayload<{
  include: {
    inventoryProduct: {
      include: {
        category: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
    locationStorage: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;

 type ProductDetails = Prisma.ProductUserGetPayload<{
  select: {
    id: true;
    userId: true;
    expirationDate: true;
    quantity: true;
    inventoryProduct: {
      select: {
        id: true;
        name: true;
        unit: true;
        category: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
    locationStorage: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;

interface TokenPayload {
    id_user: string;
    username_user: string;
    email_user: string;
    suscription_type: string;
    iat?: number; // generado por JWT
    exp?: number; // generado por JWT
}

//creamos una interfaz que ereda de la interfaz de NODE para ingresar nuestro propio payload del token
interface AuthRequest< P = {}, ResBody = any, ReqBody = any, ReqQuery = {} > extends Request<P, ResBody, ReqBody, ReqQuery> { user?: TokenPayload; }
//exportamos los interfaces
export type{
    Category,
    CategoryInterfaz,
    LocationStorageInterfaz,
    LocationStorage,
    LocationStorageGet,
    InventoryProduct,
    InventoryProductInterfaz,
    UpdateInventoryProduct,
    InventoryProductWithCategory,
    ProductUser,
    ProductUserInterfaz,
    UpdateProductUserData,
    ProductUserAllDetails,
    ProductDetails,
    TokenPayload,
    AuthRequest
}