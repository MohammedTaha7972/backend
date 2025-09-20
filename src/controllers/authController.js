import User from "../models/User.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { generateToken } from "../utils/jwt.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, expertise, ratePerHour, bio } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, error: "Email already in use" });

    const hashed = await hashPassword(password);
    const user = await User.create({ name, email, password: hashed, role: role || "user", expertise, ratePerHour, bio });

    const token = generateToken(user);
    res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, error: "Invalid credentials" });

    const ok = await comparePassword(password, user.password);
    if (!ok) return res.status(400).json({ success: false, error: "Invalid credentials" });

    const token = generateToken(user);
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    next(err);
  }
};
