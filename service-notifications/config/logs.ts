// src/config/logger.ts
import pino from "pino";

const Logger = pino({
  level: process.env.LOG_LEVEL || "info",
  base: {
    service: "",
  },
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:standard",
      ignore: "pid,hostname",
    },
  },
});

export default Logger;