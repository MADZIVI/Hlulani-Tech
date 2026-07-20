import "dotenv/config";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { UsersDB } from "../db";

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@honesttech.local";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";

  if (UsersDB.findByEmail(email)) {
    console.log(`Admin user ${email} already exists. Skipping.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  UsersDB.insert({
    id: uuid(),
    name: "Administrator",
    email,
    passwordHash,
    role: "admin",
    createdAt: now,
    updatedAt: now,
  });
  console.log(`Created admin user: ${email} / ${password}`);
  console.log("Log in and change this password immediately.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
