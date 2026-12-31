"use strict";
const path = require("path"), crypto = require("crypto"), express = require("express");
const { sql, db, query, hashPassword, checkPassword, validUsername, validPassword } = require("./db");

const app = express();
const DAYS = 30, COOKIE = "ab400_sid";
const registration = process.env.ALLOW_REGISTRATION !== "false";
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use("/api", express.json({ limit: "600kb" }));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  // Un formulario de otro sitio no puede enviar esta cabecera
  if (req.method !== "GET" && req.get("X-Requested-With") !== "ab400") return res.status(403).json({ error: "Pedido no permitido" });
  next();
});

const sha = t => crypto.createHash("sha256").update(t).digest("hex");
const cookieOf = req => (req.headers.cookie || "").split(";").map(c => c.trim().split("=")).find(c => c[0] === COOKIE)?.[1];
const setCookie = (req, res, value, maxAge) => res.cookie(COOKIE, value, {
  httpOnly: true, sameSite: "strict", path: "/", maxAge, secure: process.env.COOKIE_SECURE === "true" || req.secure
});
const publicUser = u => ({ id: u.id, username: u.username, name: u.name, admin: !!u.is_admin });

async function currentUser(req) {
  const token = cookieOf(req);
  if (!token) return null;
  const rows = await query(`SELECT u.id, u.username, u.name, u.is_admin FROM ab400_sessions s JOIN ab400_users u ON u.id = s.user_id
    WHERE s.token_hash = @h AND s.expires_at > SYSUTCDATETIME()`, { h: sha(token) });
  return rows[0] || null;
}
async function requireUser(req, res, next) {
  req.user = await currentUser(req);
  return req.user ? next() : res.status(401).json({ error: "Inicia sesión", registro: registration });
}
async function openSession(req, res, user) {
  const token = crypto.randomBytes(32).toString("base64url");
  await query(`DELETE FROM ab400_sessions WHERE expires_at < SYSUTCDATETIME();
    INSERT INTO ab400_sessions (token_hash, user_id, expires_at) VALUES (@h, @u, DATEADD(day, ${DAYS}, SYSUTCDATETIME()))`, { h: sha(token), u: user.id });
  setCookie(req, res, token, DAYS * 86400000);
  res.json({ user: publicUser(user) });
}

/* Freno a la adivinación de contraseñas: 10 fallos por usuario e IP cada 15 minutos */
const fails = new Map();
const blocked = key => { const f = fails.get(key); if (f && f.until < Date.now()) fails.delete(key); return (fails.get(key)?.n || 0) >= 10; };
const fail = key => { const f = fails.get(key) || { n: 0, until: Date.now() + 900000 }; f.n++; fails.set(key, f); };

