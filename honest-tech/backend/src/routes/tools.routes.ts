import { Router } from "express";
import { spawn } from "child_process";
import path from "path";
import { v4 as uuid } from "uuid";
import { getTool, TOOLS } from "../utils/tools";
import { LogsDB } from "../db";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const SCRIPTS_DIR = path.join(__dirname, "..", "..", "scripts");
const PYTHON_BIN = process.env.PYTHON_BIN || "python3";
const ALLOW_REAL_CHANGES = (process.env.ALLOW_REAL_SYSTEM_CHANGES || "false").toLowerCase() === "true";

// GET /api/tools - list all 11 tools
router.get("/", (_req, res) => {
  res.json({ tools: TOOLS });
});

// POST /api/tools/:id/run - execute the matching python script
router.post("/:id/run", (req, res) => {
  const id = Number(req.params.id);
  const tool = getTool(id);
  if (!tool) return res.status(404).json({ message: "Unknown tool id" });

  if (tool.id === 11) {
    // Exit is purely a client-side session action.
    return res.json({ message: "Session ended." });
  }

  const scriptPath = path.join(SCRIPTS_DIR, tool.script);
  const args = [scriptPath, "--json"];
  if (!ALLOW_REAL_CHANGES) args.push("--dry-run");

  const startedAt = new Date().toISOString();
  const child = spawn(PYTHON_BIN, args, { cwd: SCRIPTS_DIR });

  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (d) => (stdout += d.toString()));
  child.stderr.on("data", (d) => (stderr += d.toString()));

  child.on("error", (err) => {
    const entry = LogsDB.insert({
      id: uuid(),
      userId: req.user!.id,
      userEmail: req.user!.email,
      toolId: tool.id,
      toolName: tool.name,
      status: "error",
      message: `Failed to launch script: ${err.message}`,
      createdAt: startedAt,
    });
    res.status(500).json({ message: "Failed to launch tool script", log: entry });
  });

  child.on("close", (code) => {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(stdout);
    } catch {
      parsed = { raw: stdout };
    }
    const status = code === 0 ? "success" : "error";
    const entry = LogsDB.insert({
      id: uuid(),
      userId: req.user!.id,
      userEmail: req.user!.email,
      toolId: tool.id,
      toolName: tool.name,
      status,
      message:
        status === "success"
          ? `${tool.name} completed successfully${ALLOW_REAL_CHANGES ? "" : " (dry run)"}`
          : `${tool.name} failed: ${stderr.slice(0, 500) || "unknown error"}`,
      detail: parsed,
      createdAt: startedAt,
    });
    res.status(status === "success" ? 200 : 500).json({ result: parsed, log: entry, dryRun: !ALLOW_REAL_CHANGES });
  });
});

export default router;
