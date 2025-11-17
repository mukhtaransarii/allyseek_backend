import mongoose from "mongoose";

const allySchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  phone: String,
  name: String,
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  profileCompleted: { 
    type: Boolean, 
    default: false 
  },
  
  // Work Information
  workType: {
    type: String,
    enum: ["ride_service", "delivery", "mechanic", "cleaner", "other"]
  },
  vehicleType: {
    type: String,
    enum: ["car", "bike", "scooter", "cycle", "none"]
  },
  skills: [String],
  
  // Vehicle Information
  vehicleInfo: {
    model: String,
    year: String,
    capacity: Number,
    ac: Boolean,
    registration: String
  },
  
  // Pricing
  pricing: {
    baseFare: Number,
    perKmRate: Number,
    perMinuteRate: Number,
    waitingCharges: Number,
    nightCharges: Number
  },
  
  // Profile Stats
  rating: { 
    type: Number, 
    default: 0 
  },
  trips: { 
    type: Number, 
    default: 0 
  },
  reviews: { 
    type: Number, 
    default: 0 
  },
  availability: { 
    type: Boolean, 
    default: true 
  },
  responseTime: String,
  verified: { 
    type: Boolean, 
    default: false 
  },
  
  // Location
  latitude: Number,
  longitude: Number,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Ally", allySchema);