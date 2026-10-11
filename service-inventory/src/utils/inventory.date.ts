// Fechas de calendario: las fechas de caducidad se guardan como medianoche UTC
const TIMEZONE = "America/Mexico_City";

// "Hoy" según el calendario de México, como medianoche UTC (en ms)
export const getTodayUtcMs = (): number => {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date()); // "2026-10-10"

  const [year, month, day] = formatted.split("-").map(Number);
  return Date.UTC(year!, month! - 1, day!);
};

// Día de calendario de una fecha guardada, como medianoche UTC (en ms)
export const toUtcDayMs = (date: Date): number =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

export const DAY_MS = 86_400_000;