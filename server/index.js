import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import userRoutes from "./routes/users.js";
import jobRoutes from "./routes/jobs.js";
import applicationRoutes from "./routes/applications.js";

dotenv.config();

const app = express();

// ── Middleware ──────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173" })); 
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

// ── Health check ────────────────────────────────────────────────
app.get("/", (req, res) => res.json({ message: "SkillBridge API running" }));

// ── Start ───────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
