import fs from "fs";
import path from "path";

// Lightweight file-backed JSON "database". Good enough for a self-contained
// system-management tool; swap for Postgres/Mongo later by re-implementing
// this module's exported functions with the same signatures.

const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const LOGS_FILE = path.join(DATA_DIR, "logs.json");

function ensureFile(file: string, initial: unknown) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(initial, null, 2));
}

ensureFile(USERS_FILE, []);
ensureFile(LOGS_FILE, []);

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}

function writeJson<T>(file: string, data: T) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  userEmail: string;
  toolId: number;
  toolName: string;
  status: "success" | "error" | "running";
  message: string;
  detail?: unknown;
  createdAt: string;
}

export const UsersDB = {
  all(): User[] {
    return readJson<User[]>(USERS_FILE);
  },
  save(users: User[]) {
    writeJson(USERS_FILE, users);
  },
  findByEmail(email: string): User | undefined {
    return this.all().find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  findById(id: string): User | undefined {
    return this.all().find((u) => u.id === id);
  },
  insert(user: User) {
    const users = this.all();
    users.push(user);
    this.save(users);
    return user;
  },
  update(id: string, patch: Partial<User>) {
    const users = this.all();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    users[idx] = { ...users[idx], ...patch, updatedAt: new Date().toISOString() };
    this.save(users);
    return users[idx];
  },
  remove(id: string) {
    const users = this.all().filter((u) => u.id !== id);
    this.save(users);
  },
};

export const LogsDB = {
  all(): LogEntry[] {
    return readJson<LogEntry[]>(LOGS_FILE);
  },
  save(logs: LogEntry[]) {
    writeJson(LOGS_FILE, logs);
  },
  insert(entry: LogEntry) {
    const logs = this.all();
    logs.unshift(entry); // newest first
    this.save(logs);
    return entry;
  },
  findById(id: string) {
    return this.all().find((l) => l.id === id);
  },
  update(id: string, patch: Partial<LogEntry>) {
    const logs = this.all();
    const idx = logs.findIndex((l) => l.id === id);
    if (idx === -1) return undefined;
    logs[idx] = { ...logs[idx], ...patch };
    this.save(logs);
    return logs[idx];
  },
  remove(id: string) {
    const logs = this.all().filter((l) => l.id !== id);
    this.save(logs);
  },
  clear() {
    this.save([]);
  },
};
