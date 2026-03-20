import express from "express";
import {
  generateRecommendations,
  getRecommendation,
  getUserHistory,
} from "../controllers/recommendationController.js";

const router = express.Router();

router.post("/generate", generateRecommendations);
router.get("/history/:userId", getUserHistory);
router.get("/:analysisId", getRecommendation);

export default router;