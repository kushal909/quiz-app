// controllers/authController.ts
import { Request, Response } from "express";
import User from "../models/User";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken";

export const registerUser = async (req: Request, res: Response) => {
  const { email, password,name,role } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ msg: "User exists" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        name,
      email,
      password: hashedPassword,role
    });
    res.json({
      _id: user._id,
      email: user.email,
      role:user.role,
      token: generateToken(user._id.toString())
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });
    res.json({
      _id: user._id,
      email: user.email,
      name:user.name,
      role:user.role,
      token: generateToken(user._id.toString())
    });
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
};