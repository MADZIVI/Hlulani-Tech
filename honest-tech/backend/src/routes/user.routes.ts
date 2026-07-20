import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { UsersDB } from "../db";
import { requireAdmin, requireAuth } from "../middleware/auth";

const router = Router();

function publicUser(u: any) {
  if (!u) return u;
  const { passwordHash, ...rest } = u;
  return rest;
}

// All routes below require a logged-in admin.
router.use(requireAuth, requireAdmin);

// READ (list)
router.get("/", (_req, res) => {
  res.json({ users: UsersDB.all().map(publicUser) });
});

// READ (single)
router.get("/:id", (req, res) => {
  const user = UsersDB.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
});

// CREATE
router.post("/", async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required" });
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
    role: role === "admin" ? "admin" : "user",
    createdAt: now,
    updatedAt: now,
  });
  res.status(201).json({ user: publicUser(user) });
});

// UPDATE
router.put("/:id", async (req, res) => {
  const { name, email, password, role } = req.body || {};
  const patch: any = {};
  if (name) patch.name = name;
  if (email) patch.email = email;
  if (role) patch.role = role === "admin" ? "admin" : "user";
  if (password) patch.passwordHash = await bcrypt.hash(password, 10);
  const user = UsersDB.update(req.params.id, patch);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
});

// DELETE
router.delete("/:id", (req, res) => {
  if (req.user!.id === req.params.id) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }
  UsersDB.remove(req.params.id);
  res.status(204).send();
});

export default router;
