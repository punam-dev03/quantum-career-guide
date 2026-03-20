import express from "express";
import {
  analyzeProfile,
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

const router = express.Router();

router.post("/analyze", analyzeProfile);
router.get("/:userId", getProfile);
router.patch("/:userId", updateProfile);

export default router;