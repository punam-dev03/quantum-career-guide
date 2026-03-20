import express from "express";
import { generateRoadmap } from "../services/roadmapService.js";

const router = express.Router();

router.post("/generate", (req, res) => {
  const { targetCareer, skillGaps, userLevel } = req.body;

  if (!targetCareer) {
    return res.status(400).json({
      success: false,
      error: "targetCareer is required",
    });
  }

  const roadmap = generateRoadmap(targetCareer, skillGaps, userLevel);

  res.json({
    success: true,
    data: roadmap,
  });
});

export default router;