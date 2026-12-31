"use strict";
const { query } = require("./db");
query("SELECT @@VERSION AS v, DB_NAME() AS d")
  .then(([r]) => { console.log(`Conectado a la base «${r.d}».\n${r.v.split("\n")[0]}\nTablas ab400_ listas.`); process.exit(0); })
  .catch(e => { console.error("No se pudo conectar:", e.message); process.exit(1); });
