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

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map(origin => origin.trim())
  : [];

// CORS middleware with logging and proper origin handling
app.use(cors({
  origin: function(origin, callback) {
    console.log("CORS Origin Check - Request origin:", origin);
    console.log("Allowed origins:", allowedOrigins);

    // Allow requests with no origin (like Postman, curl)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, origin);
    }

    callback(new Error(`CORS policy: Origin ${origin} not allowed`), false);
  },
  credentials: true,
}));

// Optional: extra origin check for refresh route (can comment this out if blocking)
app.use("/api/auth/refresh", (req, res, next) => {
  const origin = req.get("Origin");
  console.log("Refresh route origin:", origin);
  if (origin && !allowedOrigins.includes(origin)) {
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
