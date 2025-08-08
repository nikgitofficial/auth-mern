import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createAccessToken, createRefreshToken } from "../utils/tokenUtils.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ username, email, password: hashedPassword });

    res.status(201).json({ msg: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const accessToken = createAccessToken({ id: user._id });
    const refreshToken = createRefreshToken({ id: user._id });

    // Save refresh token in DB
    user.refreshTokens.push(refreshToken);
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken, user: { id: user._id, username: user.username, email: user.email } });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ msg: "No refresh token" });

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    // Check if refresh token exists in DB
    if (!user.refreshTokens.includes(token)) {
      return res.status(403).json({ msg: "Refresh token revoked" });
    }

    // Token is valid, rotate refresh token:
    // 1. Remove old refresh token
    user.refreshTokens = user.refreshTokens.filter(t => t !== token);

    // 2. Generate new refresh token and access token
    const newRefreshToken = createRefreshToken({ id: user._id });
    const accessToken = createAccessToken({ id: user._id });

    // 3. Save new refresh token
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    // 4. Set new refresh token cookie
  res.cookie("refreshToken", refreshToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",  // true in prod, false in dev
  sameSite: "none", // THIS IS THE KEY: allow cross-site cookies
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});


    res.json({ accessToken, user: { id: user._id, username: user.username, email: user.email } });
  } catch (err) {
    return res.status(403).json({ msg: "Invalid refresh token" });
  }
};


export const logout = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(400).json({ msg: "No refresh token" });

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);

    if (user) {
      user.refreshTokens = user.refreshTokens.filter(t => t !== token);
      await user.save();
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict"
    });

    res.json({ msg: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

