import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { getPayload } from "payload";
import { z } from "zod";
import { strongPasswordSchema } from "../src/lib/auth/passwordPolicy";
import config from "../src/payload.config";

const ownerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Owner name must be at least 2 characters.")
    .max(100),
  email: z.string().trim().toLowerCase().email("Valid owner email is required."),
  password: strongPasswordSchema,
});

async function promptCredentialsFromTty() {
  const rl = readline.createInterface({ input, output });
  try {
    const name = await rl.question("Owner full name: ");
    const email = await rl.question("Owner email address: ");
    const password = await rl.question(
      "Owner password (min 12 chars, upper/lower/number): "
    );
    return { name, email, password };
  } finally {
    rl.close();
  }
}

async function run() {
  const payload = await getPayload({ config });

  try {
    const existingOwners = await payload.count({
      collection: "users",
      where: { role: { equals: "OWNER" } },
      overrideAccess: true,
    });

    if (existingOwners.totalDocs > 0) {
      console.log(
        "Workspace OWNER already exists in talentwave_payload. Provisioning skipped."
      );
      return;
    }

    const fromEnv = {
      name: process.env.PROVISION_OWNER_NAME,
      email: process.env.PROVISION_OWNER_EMAIL,
      password: process.env.PROVISION_OWNER_PASSWORD,
    };

    const raw =
      fromEnv.name && fromEnv.email && fromEnv.password
        ? fromEnv
        : process.stdin.isTTY
          ? await promptCredentialsFromTty()
          : null;

    if (!raw) {
      console.error(
        "Missing PROVISION_OWNER_NAME, PROVISION_OWNER_EMAIL, and PROVISION_OWNER_PASSWORD environment variables in non-interactive mode."
      );
      process.exitCode = 1;
      return;
    }

    const parsed = ownerSchema.safeParse(raw);
    if (!parsed.success) {
      console.error(
        `Invalid owner provisioning details: ${parsed.error.issues[0]?.message}`
      );
      process.exitCode = 1;
      return;
    }

    const created = await payload.create({
      collection: "users",
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        role: "OWNER",
        isActive: true,
      },
      overrideAccess: true,
      context: {
        allowProvisionScript: true,
      },
    });

    console.log(`Initial OWNER provisioned cleanly (id: ${created.id}).`);
  } finally {
    await payload.destroy();
  }
}

run().catch((err) => {
  console.error("Failed to provision initial owner:", err);
  process.exit(1);
});
