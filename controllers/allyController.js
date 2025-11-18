import Ally from '../models/Ally.js';
import Otp from '../models/Otp.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Generate random OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Send OTP
export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if ally already exists
    const existingAlly = await Ally.findOne({ 'personalInfo.email': email });
    
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    await Otp.findOneAndUpdate(
      { email },
      { email, otp, expiresAt },
      { upsert: true, new: true }
    );

    // In production, integrate with SMS service here
    console.log(`OTP for ${email}: ${otp}`);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        email,
        // Remove this in production - only for development
        otp: process.env.NODE_ENV === 'development' ? otp : undefined
      }
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP'
    });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body; 

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    // Find the OTP
    const otpRecord = await Otp.findOne({ email, otp }); 

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Check if OTP is expired
    if (otpRecord.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Check if ally exists
    let ally = await Ally.findOne({ 'personalInfo.email': email });

    if (!ally) {
      // Create new ally with basic info - only email initially
      ally = new Ally({
        personalInfo: {
          email: email,
        },
        verification: {
          emailVerified: true
        }
      });
      await ally.save();
    } else {
      // Update verification status for existing ally
      ally.verification.emailVerified = true;
      await ally.save();
    }

    // Delete used OTP
    await Otp.deleteOne({ _id: otpRecord._id });

    // Generate token
    const token = generateToken(ally._id);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      data: {
        token,
        ally: {
          id: ally._id,
          email: ally.personalInfo.email,
          name: ally.personalInfo.name,
          phone: ally.personalInfo.phone,
          isProfileComplete: !!(ally.personalInfo.name && ally.personalInfo.phone && ally.personalInfo.password)
        }
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP'
    });
  }
};

// Update Profile
export const updateProfile = async (req, res) => {
  try {
    const allyId = req.ally._id;
    const updateData = req.body;

    // If password is being updated, handle separately
    if (updateData.password) {
      const ally = await Ally.findById(allyId);
      ally.personalInfo.password = updateData.password;
      await ally.save();
      
      delete updateData.password;
    }

    const updatedAlly = await Ally.findByIdAndUpdate(
      allyId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-personalInfo.password');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { ally: updatedAlly }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// Get Profile
export const getProfile = async (req, res) => {
  try {
    const ally = await Ally.findById(req.ally._id)
      .select('-personalInfo.password')
      .populate('workProfile.skills.skillId')
      .populate('pricingConfig.dynamicPricing.skillMultipliers.skillId');

    res.status(200).json({
      success: true,
      data: { ally }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
};

// Add Skill
export const addSkill = async (req, res) => {
  try {
    const { skillId, skillName, category, experienceLevel, certifications } = req.body;

    const ally = await Ally.findById(req.ally._id);
    
    // Check if skill already exists
    const existingSkill = ally.workProfile.skills.find(
      skill => skill.skillId.toString() === skillId
    );

    if (existingSkill) {
      return res.status(400).json({
        success: false,
        message: 'Skill already exists'
      });
    }

    ally.workProfile.skills.push({
      skillId,
      skillName,
      category,
      experienceLevel,
      certifications: certifications || []
    });

    await ally.save();

    res.status(200).json({
      success: true,
      message: 'Skill added successfully',
      data: { skills: ally.workProfile.skills }
    });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding skill'
    });
  }
};

// Add Asset
export const addAsset = async (req, res) => {
  try {
    const assetData = req.body;

    const ally = await Ally.findById(req.ally._id);
    
    ally.assets.push({
      ...assetData,
      assetId: new mongoose.Types.ObjectId()
    });

    await ally.save();

    res.status(200).json({
      success: true,
      message: 'Asset added successfully',
      data: { assets: ally.assets }
    });
  } catch (error) {
    console.error('Add asset error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding asset'
    });
  }
};

// Update Availability
export const updateAvailability = async (req, res) => {
  try {
    const { isAvailable, currentStatus, schedule } = req.body;

    const updateFields = {};
    if (isAvailable !== undefined) updateFields['workProfile.availability.isAvailable'] = isAvailable;
    if (currentStatus) updateFields['workProfile.availability.currentStatus'] = currentStatus;
    if (schedule) updateFields['workProfile.availability.schedule'] = schedule;

    updateFields['workProfile.availability.lastSeen'] = new Date();

    const ally = await Ally.findByIdAndUpdate(
      req.ally._id,
      { $set: updateFields },
      { new: true }
    ).select('-personalInfo.password');

    res.status(200).json({
      success: true,
      message: 'Availability updated successfully',
      data: { availability: ally.workProfile.availability }
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating availability'
    });
  }
};