/**
 * ARCHIVO: src/@types/global.d.ts
 * PROPÓSITO: Extender el entorno global de Node.js para que TypeScript 
 * reconozca herramientas personalizadas en cualquier parte del proyecto.
 */

import { PrismaClient } from "../generated/prisma/index.js";
// 'declare global' se usa para "abrir" el espacio de nombres global de TypeScript.
// Nos permite añadir nuevas propiedades a objetos que ya existen (como 'global').
declare global { 
  
  /**
   * Definimos la variable 'prisma' dentro del objeto global.
   * - Usamos 'var' (obligatorio en declare global) para que se fusione con el objeto global de Node.
   * - Puede ser de tipo 'PrismaClient' o 'undefined' (si aún no se ha conectado).
   * * LÓGICA: Esto evita que al usar el Singleton en 'lib/prisma.ts' tengamos 
   * que usar "hacks" como 'as any'. Ahora TS sabe que 'global.prisma' es legal.
   */
  var prisma: PrismaClient | undefined;
}

// En archivos .d.ts, se pone un export vacío para forzar a TS a tratar 
// este archivo como un "módulo" y no como un script simple.
export {};