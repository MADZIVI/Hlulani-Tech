export interface ToolDef {
  id: number;
  name: string;
  description: string;
  script: string; // filename inside backend/scripts
  advanced?: boolean;
}

// The 11 system management tools. "Exit" (#11) is a client-side action
// (closes the dashboard session) and has no server-side script.
export const TOOLS: ToolDef[] = [
  {
    id: 1,
    name: "System Deep Clean",
    description: "Deep clean of logs, temp files, cache and GPU shader/cache data.",
    script: "deep_clean.py",
  },
  {
    id: 2,
    name: "Quick System Clean",
    description: "Essential cleanup only - fast pass over the most common junk locations.",
    script: "quick_clean.py",
  },
  {
    id: 3,
    name: "Performance Optimization Suite",
    description: "Advanced multi-stage optimization pass (CPU, memory, disk, startup items).",
    script: "performance_optimize.py",
    advanced: true,
  },
  {
    id: 4,
    name: "Memory & CPU Optimization",
    description: "Reports memory/CPU pressure and trims idle background processes where safe.",
    script: "memory_cpu_optimize.py",
  },
  {
    id: 5,
    name: "Network Performance Boost",
    description: "Flushes DNS cache and reports network/adapter health.",
    script: "network_boost.py",
  },
  {
    id: 6,
    name: "Visual Effects Optimization",
    description: "Suggests/applies a leaner visual-effects profile for better performance.",
    script: "visual_effects.py",
  },
  {
    id: 7,
    name: "Registry Performance Tweaks",
    description: "Applies safe, reversible performance-oriented registry tweaks (Windows only).",
    script: "registry_tweaks.py",
  },
  {
    id: 8,
    name: "Restore All Settings to Default",
    description: "Reverts anything Honest Tech has changed back to OS defaults.",
    script: "restore_defaults.py",
  },
  {
    id: 9,
    name: "System Health Check",
    description: "Full diagnostic pass: CPU, memory, disk, battery, uptime, running processes.",
    script: "health_check.py",
  },
  {
    id: 10,
    name: "View Current System Status",
    description: "Snapshot of live CPU, memory, disk and network usage.",
    script: "system_status.py",
  },
  {
    id: 11,
    name: "Exit",
    description: "End the current Honest Tech session.",
    script: "",
  },
];

export function getTool(id: number) {
  return TOOLS.find((t) => t.id === id);
}
