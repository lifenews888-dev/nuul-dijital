/**
 * Set (or reset) an admin password directly in the database — no email needed.
 *
 * Usage:
 *   npm run admin:set-password -- admin@nuul.digital          # DB from .env
 *   npm run admin:set-password -- admin@nuul.digital --prod   # DB from .env.production.local
 *
 * The password is typed at a hidden prompt (never passed on the command line,
 * so it stays out of shell history). The user is created as SUPER_ADMIN if it
 * does not exist; an existing USER account with that email is promoted.
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const MIN_LENGTH = 10;
const STAFF = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"];

function readEnvFile(file: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return out;
}

function promptHidden(question: string): Promise<string> {
  return new Promise((resolvePrompt) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    let value = "";
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch: string) => {
      for (const c of ch) {
        if (c === "\r" || c === "\n") {
          stdin.setRawMode?.(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          return resolvePrompt(value);
        }
        if (c === "\u0003") process.exit(130); // Ctrl+C
        if (c === "\u007f" || c === "\b") value = value.slice(0, -1);
        else value += c;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const args = process.argv.slice(2);
  const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
  const prod = args.includes("--prod");

  if (!email || !email.includes("@")) {
    console.error("Хэрэглээ: npm run admin:set-password -- <имэйл> [--prod]");
    process.exit(1);
  }

  let url = process.env.DATABASE_URL;
  if (prod) {
    const file = resolve(process.cwd(), ".env.production.local");
    if (!existsSync(file)) {
      console.error("❌ .env.production.local олдсонгүй. Эхлээд: vercel env pull .env.production.local --environment=production");
      process.exit(1);
    }
    url = readEnvFile(file).DATABASE_URL;
  }
  if (!url) {
    console.error("❌ DATABASE_URL тохируулагдаагүй байна.");
    process.exit(1);
  }

  const host = (() => {
    try {
      return new URL(url).host;
    } catch {
      return "(тодорхойгүй)";
    }
  })();
  console.log(`Өгөгдлийн сан: ${host}${prod ? "  [PRODUCTION]" : ""}`);
  console.log(`Админ: ${email}`);

  const password = await promptHidden("Шинэ нууц үг: ");
  const confirm = await promptHidden("Нууц үг давтах: ");
  if (password.length < MIN_LENGTH) {
    console.error(`❌ Нууц үг дор хаяж ${MIN_LENGTH} тэмдэгт байх ёстой.`);
    process.exit(1);
  }
  if (password !== confirm) {
    console.error("❌ Хоёр нууц үг таарахгүй байна.");
    process.exit(1);
  }

  const db = new PrismaClient({ datasources: { db: { url } } });
  try {
    const passwordHash = await hashPassword(password);
    const existing = await db.user.findUnique({ where: { email } });
    const role = existing && STAFF.includes(existing.role) ? existing.role : "SUPER_ADMIN";
    await db.user.upsert({
      where: { email },
      update: { passwordHash, role, active: true },
      create: { email, name: "Super Admin", role: "SUPER_ADMIN", passwordHash },
    });
    console.log(`✅ ${email} (${role}) нууц үг шинэчлэгдлээ. /admin/login хуудсаар нэвтэрнэ үү.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error("❌", e instanceof Error ? e.message : e);
  process.exit(1);
});
