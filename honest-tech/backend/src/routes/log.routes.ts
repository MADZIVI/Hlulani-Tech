import { Router } from "express";
import { LogsDB } from "../db";
import { requireAdmin, requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

// READ (list) - admins see everything, regular users see only their own runs
router.get("/", (req, res) => {
  const all = LogsDB.all();
  const logs = req.user!.role === "admin" ? all : all.filter((l) => l.userId === req.user!.id);
  res.json({ logs });
});

// READ (single)
router.get("/:id", (req, res) => {
  const log = LogsDB.findById(req.params.id);
  if (!log) return res.status(404).json({ message: "Log not found" });
  if (req.user!.role !== "admin" && log.userId !== req.user!.id) {
    return res.status(403).json({ message: "Not allowed to view this log" });
  }
  res.json({ log });
});

// UPDATE (e.g. annotate / relabel a log entry) - admin only
router.put("/:id", requireAdmin, (req, res) => {
  const { message } = req.body || {};
  const log = LogsDB.update(req.params.id, { message });
  if (!log) return res.status(404).json({ message: "Log not found" });
  res.json({ log });
});

// DELETE (single) - admin only
router.delete("/:id", requireAdmin, (req, res) => {
  LogsDB.remove(req.params.id);
  res.status(204).send();
});

// DELETE (clear all) - admin only
router.delete("/", requireAdmin, (_req, res) => {
  LogsDB.clear();
  res.status(204).send();
});

export default router;
