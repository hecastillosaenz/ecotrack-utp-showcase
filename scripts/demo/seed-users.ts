import { randomBytes } from "node:crypto";
import { parseArgs } from "node:util";
import bcrypt from "bcryptjs";
import { client, db } from "../../db";
import { users } from "../../db/schema";
import { ACCOUNTS, SAMPLE_DATA_OWNER } from "../../lib/accounts";

const { values } = parseArgs({ options: { password: { type: "string" } } });
const password = values.password ?? randomBytes(9).toString("base64url");
const passwordHash = await bcrypt.hash(password, 10);

// La dueña de los datos de ejemplo recibe una contraseña al azar que nadie conoce.
const ownerHash = await bcrypt.hash(randomBytes(32).toString("base64url"), 10);

const created = await db
  .insert(users)
  .values([
    ...ACCOUNTS.map((a) => ({ email: a.email, fullName: a.name, role: a.role, passwordHash })),
    { email: SAMPLE_DATA_OWNER.email, fullName: SAMPLE_DATA_OWNER.name, role: SAMPLE_DATA_OWNER.role, passwordHash: ownerHash },
  ])
  .onConflictDoNothing({ target: users.email })
  .returning({ email: users.email });

console.log(`Cuentas creadas: ${created.map((u) => u.email).join(", ") || "ninguna (ya existían)"}.`);
if (created.length && !values.password) console.log(`Contraseña de las cuentas nuevas: ${password}`);
await client.end();
