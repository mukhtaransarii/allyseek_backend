import express from "express";
import { 
  sendOtp, 
  verifyOtp, 
  updateProfile, 
  getProfile 
} from "../controllers/allyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

// Protected routes
router.put("/profile", protect, updateProfile);
router.get("/profile", protect, getProfile);

export default router;