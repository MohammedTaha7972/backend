import express from "express";
import { getAdvisors, getAdvisorById, updateAdvisorProfile } from "../controllers/advisorController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getAdvisors);
router.get("/:id", getAdvisorById);
router.put("/me", protect, restrictTo("advisor"), updateAdvisorProfile);

export default router;
