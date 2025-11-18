import express from "express";
import { 
  sendOtp, 
  verifyOtp, 
  updateProfile, 
  getProfile,
  addSkill,
  addAsset,
  updateAvailability
} from "../controllers/allyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

// Protected routes
router.put("/profile", protect, updateProfile);
router.get("/profile", protect, getProfile);
router.post("/skills", protect, addSkill);
router.post("/assets", protect, addAsset);
router.put("/availability", protect, updateAvailability);

export default router;