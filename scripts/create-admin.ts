import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/prisma/db";

async function main() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required.");
  }

  if (password.length < 12) {
    throw new Error("Admin password must be at least 12 characters long.");
  }

  const existingUser = await db.orm.public.User
    .where({ email })
    .first();

  if (existingUser) {
    throw new Error(`An account already exists for ${email}. No changes made.`);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await db.orm.public.User.create({
    name,
    email,
    passwordHash,
    role: "ADMIN",
    isActive: true,
  });

  console.log("Admin account created successfully.");
  console.log("Admin ID:", admin.id);
  console.log("Admin email:", admin.email);
}

main()
  .catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });