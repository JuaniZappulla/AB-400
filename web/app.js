"use strict";
(function () {
const $app = document.getElementById("app"), $modal = document.getElementById("modal");
const QS = window.QUESTIONS, BY = Object.fromEntries(QS.map(q => [q.id, q]));
const DOM = window.STUDY.map(d => ({ id: d.id, name: d.name, weight: d.weight }));
const QUOTA = { 1: 9, 2: 14, 3: 20, 4: 7 }, MINUTES = 100;
const KEY = "ab400";

const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
};
let done = store.get(".done", {}), history_ = store.get(".history", []), S = store.get(".session", null);
if (S && S.order.some(o => !BY[o.id])) S = null;
let tick = null, caseTab = 0, picked = null, query = "";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const unitUrl = ref => { const [m, u] = ref.split("/"); return `https://learn.microsoft.com/es-es/training/modules/${window.MODULES[m]}/${u}`; };
const save = () => store.set(".session", S);

/* ───── Inicio ───── */
function skillKeys(d) { const k = []; d.groups.forEach((g, gi) => g.items.forEach((_, i) => k.push(`${d.id}.${gi}.${i}`))); return k; }
function progress(d) { const k = skillKeys(d); return [k.filter(x => done[x]).length, k.length]; }

function home() {
  $app.innerHTML = `
  <div class="hero"><h1>Preparación para el examen AB-400</h1>
    <p>Microsoft Certified: Power Platform Developer Associate. Material de estudio y simulador en español. No es un producto de Microsoft y las preguntas no son las del examen real.</p>
    <div class="row"><a class="btn primary" href="#simulador">${S && !S.finished ? "Continuar la sesión abierta" : "Practicar examen"}</a><a class="btn" href="#estudio">Estudiar</a></div></div>
  <div class="grid">${window.STUDY.map(d => { const [a, b] = progress(d); return `<div class="panel"><h3>${d.id}. ${esc(d.name)}</h3>
    <p class="muted">Peso en el examen: ${d.weight}</p><div class="meter"><i style="width:${100 * a / b}%"></i></div>
    <p class="muted">${a} de ${b} habilidades estudiadas</p></div>`; }).join("")}</div>
  <div class="panel"><h2>El examen real</h2><div class="scroll"><table>
    <tr><th>Duración</th><td>100 minutos para exámenes de nivel Associate sin laboratorios (120 si los incluye)</td></tr>
    <tr><th>Preguntas</th><td>Normalmente entre 40 y 60</td></tr>
    <tr><th>Puntaje para aprobar</th><td>700 (puntaje escalado, no equivale a un 70 %)</td></tr>
    <tr><th>Consultas</th><td>En exámenes Associate se puede abrir Microsoft Learn; el reloj sigue corriendo</td></tr></table></div></div>
  <div class="panel"><h2>Fuentes oficiales</h2><ul>
    <li><a href="https://learn.microsoft.com/es-es/credentials/certifications/resources/study-guides/ab-400" target="_blank" rel="noopener">Guía de estudio del examen</a> (la versión en inglés se actualiza primero)</li>
    <li><a href="https://learn.microsoft.com/es-es/training/courses/ab-400t00" target="_blank" rel="noopener">Curso oficial AB-400T00</a></li>
    <li><a href="https://aka.ms/examdemo" target="_blank" rel="noopener">Sandbox de la interfaz del examen</a></li>
    <li><a href="https://learn.microsoft.com/es-es/credentials/support/exam-duration-exam-experience" target="_blank" rel="noopener">Duración y experiencia del examen</a></li></ul></div>
  ${history_.length ? `<div class="panel"><h2>Tus simulacros</h2><div class="scroll"><table><tr><th>Fecha</th><th>Tipo</th><th>Aciertos</th></tr>${history_.slice(-10).reverse().map(h => `<tr><td>${esc(h.date)}</td><td>${esc(h.kind)}</td><td>${h.pct} %</td></tr>`).join("")}</table></div></div>` : ""}`;
}

/* ───── Estudio ───── */
function study() {
  const side = window.STUDY.map(d => `<h4>${d.id}. ${esc(d.name)}</h4>${d.groups.map((g, gi) => `<button data-jump="g${d.id}-${gi}">${esc(g.name)}</button>`).join("")}`).join("");
  $app.innerHTML = `<div class="docs"><aside class="side" aria-label="Índice">${side}</aside><div><div class="panel"><h1>Estudiar</h1>
    <p>88 habilidades de la guía oficial. Lee la ficha, abre la unidad de Microsoft Learn y marca la casilla cuando puedas explicarlo y aplicarlo a un caso.</p>
    <label for="search" class="muted">Buscar en las fichas</label><br><input id="search" type="search" value="${esc(query)}" placeholder="Ej.: variables de entorno"></div><div id="cards"></div></div></div>`;
  const draw = () => {
    const t = query.trim().toLowerCase();
    document.getElementById("cards").innerHTML = window.STUDY.map(d => {
      const [a, b] = progress(d);
      const groups = d.groups.map((g, gi) => {
        const rows = g.items.map((it, i) => {
          if (t && !(it[0] + " " + it[1] + " " + g.name).toLowerCase().includes(t)) return "";
          const k = `${d.id}.${gi}.${i}`;
          return `<div class="skill"><input type="checkbox" id="k${k}" data-skill="${k}" ${done[k] ? "checked" : ""} aria-label="Estudiado: ${esc(it[0])}">
            <div><strong>${esc(it[0])}</strong><p>${esc(it[1])}</p><a href="${unitUrl(it[2])}" target="_blank" rel="noopener">Abrir la unidad en Microsoft Learn</a></div></div>`;
        }).join("");
        return rows ? `<h3 id="g${d.id}-${gi}" style="margin-top:22px">${esc(g.name)}</h3>${rows}` : "";
      }).join("");
      return groups ? `<section class="panel"><div class="row spread"><h2>${d.id}. ${esc(d.name)}</h2><span class="pill">${d.weight} · <span data-count="${d.id}">${a}/${b}</span></span></div>${groups}</section>` : "";
    }).join("") || `<div class="panel">No hay fichas que coincidan con la búsqueda.</div>`;
  };
  draw();
  document.getElementById("search").addEventListener("input", e => { query = e.target.value; draw(); });
  document.getElementById("cards").addEventListener("change", e => {
    const k = e.target.dataset.skill; if (!k) return;
    if (e.target.checked) done[k] = 1; else delete done[k];
    store.set(".done", done);
    const d = window.STUDY.find(x => x.id == k[0]), [a, b] = progress(d);
    document.querySelector(`[data-count="${d.id}"]`).textContent = `${a}/${b}`;
  });
}

/* ───── Construcción de sesiones ───── */
function instance(q) {
  const o = { id: q.id };
  if (q.t === "single") o.opts = shuffle(q.opts);
  if (q.t === "multi") o.opts = shuffle(q.ok.concat(q.bad));
  if (q.t === "order") o.opts = shuffle(q.steps.concat(q.bad));
  if (q.t === "match") o.opts = shuffle(q.pairs.map(p => p[1]).concat(q.extraOpts));
  if (q.t === "code") o.blanks = q.blanks.map(b => shuffle(b));
  return o;
}
function startExam() {
  const cases = QS.filter(q => q.cs), series = QS.filter(q => q.series);
  const rest = [];
  for (const d of [1, 2, 3, 4]) {
    const fixed = cases.concat(series).filter(q => q.d === d).length;
    rest.push(...shuffle(QS.filter(q => q.d === d && !q.cs && !q.series)).slice(0, QUOTA[d] - fixed));
  }
  const order = cases.map(q => ({ ...instance(q), sec: "Caso práctico" }))
    .concat(shuffle(rest).map(q => ({ ...instance(q), sec: "Preguntas generales" })))
    .concat(series.map(q => ({ ...instance(q), sec: "Serie Sí/No" })));
  begin({ kind: "Examen", order, endsAt: Date.now() + MINUTES * 60000 });
}
function startPractice(domain, count) {
  const pool = QS.filter(q => !q.series && (domain === "all" || q.d === +domain));
  const order = shuffle(pool).slice(0, count || pool.length).map(q => ({ ...instance(q), sec: "Práctica" }));
  begin({ kind: domain === "all" ? "Práctica: todos" : "Práctica: dominio " + domain, order, practice: true });
}
function begin(cfg) {
  S = { ...cfg, i: 0, ans: {}, mark: {}, notes: {}, seen: {}, locked: {}, checked: {}, screen: "q", finished: false };
  caseTab = 0; save(); render();
}

/* ───── Puntuación ───── */
function score(q, a) {
  if (q.t === "single") return [a === q.opts[0] ? 1 : 0, 1];
  if (q.t === "multi") return [a && a.length === q.ok.length && q.ok.every(x => a.includes(x)) ? 1 : 0, 1];
  if (q.t === "order") return [a && a.join("|") === q.steps.join("|") ? 1 : 0, 1];
  if (q.t === "yn") return [a === q.yes ? 1 : 0, 1];
  const rows = q.t === "match" ? q.pairs.map(p => p[1]) : q.t === "hot" ? q.rows.map(r => r[1]) : q.blanks.map(b => b[0]);
  return [rows.filter((v, i) => a && a[i] === v).length, rows.length];
}
function complete(q, a) {
  if (a === undefined) return false;
  if (q.t === "multi") return a.length === q.ok.length;
  if (q.t === "order") return a.length === q.steps.length;
  if (q.t === "match" || q.t === "hot") return Object.keys(a).length === (q.pairs || q.rows).length;
  if (q.t === "code") return Object.keys(a).length === q.blanks.length;
  return true;
}

/* ───── Vista de una pregunta ───── */
function body(o, a, reveal) {
  const q = BY[o.id], dis = reveal ? "disabled" : "";
  const stem = `<p class="stem">${esc(q.q)}</p>`;
  if (q.t === "single" || q.t === "multi" || q.t === "yn") {
    const multi = q.t === "multi", opts = q.t === "yn" ? [true, false] : o.opts;
    const isOk = v => q.t === "yn" ? v === q.yes : multi ? q.ok.includes(v) : v === q.opts[0];
    return stem + (multi ? `<p class="muted">Elige ${q.ok.length}.</p>` : "") + opts.map((v, i) => {
      const on = multi ? (a || []).includes(v) : a === v;
      const cls = reveal ? (isOk(v) ? "ok" : on ? "no" : "") : "";
      return `<label class="opt ${cls}"><input type="${multi ? "checkbox" : "radio"}" name="o" id="o${i}" data-opt="${i}" ${on ? "checked" : ""} ${dis}><span>${q.t === "yn" ? (v ? "Sí" : "No") : esc(v)}</span></label>`;
    }).join("");
  }
  if (q.t === "hot") return stem + `<div class="scroll"><table><tr><th>Afirmación</th><th>Sí</th><th>No</th></tr>${q.rows.map((r, i) =>
    `<tr><td>${esc(r[0])}${reveal ? ` <span class="pill ${a && a[i] === r[1] ? "good" : "bad"}">Correcto: ${r[1] ? "Sí" : "No"}</span>` : ""}</td>${[true, false].map(v =>
      `<td><input type="radio" name="h${i}" id="h${i}${v}" data-hot="${i}" data-v="${v}" aria-label="${v ? "Sí" : "No"}" ${a && a[i] === v ? "checked" : ""} ${dis}></td>`).join("")}</tr>`).join("")}</table></div>`;
  if (q.t === "code") {
    let code = esc(q.code);
    o.blanks.forEach((opts, i) => {
      code = code.replace(`{${i}}`, `<select id="c${i}" data-blank="${i}" aria-label="Hueco ${i + 1}" ${dis}><option value="">▼ elegir</option>${opts.map(v => `<option ${a && a[i] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`);
    });
    return stem + `<pre>${code}</pre>` + (reveal ? `<p class="muted">Correcto: ${q.blanks.map((b, i) => `${i + 1}) <code>${esc(b[0])}</code>`).join(" · ")}</p>` : "");
  }
  if (q.t === "order") {
    const chosen = a || [], free = o.opts.filter(v => !chosen.includes(v));
    return stem + `<p class="muted">Arrastra o pulsa los ${q.steps.length} pasos correctos y ordénalos. No todos se usan.</p><div class="cols">
      <div><h3>Acciones</h3><div class="zone" data-drop="free">${free.map(v => `<button class="chip" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}" data-add ${dis}>${esc(v)}</button>`).join("")}</div></div>
      <div><h3>Tu respuesta</h3><div class="zone" data-drop="ans">${chosen.map((v, i) => `<div class="chip" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}"><span>${i + 1}. ${esc(v)}</span>${reveal ? "" :
        `<span class="row" style="flex-wrap:nowrap"><button data-move="-1" data-pos="${i}" aria-label="Subir" ${i ? "" : "disabled"}>↑</button><button data-move="1" data-pos="${i}" aria-label="Bajar" ${i < chosen.length - 1 ? "" : "disabled"}>↓</button><button data-del="${i}" aria-label="Quitar">×</button></span>`}</div>`).join("")}</div></div></div>`
      + (reveal ? `<p class="muted">Orden correcto: ${q.steps.map((s, i) => `${i + 1}) ${esc(s)}`).join(" → ")}</p>` : "");
  }
  const used = Object.values(a || {});
  const chip = v => `<button class="chip ${picked === o.opts.indexOf(v) ? "sel" : ""}" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}" data-pick ${dis}>${esc(v)}</button>`;
  return stem + `<p class="muted">Arrastra cada opción a su lugar, o púlsala y luego pulsa el destino.</p>
    <div class="zone" style="flex-direction:row;flex-wrap:wrap;margin-bottom:14px">${o.opts.filter(v => !used.includes(v)).map(chip).join("")}</div>
    ${q.pairs.map((p, i) => `<div class="slot"><div>${esc(p[0])}${reveal ? ` <span class="pill ${a && a[i] === p[1] ? "good" : "bad"}">Correcto: ${esc(p[1])}</span>` : ""}</div><div class="zone" data-drop="${i}" tabindex="0" role="button" aria-label="Destino ${i + 1}">${a && a[i] !== undefined ? chip(a[i]) : ""}</div></div>`).join("")}`;
}
function explain(q) {
  return `<div class="explain"><strong>Explicación.</strong> ${esc(q.ex)}<br><a href="${unitUrl(q.ref)}" target="_blank" rel="noopener">Repasar en Microsoft Learn</a></div>`;
}
function caseBlock(q) {
  if (!q.cs) return "";
  const c = window.CASES[q.cs];
  return `<div class="case"><div class="tabs" role="tablist"><strong style="margin-right:8px">${esc(c.title)}</strong>${c.tabs.map((t, i) => `<button role="tab" aria-selected="${i === caseTab}" data-tab="${i}">${esc(t[0])}</button>`).join("")}</div><div class="body">${esc(c.tabs[caseTab][1])}</div></div>`;
}

/* ───── Simulador ───── */
function lobby() {
  $app.innerHTML = `<div class="panel"><h1>Practicar examen</h1><h2>Simulacro completo</h2>
    <p>50 preguntas, ${MINUTES} minutos, repartidas según el peso de cada dominio. Tiene tres secciones: un caso práctico, preguntas generales y una serie Sí/No.</p>
    <ul><li>Al pasar de sección no puedes volver a la anterior.</li><li>En la serie Sí/No no puedes volver a una pregunta ya contestada.</li><li>Si tomas una pausa, las preguntas vistas quedan bloqueadas y el reloj sigue.</li><li>No hay penalización por responder mal, así que contesta todo.</li></ul>
    <button class="primary" data-act="exam">Comenzar simulacro</button></div>
    <div class="panel"><h2>Práctica con respuesta inmediata</h2><p>Sin reloj. Compruebas cada respuesta y lees la explicación.</p>
    <div class="row"><label for="pd">Dominio</label><select id="pd"><option value="all">Todos</option>${DOM.map(d => `<option value="${d.id}">${d.id}. ${esc(d.name)}</option>`).join("")}</select>
    <label for="pn">Preguntas</label><select id="pn"><option>10</option><option>20</option><option value="0">Todas</option></select>
    <button data-act="practice">Comenzar práctica</button></div></div>`;
}
const canVisit = j => j >= 0 && j < S.order.length && !S.locked[S.order[j].id] && (S.practice || S.order[j].sec === S.order[S.i].sec);

function question() {
  const o = S.order[S.i], q = BY[o.id], a = S.ans[o.id], reveal = !!S.checked[o.id];
  S.seen[o.id] = 1;
  const inSec = S.order.filter(x => x.sec === o.sec), pos = inSec.indexOf(o) + 1;
  const lastOfSec = S.i === S.order.length - 1 || S.order[S.i + 1].sec !== o.sec;
  const last = S.i === S.order.length - 1;
  $app.innerHTML = `<div class="panel">
    <div class="exambar"><div><strong>${esc(o.sec)}</strong> <span class="muted">Pregunta ${pos} de ${inSec.length}${S.practice ? "" : ` · ${S.i + 1}/${S.order.length} del examen`}</span></div>
      <div class="row">${S.practice ? "" : `<span class="clock" id="clock" role="timer"></span>`}<label><input type="checkbox" id="mark" ${S.mark[o.id] ? "checked" : ""}> Marcar para revisar</label></div></div>
    ${caseBlock(q)}<div id="qbody">${body(o, a, reveal)}</div>${reveal ? explain(q) : ""}
    <details style="margin-top:14px"><summary class="muted">Dejar un comentario sobre esta pregunta</summary><textarea id="note" rows="2" aria-label="Comentario">${esc(S.notes[o.id] || "")}</textarea></details>
    <div class="navbar"><div class="row">
        <button data-act="review">Pantalla de revisión</button>
        ${S.practice ? `<button data-act="quit">Salir</button>` : `<button data-act="break" ${q.series ? "disabled" : ""}>Tomar una pausa</button><a class="btn" href="https://learn.microsoft.com/es-es/power-platform/" target="_blank" rel="noopener">Microsoft Learn</a>`}
      </div><div class="row">
        <button data-act="prev" ${canVisit(S.i - 1) && !q.series ? "" : "disabled"}>Anterior</button>
        ${S.practice && !reveal ? `<button class="primary" data-act="check" ${complete(q, a) ? "" : "disabled"}>Comprobar</button>` : ""}
        <button class="${S.practice && !reveal ? "" : "primary"}" data-act="next">${last ? "Terminar" : lastOfSec && !S.practice ? "Cerrar sección" : "Siguiente"}</button>
      </div></div></div>`;
  save(); clock();
}
function review() {
  const sec = S.order[S.i].sec, items = S.order.map((o, i) => [o, i]).filter(([o]) => S.practice || o.sec === sec);
  const flag = o => !complete(BY[o.id], S.ans[o.id]) ? `<span class="pill bad">Incompleta</span>` : `<span class="pill good">Respondida</span>`;
  $app.innerHTML = `<div class="panel"><div class="exambar"><h2 style="margin:0">Revisión: ${esc(sec)}</h2>${S.practice ? "" : `<span class="clock" id="clock" role="timer"></span>`}</div>
    <div class="qlist">${items.map(([o, i]) => `<button data-go="${i}" ${canVisit(i) && !BY[o.id].series ? "" : "disabled"}><span>Pregunta ${i + 1}: ${esc(BY[o.id].q.split("\n")[0].slice(0, 70))}…</span><span class="row">${S.mark[o.id] ? `<span class="pill warn">Marcada</span>` : ""}${S.locked[o.id] ? `<span class="pill">Bloqueada</span>` : ""}${flag(o)}</span></button>`).join("")}</div>
    <div class="navbar"><button data-act="back">Volver a la pregunta</button><button class="primary" data-act="endsec">${items[items.length - 1][1] === S.order.length - 1 ? "Terminar y ver resultado" : "Cerrar sección y continuar"}</button></div></div>`;
  clock();
}
function paused() {
  $app.innerHTML = `<div class="panel"><h2>Pausa</h2><p>El reloj sigue corriendo. Las preguntas que ya viste quedaron bloqueadas.</p><p class="clock" id="clock" role="timer"></p><button class="primary" data-act="resume">Volver al examen</button></div>`;
  clock();
}
function results() {
  const per = {}; let got = 0, max = 0;
  S.order.forEach(o => { const q = BY[o.id], [g, m] = score(q, S.ans[o.id]); got += g; max += m; per[q.d] = per[q.d] || [0, 0]; per[q.d][0] += g; per[q.d][1] += m; });
  const pct = Math.round(100 * got / max);
  $app.innerHTML = `<div class="panel"><h1>Resultado: ${esc(S.kind)}</h1><div class="score">${pct} %</div>
    <p>${got} de ${max} puntos. Las preguntas con varias partes dan un punto por parte. Este porcentaje mide este banco de práctica: no es el puntaje escalado de Microsoft ni predice si aprobarás.</p>
    <div class="scroll"><table><tr><th>Dominio</th><th>Aciertos</th></tr>${DOM.filter(d => per[d.id]).map(d => `<tr><td>${d.id}. ${esc(d.name)}</td><td>${per[d.id][0]}/${per[d.id][1]} (${Math.round(100 * per[d.id][0] / per[d.id][1])} %)</td></tr>`).join("")}</table></div>
    <div class="row" style="margin-top:14px"><button class="primary" data-act="quit">Nueva sesión</button><a class="btn" href="#estudio">Ir a estudiar</a></div></div>
    <h2>Revisión de respuestas</h2>${S.order.map((o, i) => { const q = BY[o.id], [g, m] = score(q, S.ans[o.id]);
      return `<details class="panel"><summary><span class="pill ${g === m ? "good" : "bad"}">${g}/${m}</span> ${i + 1}. ${esc(q.q.split("\n")[0].slice(0, 90))}…</summary>
      <div style="margin-top:12px">${q.cs ? `<p class="muted">${esc(window.CASES[q.cs].title)}: ${esc(window.CASES[q.cs].tabs.map(t => t[1]).join(" "))}</p>` : ""}${body(o, S.ans[o.id], true).replace(/(name|id)="(o|h|c)/g, `$1="r${i}$2`)}${explain(q)}${S.notes[o.id] ? `<p class="muted">Tu comentario: ${esc(S.notes[o.id])}</p>` : ""}</div></details>`; }).join("")}`;
}
function finish() {
  if (!S || S.finished) return;
  S.finished = true; closeModal();
  let got = 0, max = 0; S.order.forEach(o => { const [g, m] = score(BY[o.id], S.ans[o.id]); got += g; max += m; });
  history_.push({ date: new Date().toLocaleDateString("es"), kind: S.kind, pct: Math.round(100 * got / max) });
  store.set(".history", history_); save(); render(); scrollTo(0, 0);
}
function clock() {
  clearInterval(tick);
  if (!S || S.practice || S.finished) return;
  const paint = () => {
    const left = Math.max(0, Math.round((S.endsAt - Date.now()) / 1000)), el = document.getElementById("clock");
    if (el) { el.textContent = `Tiempo restante ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; el.classList.toggle("low", left < 600); }
    if (!left) { clearInterval(tick); finish(); }
  };
  tick = setInterval(paint, 1000); paint();
}

/* ───── Diálogo ───── */
function ask(text, yes, fn) {
  $modal.hidden = false;
  $modal.innerHTML = `<div role="dialog" aria-modal="true"><p>${esc(text)}</p><div class="row"><button class="primary" id="yes">${esc(yes)}</button><button id="no">Cancelar</button></div></div>`;
  document.getElementById("yes").onclick = () => { closeModal(); fn(); };
  document.getElementById("no").onclick = closeModal;
  document.getElementById("no").focus();
}
function closeModal() { $modal.hidden = true; $modal.innerHTML = ""; }

/* ───── Acciones ───── */
function go(j) { S.i = j; S.screen = "q"; picked = null; save(); render(); scrollTo(0, 0); }
function endSection() {
  const sec = S.order[S.i].sec, next = S.order.findIndex((o, i) => i > S.i && o.sec !== sec);
  const open = S.order.filter(o => (S.practice || o.sec === sec) && !complete(BY[o.id], S.ans[o.id])).length;
  const warn = open ? ` Quedan ${open} sin completar.` : "";
  if (S.practice || next < 0) return ask("¿Terminar y ver el resultado?" + warn, "Terminar", finish);
  ask("No podrás volver a esta sección." + warn, "Cerrar sección", () => { S.order.filter(o => o.sec === sec).forEach(o => S.locked[o.id] = 1); go(next); });
}
function next() {
  const o = S.order[S.i], q = BY[o.id], j = S.i + 1;
  const advance = () => {
    if (q.series) S.locked[o.id] = 1;
    if (j >= S.order.length || (!S.practice && S.order[j].sec !== o.sec)) return q.series || S.practice ? finishOrReview() : (S.screen = "review", save(), render());
    let k = j; while (k < S.order.length && S.locked[S.order[k].id]) k++;
    k < S.order.length ? go(k) : finishOrReview();
  };
  const finishOrReview = () => S.practice ? endSection() : finish();
  if (q.series) return ask(S.ans[o.id] === undefined ? "No respondiste y no podrás volver. ¿Continuar?" : "No podrás volver a esta pregunta. ¿Continuar?", "Continuar", advance);
  advance();
}
const actions = {
  exam: () => startExam(),
  practice: () => startPractice(document.getElementById("pd").value, +document.getElementById("pn").value),
  prev: () => canVisit(S.i - 1) && go(S.i - 1),
  next,
  check: () => { S.checked[S.order[S.i].id] = 1; render(); },
  review: () => { S.screen = "review"; save(); render(); },
  back: () => { S.screen = "q"; save(); render(); },
  endsec: endSection,
  break: () => ask("El reloj seguirá corriendo y no podrás volver a las preguntas ya vistas.", "Iniciar pausa", () => { Object.keys(S.seen).forEach(id => S.locked[id] = 1); S.screen = "break"; save(); render(); }),
  resume: () => {
    let k = S.order.findIndex(o => !S.locked[o.id]);
    if (k < 0) return finish();
    go(k);
  },
  quit: () => { const out = () => { S = null; save(); render(); scrollTo(0, 0); }; S.finished ? out() : ask("Se perderá esta práctica. ¿Salir?", "Salir", out); }
};

/* Cambios de respuesta */
function setAnswer(v) { const id = S.order[S.i].id; if (v === undefined) delete S.ans[id]; else S.ans[id] = v; save(); }
function redraw() {
  const o = S.order[S.i];
  document.getElementById("qbody").innerHTML = body(o, S.ans[o.id], !!S.checked[o.id]);
  refreshCheck();
}
function refreshCheck() { const b = document.querySelector('[data-act="check"]'); if (b) b.disabled = !complete(BY[S.order[S.i].id], S.ans[S.order[S.i].id]); }
function place(item, target) {
  const o = S.order[S.i], q = BY[o.id], v = o.opts[item];
  if (q.t === "order") {
    const a = (S.ans[o.id] || []).filter(x => x !== v);
    if (target.zone === "ans") a.splice(target.pos === undefined ? a.length : target.pos, 0, v);
    setAnswer(a.length ? a : undefined);
  } else if (q.t === "match") {
    const a = { ...(S.ans[o.id] || {}) };
    Object.keys(a).forEach(k => { if (a[k] === v) delete a[k]; });
    if (target.zone !== "free") a[target.zone] = v;
    setAnswer(Object.keys(a).length ? a : undefined);
  }
  picked = null; redraw();
}
const active = () => S && !S.finished && S.screen === "q" && location.hash === "#simulador" && !S.checked[S.order[S.i].id];

$app.addEventListener("click", e => {
  const t = e.target.closest("button, [data-drop]"); if (!t || t.disabled) return;
  if (t.dataset.act) return actions[t.dataset.act]();
  if (t.dataset.jump) { const h = document.getElementById(t.dataset.jump); if (h) h.scrollIntoView(); return; }
  if (t.dataset.go !== undefined) return go(+t.dataset.go);
  if (t.dataset.tab !== undefined) { caseTab = +t.dataset.tab; return render(); }
  if (!active()) return;
  const id = S.order[S.i].id;
  if (t.dataset.move) { const a = S.ans[id].slice(), i = +t.dataset.pos, j = i + +t.dataset.move; [a[i], a[j]] = [a[j], a[i]]; setAnswer(a); return redraw(); }
  if (t.dataset.del !== undefined) { const a = S.ans[id].filter((_, i) => i !== +t.dataset.del); setAnswer(a.length ? a : undefined); return redraw(); }
  if (t.dataset.add !== undefined) return place(+t.dataset.item, { zone: "ans" });
  if (t.dataset.pick !== undefined && picked === null) {
    const slot = t.closest("[data-drop]");
    if (slot) return place(+t.dataset.item, { zone: "free" });
    picked = +t.dataset.item; return redraw();
  }
  const zone = t.closest("[data-drop]");
  if (picked !== null && zone && BY[id].t === "match") return place(picked, { zone: zone.dataset.drop });
  if (t.dataset.pick !== undefined) { picked = +t.dataset.item; redraw(); }
});
$app.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("div[data-drop]") && picked !== null && active()) { e.preventDefault(); place(picked, { zone: e.target.dataset.drop }); }
});
$app.addEventListener("change", e => {
  const t = e.target; if (!S || S.finished || location.hash !== "#simulador") return;
  const o = S.order[S.i]; if (!o) return;
  if (t.id === "mark") { if (t.checked) S.mark[o.id] = 1; else delete S.mark[o.id]; return save(); }
  if (!active()) return;
  const q = BY[o.id];
  if (t.dataset.opt !== undefined) {
    if (q.t === "multi") setAnswer([...document.querySelectorAll("#qbody input:checked")].map(x => o.opts[+x.dataset.opt]));
    else setAnswer(q.t === "yn" ? t.dataset.opt === "0" : o.opts[+t.dataset.opt]);
  } else if (t.dataset.hot !== undefined) setAnswer({ ...(S.ans[o.id] || {}), [t.dataset.hot]: t.dataset.v === "true" });
  else if (t.dataset.blank !== undefined) {
    const a = { ...(S.ans[o.id] || {}) };
    if (t.value) a[t.dataset.blank] = t.value; else delete a[t.dataset.blank];
    setAnswer(a);
  } else return;
  refreshCheck();
});
$app.addEventListener("input", e => { if (e.target.id === "note" && S) { S.notes[S.order[S.i].id] = e.target.value; save(); } });
$app.addEventListener("dragstart", e => { const c = e.target.closest("[data-item]"); if (c) e.dataTransfer.setData("text/plain", c.dataset.item); });
$app.addEventListener("dragover", e => { if (e.target.closest("[data-drop]")) e.preventDefault(); });
$app.addEventListener("drop", e => {
  const z = e.target.closest("[data-drop]"); if (!z || !active()) return;
  e.preventDefault();
  const raw = e.dataTransfer.getData("text/plain"); if (raw === "") return;
  const over = e.target.closest(".chip"), list = [...z.querySelectorAll(".chip")];
  place(+raw, { zone: z.dataset.drop, pos: over && z.dataset.drop === "ans" ? list.indexOf(over) : undefined });
});

/* ───── Rutas ───── */
function render() {
  const page = location.hash === "#estudio" ? "estudio" : location.hash === "#simulador" ? "simulador" : "inicio";
  document.querySelectorAll("#nav a").forEach(a => a.getAttribute("href") === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  clearInterval(tick);
  if (S && !S.practice && !S.finished && Date.now() >= S.endsAt) return finish();
  if (page === "inicio") home();
  else if (page === "estudio") study();
  else if (!S) lobby();
  else if (S.finished) results();
  else if (S.screen === "review") review();
  else if (S.screen === "break") paused();
  else question();
}
addEventListener("hashchange", () => { closeModal(); render(); scrollTo(0, 0); });
render();
})();
