import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

// Imoort Routes 
//import seekerRoutes from "./routes/seekerRoutes.js";
import allyRoutes from "./routes/allyRoutes.js";
//import bookingRoutes from "./routes/bookingRoutes.js";


dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
//app.use("/api/seeker", seekerRoutes);
app.use("/api/ally", allyRoutes);
//app.use("/api/booking", bookingRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
