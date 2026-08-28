import type { Response } from "express";

const handlePrismaError = (error: unknown, res: Response, customMessage: string): boolean => {
  // Validamos si tiene la estructura de un error de Prisma
  if (typeof error === "object" && error !== null && "code" in error) {
    const prismaError = error as { code: string };
    
    // P2025: Operación fallida porque el registro no se encontró
    if (prismaError.code === "P2025") {
      res.status(404).json({
        success: false,
        message: customMessage,
      });
      return true; 
    }
  }
  
  return false; 
};

export default handlePrismaError;