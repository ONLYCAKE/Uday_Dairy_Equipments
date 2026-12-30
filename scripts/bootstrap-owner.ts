import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || process.argv[2] || "").trim().toLowerCase();
  const name = (process.env.ADMIN_BOOTSTRAP_NAME || process.argv[3] || "Uday Dairy Owner").trim();
  let password = process.env.ADMIN_BOOTSTRAP_PASSWORD || process.argv[4] || "";

  if (!email) {
    console.error("Usage: ADMIN_BOOTSTRAP_EMAIL=owner@example.com npm run owner:bootstrap");
    process.exit(1);
  }

  if (!password) {
    const rl = readline.createInterface({ input, output });
    password = await rl.question(`Enter password for owner (${email}) [min 10 chars]: `);
    rl.close();
  }

  if (password.length < 10) {
    console.error("Password must be at least 10 characters.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: UserRole.OWNER,
      active: true,
    },
    create: {
      email,
      name,
      passwordHash,
      role: UserRole.OWNER,
      active: true,
    },
  });

  console.log(`Owner account ready: ${user.email} (id: ${user.id})`);
}

main()
  .catch((err) => {
    console.error("Owner bootstrap failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
