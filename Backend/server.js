import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import connectDB from "./src/config/database.js";
import logger from "./src/config/logger.js";

const PORT = process.env.PORT || 5000;

// Connect DB then start server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`🚀 Quantum AI Career Server running on port ${PORT}`);
      logger.info(`📊 Environment: ${process.env.NODE_ENV}`);
      logger.info(`🔗 ML Service: ${process.env.ML_SERVICE_URL}`);
    });
  })
  .catch((err) => {
    logger.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("⚠️ SIGTERM received, shutting down...");
  process.exit(0);
});