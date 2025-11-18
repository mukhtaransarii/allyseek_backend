import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const certificationSchema = new mongoose.Schema({
  name: String,
  issuingAuthority: String,
  issueDate: Date,
  expiryDate: Date,
  documentUrl: String
});

const skillSchema = new mongoose.Schema({
  skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
  skillName: String,
  category: String,
  experienceLevel: { type: Number, min: 1, max: 5 },
  certifications: [certificationSchema]
});

const serviceAreaSchema = new mongoose.Schema({
  areaName: String,
  radius: Number,
  coordinates: {
    center: {
      lat: Number,
      lng: Number
    },
    polygon: [[Number]]
  }
});

const availabilitySlotSchema = new mongoose.Schema({
  start: String,
  end: String
});

const dailyScheduleSchema = new mongoose.Schema({
  day: String,
  slots: [availabilitySlotSchema]
});

const vehicleInfoSchema = new mongoose.Schema({
  type: String,
  model: String,
  year: Number,
  capacity: Number,
  features: [String],
  registration: String,
  insurance: {
    provider: String,
    policyNumber: String,
    expiryDate: Date,
    documentUrl: String
  },
  rcDocument: String
});

const equipmentInfoSchema = new mongoose.Schema({
  category: String,
  specifications: {
    type: Map,
    of: String
  },
  condition: String,
  maintenanceHistory: [{
    date: Date,
    serviceType: String,
    cost: Number,
    nextDue: Date
  }]
});

const assetSchema = new mongoose.Schema({
  assetId: mongoose.Schema.Types.ObjectId,
  assetType: String,
  vehicleInfo: vehicleInfoSchema,
  equipmentInfo: equipmentInfoSchema,
  status: { type: String, enum: ['active', 'maintenance', 'inactive'], default: 'active' },
  currentLocation: {
    lat: Number,
    lng: Number,
    address: String,
    timestamp: Date
  }
});

const skillMultiplierSchema = new mongoose.Schema({
  skillId: mongoose.Schema.Types.ObjectId,
  multiplier: { type: Number, default: 1.0 },
  minExperience: Number
});

const assetChargeSchema = new mongoose.Schema({
  assetId: mongoose.Schema.Types.ObjectId,
  baseCharge: Number,
  usageCharge: Number
});

const timeSlotMultiplierSchema = new mongoose.Schema({
  start: String,
  end: String,
  multiplier: Number
});

const timeMultiplierSchema = new mongoose.Schema({
  dayType: String,
  timeSlots: [timeSlotMultiplierSchema]
});

const areaMultiplierSchema = new mongoose.Schema({
  areaName: String,
  multiplier: Number
});

const dynamicPricingSchema = new mongoose.Schema({
  skillMultipliers: [skillMultiplierSchema],
  assetCharges: [assetChargeSchema],
  timeMultipliers: [timeMultiplierSchema],
  areaMultipliers: [areaMultiplierSchema]
});

const calculatedRatesSchema = new mongoose.Schema({
  perKmRate: Number,
  perMinuteRate: Number,
  baseFare: Number,
  minimumFare: Number
});

const pricingConfigSchema = new mongoose.Schema({
  baseTemplate: String,
  dynamicPricing: dynamicPricingSchema,
  calculatedRates: calculatedRatesSchema
});

const categoryRatingSchema = new mongoose.Schema({
  category: String,
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 }
});

const skillRatingSchema = new mongoose.Schema({
  skillId: mongoose.Schema.Types.ObjectId,
  rating: { type: Number, default: 0 },
  totalAssessments: { type: Number, default: 0 }
});

const performanceSchema = new mongoose.Schema({
  overallRating: { type: Number, default: 0 },
  totalTrips: { type: Number, default: 0 },
  completedTrips: { type: Number, default: 0 },
  cancellationRate: { type: Number, default: 0 },
  categoryRatings: [categoryRatingSchema],
  skillRatings: [skillRatingSchema]
});

const bankAccountSchema = new mongoose.Schema({
  accountNumber: String,
  ifscCode: String,
  accountHolder: String
});

const financialSchema = new mongoose.Schema({
  walletBalance: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  pendingPayouts: { type: Number, default: 0 },
  bankAccount: bankAccountSchema
});

const allySchema = new mongoose.Schema({
  // Personal & Login Information
  personalInfo: {
    name: { type: String },
    email: { type: String, unique: true },
    phone: { type: String, unique: true },
    password: { type: String },
    dateOfBirth: Date,
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    },
    governmentId: {
      type: String,
      number: String,
      documentUrl: String
    }
  },
  
  // Verification Status
  verification: {
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    profileVerified: { type: Boolean, default: false },
    documentVerified: { type: Boolean, default: false },
    verifiedBy: { type: String, enum: ['auto', 'admin', 'system'], default: 'system' },
    verificationDate: Date
  },
  
  // Work Configuration
  workProfile: {
    primaryWorkType: String,
    secondaryWorkTypes: [String],
    skills: [skillSchema],
    serviceAreas: [serviceAreaSchema],
    availability: {
      isAvailable: { type: Boolean, default: false },
      schedule: [dailyScheduleSchema],
      currentStatus: { type: String, enum: ['online', 'offline', 'busy', 'break'], default: 'offline' },
      lastSeen: { type: Date, default: Date.now }
    }
  },
  
  // Assets Management
  assets: [assetSchema],
  
  // Smart Pricing System
  pricingConfig: pricingConfigSchema,
  
  // Ratings & Performance
  performance: performanceSchema,
  
  // Financial Information
  financial: financialSchema,
  
  // System
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Hash password before saving
allySchema.pre('save', async function(next) {
  if (this.isModified('personalInfo.password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.personalInfo.password = await bcrypt.hash(this.personalInfo.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
allySchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.personalInfo.password);
};

export default mongoose.model('Ally', allySchema);