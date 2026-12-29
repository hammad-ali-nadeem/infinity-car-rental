
import { db } from "../src/prisma/db";

async function main() {
  console.log("Connecting to Neon...");

  const settings = await db.orm.public.BusinessSettings.all();

  console.log("Database connection successful!");
  console.log("Business settings records:", settings.length);
  console.log("Business settings:", settings);
}

main()
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
