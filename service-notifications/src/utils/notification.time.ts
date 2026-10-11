// src/utils/notification.time.ts
import type { ExpiringProduct, TimeOfDay } from "../../events/radis.typeRedis.js";

// Convierte un rango de minutos a milisegundos y retorna un retraso aleatorio
export const generateRandomDelay = (minMinutes: number, maxMinutes: number): number => {
  // Convertimos los minutos en milisegundos
  const min = minMinutes * 60 * 1000;
  const max = maxMinutes * 60 * 1000;

  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Detiene la ejecución asíncrona durante la cantidad de milisegundos indicada
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Describe los días restantes en lenguaje natural
export const describeDays = (daysLeft: number): string => {
  if (daysLeft < 0) return "ya caducó";
  if (daysLeft === 0) return "hoy";
  if (daysLeft === 1) return "mañana";
  return `en ${daysLeft} días`;
};

// Arma título y cuerpo según los productos y el momento del día
export const buildExpiryMessage = (
  products: ExpiringProduct[],
  timeOfDay: TimeOfDay
): { title: string; body: string } => {
  // Los más urgentes primero
  const sorted = [...products].sort((a, b) => a.daysLeft - b.daysLeft);
  const total = sorted.length;

  const title =
    timeOfDay === "morning"
      ? total === 1
        ? "Un producto por caducar"
        : `${total} productos por caducar`
      : "Aprovecha lo que caduca pronto";

  const names = sorted
    .slice(0, 3)
    .map((p) => `${p.name} (${describeDays(p.daysLeft)})`)
    .join(", ");
  const extra = total > 3 ? ` y ${total - 3} más` : "";

  return { title, body: `${names}${extra}.` };
};