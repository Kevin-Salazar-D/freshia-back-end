//INTERFAZ DESDE PRISMA
import jwt from "jsonwebtoken";
import type { Request } from "express";
import "multer";
// TIPADO PARA EL REQUEST DE LAS PETICIONES DEL SERVIDOR 



interface TokenPayload {
  id_user: string;
  username_user: string;
  email_user: string;
  suscription_type: string;
  iat?: number | undefined;
  exp?: number | undefined;
}

interface AuthRequest extends Request {
  user?: TokenPayload | undefined;
  file?: Express.Multer.File | undefined;
}
//creamos la interfacd para el FecthPersonalizado
interface CoreFetchConfig {
  baseUrl?: string;
  headers?: Record<string, string>;
  token?: string;
}

//extraer loos metodos y header
interface RequestInit {
      method: string,
      headers: string,
    };

interface InventoryProduct{
      id: string,
      name: string,
      description: string,
      unit: string,
      defaultExpirationDays: number,
      refrigeratedExpirationDays: number,
      status: boolean,
      imageUrl: string,
      categoryId: string,
      category: {
        name: string
      }
}

interface GetResponseInventoryProduct {
  success: boolean;
  message: string;
  data: InventoryProduct | InventoryProduct[];
}

interface IAResponse {
  status: string;
  total_items: number;
  inventory: Record<string, number>; 
  details_items?: Array<{ name: string; confidence: number }>;
}

interface ScannedInventoryProduct extends InventoryProduct {
  detectedQuantity: number;
}

//exportamos las interfaces
export type { 
    AuthRequest, 
    TokenPayload, 
    CoreFetchConfig, 
    RequestInit, 
    IAResponse, 
    InventoryProduct,
    GetResponseInventoryProduct,
    ScannedInventoryProduct
};



