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
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

const allowedOrigin = process.env.FRONTEND_URL;

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));

app.use("/api/auth/refresh", (req, res, next) => {
  const origin = req.get("Origin");
  if (origin !== allowedOrigin) {
    return res.status(403).json({ msg: "Invalid origin" });
  }
  next();
});


app.use("/api/auth", authRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(5000, () => console.log("✅ Backend running on port 5000"));
  })
  .catch(err => console.log(err));
