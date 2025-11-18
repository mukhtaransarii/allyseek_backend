import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

// Imoort Routes 
import allyRoutes from "./routes/allyRoutes.js";


dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/ally", allyRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({
    message: 'AllySeek Backend API',
    version: '1.0.0'
  });
});

// Handle undefined routes - FIXED: Use proper wildcard handling
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
