import express from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

const allowedOrigin = process.env.FRONTEND_URL;

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));

app.use("/api/auth/refresh", (req, res, next) => {
  const origin = req.get("Origin");
  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({ msg: "Invalid origin" });
  }
  next();
});

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
  })
  .catch(err => console.log(err));
