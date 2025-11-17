import Ally from "../models/Ally.js";
import OTP from "../models/Otp.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Generate OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Send OTP to email
export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: "Email is required" 
      });
    }

    // Generate OTP
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    await OTP.findOneAndUpdate(
      { email },
      { email, otp, expiresAt },
      { upsert: true, new: true }
    );

    // In production, send email here
    console.log(`OTP for ${email}: ${otp}`);

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      otp: otp // Remove this in production
    });

  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// Verify OTP and login/register
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    // Find OTP record
    const otpRecord = await OTP.findOne({ email, otp });
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }

    // Check if OTP expired
    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ email, otp });
      return res.status(400).json({
        success: false,
        message: "OTP expired"
      });
    }

    // Find or create ally
    let ally = await Ally.findOne({ email });
    const isNewUser = !ally;

    if (!ally) {
      ally = new Ally({ 
        email, 
        isVerified: true 
      });
      await ally.save();
    } else {
      ally.isVerified = true;
      await ally.save();
    }

    // Delete used OTP
    await OTP.deleteOne({ email, otp });

    // Generate JWT token
    const token = jwt.sign(
      { 
        allyId: ally._id, 
        email: ally.email 
      },
      process.env.JWT_SECRET || "allyseek-secret-key",
      { expiresIn: "30d" }
    );

    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      token,
      ally: {
        id: ally._id,
        email: ally.email,
        name: ally.name,
        phone: ally.phone,
        isVerified: ally.isVerified,
        profileCompleted: ally.profileCompleted,
        isNewUser: isNewUser
      }
    });

  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// Update ally profile
export const updateProfile = async (req, res) => {
  try {
    const allyId = req.ally.allyId;
    const profileData = req.body;

    const updatedAlly = await Ally.findByIdAndUpdate(
      allyId,
      { 
        ...profileData,
        profileCompleted: true 
      },
      { new: true }
    ).select("-__v");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      ally: updatedAlly
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// Get ally profile
export const getProfile = async (req, res) => {
  try {
    const allyId = req.ally.allyId;
    
    const ally = await Ally.findById(allyId).select("-__v");
    
    if (!ally) {
      return res.status(404).json({
        success: false,
        message: "Ally not found"
      });
    }

    res.status(200).json({
      success: true,
      ally
    });

  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};