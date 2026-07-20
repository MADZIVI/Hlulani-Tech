import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { UsersDB } from "../db";
import { requireAuth } from "../middleware/auth";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "8h";

function sign(user: { id: string; email: string; role: "admin" | "user" }) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

function publicUser(u: ReturnType<typeof UsersDB.findById>) {
  if (!u) return u;
  const { passwordHash, ...rest } = u;
  return rest;
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required" });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  if (UsersDB.findByEmail(email)) {
    return res.status(409).json({ message: "An account with that email already exists" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  const user = UsersDB.insert({
    id: uuid(),
    name,
    email,
    passwordHash,
    role: "user", // new sign-ups are regular users; promote via admin panel
    createdAt: now,
    updatedAt: now,
  });
  const token = sign({ id: user.id, email: user.email, role: user.role });
  res.status(201).json({ token, user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }
  const user = UsersDB.findByEmail(email);
  if (!user) return res.status(401).json({ message: "Invalid email or password" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid email or password" });
  const token = sign({ id: user.id, email: user.email, role: user.role });
  res.json({ token, user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  const user = UsersDB.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
});

export default router;
