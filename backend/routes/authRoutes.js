import express from "express";
import { register, login, refreshToken, logout } from "../controllers/authController.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/refresh", refreshToken);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.get("/protected", verifyToken, (req, res) => {
  res.json({ msg: "You accessed a protected route!" });
});

export default router;
