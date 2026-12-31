"use strict";
/* Login y sincronización del avance. Sin API (GitHub Pages o archivo local) la web funciona igual, sin cuentas. */
(function () {
const $app = document.getElementById("app");
const SYNC = [".done", ".used", ".prefs", ".session2"];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const write = (k, v) => { try { v === null || v === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
const api = (path, method = "GET", body, keepalive) => fetch("api/" + path, {
  method, keepalive, credentials: "same-origin",
  headers: { "X-Requested-With": "ab400", ...(body ? { "Content-Type": "application/json" } : {}) },
  body: body ? JSON.stringify(body) : undefined
});
function startApp() { const s = document.createElement("script"); s.src = "app.js"; document.body.append(s); }
function message(title, text) { $app.innerHTML = `<div class="panel login"><h1>${esc(title)}</h1><p>${esc(text)}</p><button class="primary" onclick="location.reload()">Reintentar</button></div>`; }

async function boot() {
  if (location.protocol === "file:") return startApp();
  let res;
  try { res = await api("me"); } catch (e) { return startApp(); }
  const json = (res.headers.get("content-type") || "").includes("json");
  if (res.status === 404 || (res.ok && !json)) return startApp(); // sitio estático
  if (res.status === 401 && json) return login((await res.json()).registro);
  if (!res.ok) return message("No se puede entrar", "El servidor no pudo conectar con la base de datos. Avisa al administrador.");
  return enter((await res.json()).user);
}

function login(canRegister, registering = false) {
  document.getElementById("nav").hidden = true;
  $app.innerHTML = `<form class="panel login" id="login"><h1>${registering ? "Crear cuenta" : "Iniciar sesión"}</h1>
    <p>Entra para guardar tu avance.</p>
    ${registering ? `<label for="name">Nombre y apellido</label><input id="name" autocomplete="name" required>` : ""}
    <label for="username">Usuario</label><input id="username" autocomplete="username" required>
    <label for="password">Contraseña</label><input id="password" type="password" autocomplete="${registering ? "new-password" : "current-password"}" required>
    <p class="error" id="error" role="alert"></p>
    <button class="primary" type="submit">${registering ? "Crear cuenta" : "Entrar"}</button>
    ${canRegister ? `<button type="button" id="swap">${registering ? "Ya tengo cuenta" : "Crear una cuenta"}</button>` : ""}</form>`;
  const swap = document.getElementById("swap");
  if (swap) swap.onclick = () => login(canRegister, !registering);
  document.getElementById("login").onsubmit = async e => {
    e.preventDefault();
    const val = id => document.getElementById(id)?.value;
    const res = await api(registering ? "registro" : "login", "POST", { username: val("username").trim(), password: val("password"), name: val("name") });
    if (res.ok) return location.reload();
    document.getElementById("error").textContent = (await res.json().catch(() => ({}))).error || "No se pudo entrar.";
  };
}

async function enter(user) {
  const key = "ab400:u" + user.id;
  window.AB400_KEY = key;
  let timer = null;
  const state = () => Object.fromEntries(SYNC.map(k => [k, read(key + k, null)]));
  const push = async keepalive => {
    clearTimeout(timer); timer = null;
    const version = read(key + ".dirty", 0);
    try {
      const res = await api("progress", "PUT", { state: toServer(state()) }, keepalive);
      if (res.status === 401) return location.reload();
      if (res.ok && read(key + ".dirty", 0) === version) write(key + ".dirty", null);
    } catch (e) { /* sin red: queda pendiente */ }
  };
  const toServer = s => ({ done: s[".done"], used: s[".used"], prefs: s[".prefs"], session: s[".session2"] });
  const sendAttempts = async () => {
    for (const a of read(key + ".pending", [])) {
      try {
        const res = await api("attempts", "POST", a);
        if (!res.ok && res.status !== 400) return;
      } catch (e) { return; }
      write(key + ".pending", read(key + ".pending", []).filter(x => x.clientId !== a.clientId));
    }
  };

  // Primero sube lo que quedó sin enviar y después trae lo del servidor
  if (read(key + ".dirty", 0)) await push();
  await sendAttempts();
  const res = await api("progress");
  if (!res.ok) return message("No se pudo cargar tu avance", "Revisa la conexión e inténtalo de nuevo.");
  const data = await res.json();
  if (!read(key + ".dirty", 0) && data.state) {
    write(key + ".done", data.state.done); write(key + ".used", data.state.used);
    write(key + ".prefs", data.state.prefs); write(key + ".session2", data.state.session);
  }
  write(key + ".history", data.history.map(h => ({ ...h, date: new Date(h.date).toLocaleDateString("es") })));

  window.AB400_ON_SAVE = k => {
    if (!SYNC.includes(k)) return;
    write(key + ".dirty", Date.now());
    clearTimeout(timer); timer = setTimeout(push, 1500);
  };
  window.AB400_ON_FINISH = attempt => { write(key + ".pending", read(key + ".pending", []).concat(attempt)); sendAttempts(); };
  addEventListener("pagehide", () => { if (timer) push(true); });

  const nav = document.getElementById("nav");
  nav.insertAdjacentHTML("beforeend", `${user.admin ? `<a href="#equipo">Avance del equipo</a>` : ""}<span class="who">${esc(user.name)}</span><button id="logout">Salir</button>`);
  document.getElementById("logout").onclick = async () => {
    if (read(key + ".dirty", 0)) await push();
    await api("logout", "POST");
    if (!read(key + ".dirty", 0)) SYNC.concat(".history").forEach(k => write(key + k, null));
    location.hash = ""; location.reload();
  };
  if (user.admin) window.AB400_TEAM = team;
  startApp();
}

async function team($el) {
  $el.innerHTML = `<div class="panel"><h1>Avance del equipo</h1><p>Cargando…</p></div>`;
  const res = await api("admin/avance");
  if (location.hash !== "#equipo") return;
  if (!res.ok) { $el.innerHTML = `<div class="panel">No se pudo cargar el avance.</div>`; return; }
  const pct = v => v === null || v === undefined ? "—" : v + " %";
  const { users } = await res.json();
  $el.innerHTML = `<div class="panel"><h1>Avance del equipo</h1><p class="muted">D1 a D4: aciertos acumulados por dominio en todos sus simulacros y prácticas. Fichas: de 88.</p>
    <div class="scroll"><table><tr><th>Persona</th><th>Fichas</th><th>Intentos</th><th>Mejor</th><th>D1</th><th>D2</th><th>D3</th><th>D4</th><th>Último intento</th></tr>
    ${users.map(u => `<tr><td>${esc(u.name)}<br><span class="muted">${esc(u.username)}</span></td><td>${u.studied}</td><td>${u.attempts}</td><td>${pct(u.best)}</td>${[1, 2, 3, 4].map(d => `<td>${pct(u.domains[d])}</td>`).join("")}<td>${u.lastAt ? new Date(u.lastAt).toLocaleDateString("es") : "—"}</td></tr>`).join("")}</table></div></div>`;
}

boot();
})();
