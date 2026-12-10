import { randomBytes } from "node:crypto";
import { parseArgs } from "node:util";
import bcrypt from "bcryptjs";
import { client, db } from "../db";
import { users } from "../db/schema";
import { INSTITUTIONAL_DOMAIN, isInstitutionalEmail } from "../lib/domain/email";
import { ROLES, type Role } from "../lib/permissions";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    role: { type: "string" },
    name: { type: "string" },
    password: { type: "string" },
  },
});
const { email, name, role = "student" } = values;

if (!email || !name || !ROLES.includes(role as Role) || !isInstitutionalEmail(email)) {
  console.error(
    `Uso: npm run user:create -- --email x@${INSTITUTIONAL_DOMAIN} --role ${ROLES.join("|")} --name "Nombre" [--password …]`,
  );
  process.exit(1);
}

const password = values.password ?? randomBytes(9).toString("base64url");
await db.insert(users).values({
  email: email.toLowerCase(),
  fullName: name,
  role: role as Role,
  passwordHash: await bcrypt.hash(password, 10),
});
console.log(`Creado ${email} (${role}).`);
if (!values.password) console.log(`Contraseña generada (no se vuelve a mostrar): ${password}`);
await client.end();
