"use strict";
/* npm run crear-usuario -- usuario "Nombre Apellido" [--admin]   (si ya existe, cambia la contraseña y el rol) */
const readline = require("readline");
const { query, hashPassword, validUsername, validPassword } = require("./db");

const admin = process.argv.includes("--admin");
const [username, name] = process.argv.slice(2).filter(a => a !== "--admin");
if (!validUsername(username)) { console.error('Uso: npm run crear-usuario -- usuario "Nombre" [--admin]'); process.exit(1); }

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
rl.question("Contraseña (mínimo 8, no se muestra): ", async password => {
  rl.close();
  if (!validPassword(password)) { console.error("\nLa contraseña necesita al menos 8 caracteres."); process.exit(1); }
  try {
    await query(`IF EXISTS (SELECT 1 FROM ab400_users WHERE username = @u)
        UPDATE ab400_users SET password_hash = @p, is_admin = @a WHERE username = @u
      ELSE INSERT INTO ab400_users (username, name, password_hash, is_admin) VALUES (@u, @n, @p, @a)`,
      { u: username, n: name || username, p: hashPassword(password), a: admin });
    console.log(`\nListo: ${username}${admin ? " (administrador)" : ""}.`);
    process.exit(0);
  } catch (e) { console.error("\nNo se pudo guardar:", e.message); process.exit(1); }
});
rl._writeToOutput = () => {};
