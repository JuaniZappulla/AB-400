"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), sql = require("mssql");

for (const k of ["DB_SERVER", "DB_NAME", "DB_USER", "DB_PASSWORD"]) {
  if (!process.env[k]) { console.error(`Falta ${k} en el archivo .env (mira .env.example)`); process.exit(1); }
}
const config = {
  server: process.env.DB_SERVER, database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  options: { encrypt: process.env.DB_ENCRYPT !== "false", trustServerCertificate: process.env.DB_TRUST_CERT === "true" },
  pool: { max: 10 }
};
if (process.env.DB_INSTANCE) config.options.instanceName = process.env.DB_INSTANCE;
else config.port = Number(process.env.DB_PORT || 1433);

let ready = null;
/* Conecta una vez y crea las tablas que falten. Si falla, el próximo pedido vuelve a intentar. */
function db() {
  if (!ready) {
    ready = (async () => {
      const pool = await new sql.ConnectionPool(config).connect();
      const script = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
      for (const part of script.split(/^GO\s*$/m)) await pool.request().batch(part);
      return pool;
    })();
    ready.catch(() => { ready = null; });
  }
  return ready;
}
/* Consulta parametrizada: query("... WHERE id = @id", { id }) */
async function query(text, params = {}, tx) {
  const req = tx ? new sql.Request(tx) : (await db()).request();
  for (const [k, v] of Object.entries(params)) req.input(k, v);
  return (await req.query(text)).recordset;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}
function checkPassword(password, stored) {
  const [, salt, key] = stored.split("$");
  const expected = Buffer.from(key, "hex");
  return crypto.timingSafeEqual(crypto.scryptSync(password, Buffer.from(salt, "hex"), expected.length), expected);
}
const validUsername = u => typeof u === "string" && /^[A-Za-z0-9._@-]{3,60}$/.test(u);
const validPassword = p => typeof p === "string" && p.length >= 8 && p.length <= 200;

module.exports = { sql, db, query, hashPassword, checkPassword, validUsername, validPassword };
