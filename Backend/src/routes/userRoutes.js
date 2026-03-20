import express from "express";

const router = express.Router();

// Placeholder for future auth/user management
router.get("/ping", (req, res) => {
  res.json({
    success: true,
    message: "Users service online",
  });
});

export default router;