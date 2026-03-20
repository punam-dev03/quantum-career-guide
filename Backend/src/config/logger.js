import winston from "winston";
import path from "path";
import { fileURLToPath } from "url";

// __dirname fix for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return stack
      ? `[${timestamp}] ${level}: ${message}\n${stack}`
      : `[${timestamp}] ${level}: ${message}`;
  })
);

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "warn" : "debug",
  format: logFormat,
  transports: [
    new winston.transports.Console(),

    new winston.transports.File({
      filename: path.join(__dirname, "../../logs/error.log"),
      level: "error",
      format: winston.format.combine(
        winston.format.uncolorize(),
        logFormat
      ),
    }),

    new winston.transports.File({
      filename: path.join(__dirname, "../../logs/combined.log"),
      format: winston.format.combine(
        winston.format.uncolorize(),
        logFormat
      ),
    }),
  ],
});

export default logger;   // ✅ IMPORTANT