app.get("/api/me", requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

app.post("/api/registro", async (req, res) => {
  if (!registration) return res.status(403).json({ error: "El registro está cerrado. Pide tu cuenta al administrador." });
  const { username, password } = req.body || {}, name = String(req.body?.name || "").trim().slice(0, 120);
  if (!validUsername(username)) return res.status(400).json({ error: "Usuario: de 3 a 60 letras, números, punto, guion o @." });
  if (!validPassword(password)) return res.status(400).json({ error: "La contraseña necesita al menos 8 caracteres." });
  try {
    const [user] = await query(`INSERT INTO ab400_users (username, name, password_hash) OUTPUT inserted.* VALUES (@u, @n, @p)`,
      { u: username, n: name || username, p: hashPassword(password) });
    await openSession(req, res, user);
  } catch (e) {
    if (e.number === 2627 || e.number === 2601) return res.status(409).json({ error: "Ese usuario ya existe." });
    throw e;
  }
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body || {}, key = `${req.ip}|${String(username).toLowerCase()}`;
  if (blocked(key)) return res.status(429).json({ error: "Demasiados intentos. Espera 15 minutos." });
  const [user] = validUsername(username) ? await query("SELECT * FROM ab400_users WHERE username = @u", { u: username }) : [];
  if (!user || typeof password !== "string" || password.length > 200 || !checkPassword(password, user.password_hash)) {
    fail(key);
    return res.status(401).json({ error: "Usuario o contraseña incorrectos." });
  }
  fails.delete(key);
  await openSession(req, res, user);
});

app.post("/api/logout", async (req, res) => {
  const token = cookieOf(req);
  if (token) await query("DELETE FROM ab400_sessions WHERE token_hash = @h", { h: sha(token) });
  setCookie(req, res, "", 0);
  res.json({ ok: true });
});

app.get("/api/progress", requireUser, async (req, res) => {
  const [row] = await query("SELECT state FROM ab400_progress WHERE user_id = @u", { u: req.user.id });
  const attempts = await query(`SELECT TOP 50 kind, points, max_points, created_at FROM ab400_attempts WHERE user_id = @u ORDER BY created_at DESC, id DESC`, { u: req.user.id });
  res.json({
    state: row ? JSON.parse(row.state) : null,
    history: attempts.reverse().map(a => ({ date: a.created_at, kind: a.kind, pct: Math.round(100 * a.points / a.max_points) }))
  });
});

app.put("/api/progress", requireUser, async (req, res) => {
  const state = req.body?.state;
  if (!state || typeof state !== "object") return res.status(400).json({ error: "Estado inválido" });
  await query(`MERGE ab400_progress WITH (HOLDLOCK) AS t USING (SELECT @u AS user_id) AS s ON t.user_id = s.user_id
    WHEN MATCHED THEN UPDATE SET state = @s, updated_at = SYSUTCDATETIME()
    WHEN NOT MATCHED THEN INSERT (user_id, state) VALUES (@u, @s);`, { u: req.user.id, s: JSON.stringify(state) });
  res.json({ ok: true });
});

app.post("/api/attempts", requireUser, async (req, res) => {
  const { clientId, kind, answers } = req.body || {};
  const int = n => Number.isInteger(n) && n >= 0 && n <= 50;
  const valid = typeof clientId === "string" && /^[\w-]{6,60}$/.test(clientId) && typeof kind === "string" && kind.length <= 100 &&
    Array.isArray(answers) && answers.length > 0 && answers.length <= 400 &&
    answers.every(a => a && /^Q\d{3,6}$/.test(a.id) && [1, 2, 3, 4].includes(a.d) && int(a.g) && int(a.m) && a.m > 0 && a.g <= a.m);
  if (!valid) return res.status(400).json({ error: "Resultado inválido" });
  const tx = new sql.Transaction(await db());
  await tx.begin();
  try {
    const [row] = await query(`INSERT INTO ab400_attempts (user_id, client_id, kind, points, max_points) OUTPUT inserted.id VALUES (@u, @c, @k, @p, @m)`,
      { u: req.user.id, c: clientId, k: kind, p: answers.reduce((n, a) => n + a.g, 0), m: answers.reduce((n, a) => n + a.m, 0) }, tx);
    for (const a of answers) await query(`INSERT INTO ab400_answers (attempt_id, question_id, domain, points, max_points) VALUES (@a, @q, @d, @p, @m)`,
      { a: row.id, q: a.id, d: a.d, p: a.g, m: a.m }, tx);
    await tx.commit();
  } catch (e) {
    await tx.rollback().catch(() => {});
    if (e.number !== 2627 && e.number !== 2601) throw e; // repetido: ya estaba guardado
  }
  res.json({ ok: true });
});

app.get("/api/admin/avance", requireUser, async (req, res) => {
  if (!req.user.is_admin) return res.status(403).json({ error: "Solo para administradores" });
  const users = await query(`SELECT u.id, u.username, u.name, p.state, COUNT(a.id) AS attempts, MAX(100.0 * a.points / a.max_points) AS best, MAX(a.created_at) AS last_at
    FROM ab400_users u LEFT JOIN ab400_progress p ON p.user_id = u.id LEFT JOIN ab400_attempts a ON a.user_id = u.id
    GROUP BY u.id, u.username, u.name, p.state ORDER BY u.name`);
  const domains = await query(`SELECT a.user_id, x.domain, SUM(x.points) AS points, SUM(x.max_points) AS max_points
    FROM ab400_answers x JOIN ab400_attempts a ON a.id = x.attempt_id GROUP BY a.user_id, x.domain`);
  res.json({ users: users.map(u => ({
    username: u.username, name: u.name, attempts: u.attempts, best: u.best === null ? null : Math.round(u.best), lastAt: u.last_at,
    studied: u.state ? Object.keys(JSON.parse(u.state).done || {}).length : 0,
    domains: Object.fromEntries(domains.filter(d => d.user_id === u.id).map(d => [d.domain, Math.round(100 * d.points / d.max_points)]))
  })) });
});

app.use("/api", (req, res) => res.status(404).json({ error: "No existe" }));
app.use(express.static(path.join(__dirname, "..", "web")));
app.use((err, req, res, next) => {
  console.error(err.message);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: "Error del servidor. Revisa la conexión con la base." });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Sitio en http://localhost:${port}`);
  db().then(() => console.log("Base de datos conectada.")).catch(e => console.error("No se pudo conectar a la base:", e.message));
});
