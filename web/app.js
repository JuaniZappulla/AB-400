"use strict";
(function () {
const $app = document.getElementById("app"), $modal = document.getElementById("modal");
const QS = window.QUESTIONS, BY = Object.fromEntries(QS.map(q => [q.id, q]));
const DOM = window.STUDY.map(d => ({ id: d.id, name: d.name, weight: d.weight }));
const KEY = window.AB400_KEY || "ab400"; // una clave por usuario cuando hay sesión

const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ }
    if (window.AB400_ON_SAVE) window.AB400_ON_SAVE(k);
  }
};
let done = store.get(".done", {}), history_ = store.get(".history", []), S = store.get(".session2", null);
if (S && S.order.some(o => !BY[o.id])) S = null;
let tick = null, picked = null, query = "", filter = "all";
let prefs = store.get(".prefs", {});
if (prefs.theme) document.documentElement.dataset.theme = prefs.theme;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const unitUrl = ref => { const [m, u] = ref.split("/"); return `https://learn.microsoft.com/es-es/training/modules/${window.MODULES[m]}/${u}`; };
const save = () => store.set(".session2", S);
const TYPES = { single: "Opción múltiple (una respuesta)", multi: "Opción múltiple (varias respuestas)", order: "Build list (ordenar acciones)", match: "Drag and drop (arrastrar y soltar)", screen: "Active screen (ventana)", drop: "Active screen (desplegables)", code: "Active screen (código)", area: "Hot area", hot: "Tabla Sí/No", exhibit: "Con exhibits (pestañas)", yn: "Serie problema-solución" };
const kind = q => q.exh ? "exhibit" : q.t;
let exhTab = {};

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
const INDEP = "Preguntas independientes", CASE = "Caso práctico";
function instance(q) {
  const o = { id: q.id };
  if (q.t === "single") o.opts = shuffle(q.opts);
  if (q.t === "multi") o.opts = shuffle(q.ok.concat(q.bad));
  if (q.t === "order") o.opts = shuffle(q.steps.concat(q.bad));
  if (q.t === "match") o.opts = shuffle(q.pairs.map(p => p[1]).concat(q.extraOpts));
  if (q.t === "code" || q.t === "drop") o.blanks = q.blanks.map(b => shuffle(b));
  if (q.t === "screen") o.fields = q.win.fields.map(f => f.opts || f.radio ? shuffle(f.opts || f.radio) : null);
  const n = q.t === "hot" ? q.rows.length : q.t === "match" ? q.pairs.length : q.t === "drop" ? q.labels.length : q.t === "area" ? q.win.items.length : 0;
  if (n) { const idx = [...Array(n).keys()]; o.rows = q.t === "area" && !q.win.mix ? idx : shuffle(idx); }
  return o;
}
const LENGTHS = { 100: { minutes: 200, cases: 2, series: 2 }, 50: { minutes: 100, cases: 1, series: 1 } };
const SHARE = { 1: .18, 2: .28, 3: .40, 4: .14 };
/* Primero lo que este navegador vio menos veces; a igualdad, al azar */
function startExam(total) {
  const cfg = LENGTHS[total], used = store.get(".used", {});
  const fresh = list => shuffle(list).sort((x, y) => (used[x.id] || 0) - (used[y.id] || 0));
  const caseIds = shuffle(Object.keys(window.CASES)).slice(0, cfg.cases);
  const seriesIds = shuffle([...new Set(QS.filter(q => q.series).map(q => q.series))]).slice(0, cfg.series);
  const cases = caseIds.flatMap(c => shuffle(QS.filter(q => q.cs === c)));
  const series = seriesIds.flatMap(s => shuffle(QS.filter(q => q.series === s)).slice(0, 3));
  const pool = QS.filter(q => !q.cs && !q.series), target = total - cases.length - series.length;
  // Al menos dos preguntas de cada formato; el resto según el peso de cada dominio.
  const minimum = Object.keys(TYPES).flatMap(k => fresh(pool.filter(q => kind(q) === k)).slice(0, 2));
  const rest = minimum.slice();
  for (const d of [1, 2, 3, 4]) {
    const have = rest.concat(cases, series).filter(q => q.d === d).length;
    rest.push(...fresh(pool.filter(q => q.d === d && !rest.includes(q))).slice(0, Math.max(0, Math.round(total * SHARE[d]) - have)));
  }
  while (rest.length > target) rest.splice(rest.indexOf(shuffle(rest.filter(q => !minimum.includes(q)))[0]), 1);
  while (rest.length < target) rest.push(fresh(pool.filter(q => !rest.includes(q)))[0]);
  const order = shuffle(rest).concat(series).map(q => ({ ...instance(q), sec: INDEP }))
    .concat(cases.map(q => ({ ...instance(q), sec: CASE })));
  order.forEach(o => used[o.id] = (used[o.id] || 0) + 1);
  store.set(".used", used);
  begin({ kind: `Examen de ${total}`, order, endsAt: Date.now() + cfg.minutes * 60000 });
}
function startPractice(domain, count, type = "all") {
  const pool = QS.filter(q => (domain === "all" || q.d === +domain) && (type === "all" ? !q.series : kind(q) === type));
  const order = shuffle(pool).slice(0, count || pool.length).map(q => ({ ...instance(q), sec: "Práctica" }));
  if (!order.length) return ask("Sin preguntas", "No hay preguntas de ese tipo en ese dominio.", "Aceptar", () => {}, "");
  begin({ kind: type !== "all" ? "Práctica: " + TYPES[type] : domain === "all" ? "Práctica: todos" : "Práctica: dominio " + domain, order, practice: true });
}
function begin(cfg) {
  S = { ...cfg, i: 0, ans: {}, mark: {}, notes: {}, fb: {}, seen: {}, locked: {}, checked: {}, intro: {}, screen: "q", reviewing: false, finished: false };
  save(); render(); scrollTo(0, 0);
}

/* ───── Puntuación ───── */
function score(q, a) {
  if (q.t === "single") return [a === q.opts[0] ? 1 : 0, 1];
  if (q.t === "multi") return [a && a.length === q.ok.length && q.ok.every(x => a.includes(x)) ? 1 : 0, 1];
  if (q.t === "order") return [a && a.join("|") === q.steps.join("|") ? 1 : 0, 1];
  if (q.t === "yn") return [a === q.yes ? 1 : 0, 1];
  if (q.t === "area") return [(a || []).filter(i => q.correct.includes(i)).length, q.correct.length];
  if (q.t === "screen") {
    const f = q.win.fields.map((x, i) => [x.opts || x.radio, i]).filter(x => x[0]);
    return [f.filter(([opts, i]) => a && a[i] === opts[0]).length, f.length];
  }
  const rows = q.t === "match" ? q.pairs.map(p => p[1]) : q.t === "hot" ? q.rows.map(r => r[1]) : q.blanks.map(b => b[0]);
  return [rows.filter((v, i) => a && a[i] === v).length, rows.length];
}
function complete(q, a) {
  if (a === undefined) return false;
  if (q.t === "multi") return a.length === q.ok.length;
  if (q.t === "order") return a.length === q.steps.length;
  if (q.t === "match" || q.t === "hot") return Object.keys(a).length === (q.pairs || q.rows).length;
  if (q.t === "code" || q.t === "drop") return Object.keys(a).length === q.blanks.length;
  if (q.t === "area") return a.length === q.correct.length;
  if (q.t === "screen") return Object.keys(a).length === q.win.fields.filter(f => f.opts || f.radio).length;
  return true;
}

/* ───── Vista de una pregunta ───── */
const LETTER = "ABCDEFGH";
const SERIES_NOTE = "Nota: esta pregunta forma parte de una serie con el mismo escenario. Cada una propone una solución distinta. Después de responder no podrás volver a ella y no aparecerá en la pantalla de revisión.";
const splitter = head => `<div class="splitter" aria-hidden="true">• • • • •</div>${head ? `<h3>${head}</h3>` : ""}`;
function stemHtml(q, flat) {
  const text = (q.series ? `<p class="note"><strong>${SERIES_NOTE}</strong></p>` : "") + `<p class="stem">${esc(q.q)}</p>`;
  if (!q.exh) return text;
  const pane = (t) => `<pre class="exhibit">${esc(t)}</pre>`;
  if (flat) return text + q.exh.map(e => `<h3>${esc(e[0])}</h3>${pane(e[1])}`).join("");
  const at = exhTab[q.id] || 0;
  return `<div class="tabs" role="tablist">${["Pregunta"].concat(q.exh.map(e => e[0])).map((t, i) => `<button role="tab" aria-selected="${i === at}" data-exh="${i}">${esc(t)}</button>`).join("")}</div>${at ? pane(q.exh[at - 1][1]) : text}`;
}
function selectBox(attr, id, opts, value, dis, label) {
  return `<select id="${id}" ${attr} aria-label="${esc(label)}" ${dis}><option value="">Elegir ▾</option>${opts.map(v => `<option ${value === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`;
}
const mockWindow = (title, inner) => `<div class="mock"><div class="mockbar"><span>${esc(title)}</span><span class="pill">ventana simulada</span></div><div class="mockbody">${inner}</div></div>`;
function body(o, a, reveal, pre = "", flat = false) {
  const q = BY[o.id], dis = reveal ? "disabled" : "";
  const stem = stemHtml(q, flat);
  if (q.t === "drop") return stem + splitter("Área de respuesta") + `<div class="rows">${o.rows.map(i => [q.labels[i], i]).map(([l, i]) =>
    `<div class="slot"><div>${esc(l)}${reveal ? ` <span class="pill ${a && a[i] === q.blanks[i][0] ? "good" : "bad"}">Correcto: ${esc(q.blanks[i][0])}</span>` : ""}</div>${selectBox(`data-blank="${i}"`, pre + "d" + i, o.blanks[i], a && a[i], dis, l)}</div>`).join("")}</div>`;
  if (q.t === "screen") return stem + splitter("Área de respuesta") + mockWindow(q.win.title, q.win.fields.map((f, i) => {
    const right = (f.opts || f.radio || [])[0];
    const mark = reveal && right !== undefined ? ` <span class="pill ${a && a[i] === right ? "good" : "bad"}">Correcto: ${esc(right)}</span>` : "";
    const control = f.opts ? selectBox(`data-field="${i}"`, pre + "w" + i, o.fields[i], a && a[i], dis, f.label)
      : f.radio ? `<span class="row">${o.fields[i].map((v, j) => `<label><input type="radio" name="${pre}w${i}" id="${pre}w${i}_${j}" data-field="${i}" value="${esc(v)}" ${a && a[i] === v ? "checked" : ""} ${dis}> ${esc(v)}</label>`).join("")}</span>`
      : `<span class="fixed">${esc(f.text)}</span>`;
    return `<div class="field"><span>${esc(f.label)}</span><div>${control}${mark}</div></div>`;
  }).join(""));
  if (q.t === "area") {
    const chosen = a || [], w = q.win;
    const cls = i => (chosen.includes(i) ? "on " : "") + (reveal ? (q.correct.includes(i) ? "ok" : chosen.includes(i) ? "no" : "") : "");
    const btn = (i, inner) => `<button class="spot ${cls(i)}" data-spot="${i}" aria-pressed="${chosen.includes(i)}" ${dis}>${inner}</button>`;
    const cells = c => [].concat(c).map(x => `<span>${esc(x)}</span>`).join("");
    const inner = `${w.head ? `<div class="spothead">${cells(w.head)}</div>` : ""}<div class="${w.tabs ? "spottabs" : w.code ? "spotcode" : "spots"}">${o.rows.map(i => btn(i, w.code ? `<code>${esc(w.items[i])}</code>` : cells(w.items[i]))).join("")}</div>`;
    return stem + splitter("Área de trabajo") + `<p class="muted">Haz clic en ${q.correct.length === 1 ? "la zona correcta" : `las ${q.correct.length} zonas correctas`}.</p>` + mockWindow(w.title, inner);
  }
  if (q.t === "single" || q.t === "multi" || q.t === "yn") {
    const multi = q.t === "multi", opts = q.t === "yn" ? [true, false] : o.opts;
    const isOk = v => q.t === "yn" ? v === q.yes : multi ? q.ok.includes(v) : v === q.opts[0];
    return stem + (multi ? `<p class="muted">Elige ${q.ok.length}.</p>` : "") + opts.map((v, i) => {
      const on = multi ? (a || []).includes(v) : a === v;
      const cls = reveal ? (isOk(v) ? "ok" : on ? "no" : "") : "";
      return `<label class="opt ${cls}"><input type="${multi ? "checkbox" : "radio"}" name="${pre}o" id="${pre}o${i}" data-opt="${i}" ${on ? "checked" : ""} ${dis}><b>${LETTER[i]}.</b><span>${q.t === "yn" ? (v ? "Sí" : "No") : esc(v)}</span></label>`;
    }).join("");
  }
  if (q.t === "hot") return stem + splitter("Área de respuesta") + `<div class="scroll"><table><tr><th>Afirmación</th><th>Sí</th><th>No</th></tr>${o.rows.map(i => [q.rows[i], i]).map(([r, i]) =>
    `<tr><td>${esc(r[0])}${reveal ? ` <span class="pill ${a && a[i] === r[1] ? "good" : "bad"}">Correcto: ${r[1] ? "Sí" : "No"}</span>` : ""}</td>${[true, false].map(v =>
      `<td><input type="radio" name="${pre}h${i}" id="${pre}h${i}${v}" data-hot="${i}" data-v="${v}" aria-label="${v ? "Sí" : "No"}" ${a && a[i] === v ? "checked" : ""} ${dis}></td>`).join("")}</tr>`).join("")}</table></div>`;
  if (q.t === "code") {
    let code = esc(q.code);
    o.blanks.forEach((opts, i) => {
      code = code.replace(`{${i}}`, `<select id="${pre}c${i}" data-blank="${i}" aria-label="Hueco ${i + 1}" ${dis}><option value="">Elegir ▾</option>${opts.map(v => `<option ${a && a[i] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`);
    });
    return stem + splitter("Área de respuesta") + `<pre>${code}</pre>` + (reveal ? `<p class="muted">Correcto: ${q.blanks.map((b, i) => `${i + 1}) <code>${esc(b[0])}</code>`).join(" · ")}</p>` : "");
  }
  if (q.t === "order") {
    const chosen = a || [], free = o.opts.filter(v => !chosen.includes(v));
    return stem + splitter("") + `<p class="muted">Arrastra o pulsa los ${q.steps.length} pasos correctos y ordénalos. No todos se usan.</p><div class="cols">
      <div><h3>Acciones</h3><div class="zone" data-drop="free">${free.map(v => `<button class="chip" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}" data-add ${dis}><span><i class="grip" aria-hidden="true">⠿</i> ${esc(v)}</span></button>`).join("")}</div></div>
      <div><h3>Área de respuesta</h3><div class="zone" data-drop="ans">${chosen.map((v, i) => `<div class="chip" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}"><span>${i + 1}. ${esc(v)}</span>${reveal ? "" :
        `<span class="row" style="flex-wrap:nowrap"><button data-move="-1" data-pos="${i}" aria-label="Subir" ${i ? "" : "disabled"}>↑</button><button data-move="1" data-pos="${i}" aria-label="Bajar" ${i < chosen.length - 1 ? "" : "disabled"}>↓</button><button data-del="${i}" aria-label="Quitar">×</button></span>`}</div>`).join("")}</div></div></div>`
      + (reveal ? `<p class="muted">Orden correcto: ${q.steps.map((s, i) => `${i + 1}) ${esc(s)}`).join(" → ")}</p>` : "");
  }
  const used = Object.values(a || {});
  const chip = v => `<button class="chip ${picked === o.opts.indexOf(v) ? "sel" : ""}" draggable="${!reveal}" data-item="${o.opts.indexOf(v)}" data-pick ${dis}>${esc(v)}</button>`;
  return stem + splitter("") + `<p class="muted">Arrastra cada opción a su lugar, o púlsala y luego pulsa el destino.</p>
    <div class="dnd"><div><h3>${esc(q.leftHead || "Opciones")}</h3><div class="zone" data-drop="free">${o.opts.filter(v => !used.includes(v)).map(chip).join("")}</div></div>
    <div><h3>Área de respuesta</h3>${o.rows.map(i => [q.pairs[i], i]).map(([p, i]) => `<div class="slot"><div>${esc(p[0])}${reveal ? ` <span class="pill ${a && a[i] === p[1] ? "good" : "bad"}">Correcto: ${esc(p[1])}</span>` : ""}</div><div class="zone" data-drop="${i}" tabindex="0" role="button" aria-label="Destino ${i + 1}">${a && a[i] !== undefined ? chip(a[i]) : ""}</div></div>`).join("")}</div></div>`;
}
function explain(q) {
  return `<div class="explain"><strong>Explicación.</strong> ${esc(q.ex)}<br><a href="${unitUrl(q.ref)}" target="_blank" rel="noopener">Repasar en Microsoft Learn</a></div>`;
}
function casePane(q) {
  const c = window.CASES[q.cs];
  return `<aside class="casepane" aria-label="Información del caso"><nav class="toc"><strong>${esc(c.title)}</strong>${c.tabs.map((t, i) => `<button data-jump="case${i}">${i + 1}. ${esc(t[0])}</button>`).join("")}</nav>${c.tabs.map((t, i) => `<h3 id="case${i}">${esc(t[0])}</h3><p>${esc(t[1])}</p>`).join("")}</aside>`;
}

/* ───── Simulador ───── */
function lobby() {
  const nCase = Object.keys(window.CASES).length, nSer = new Set(QS.filter(q => q.series).map(q => q.series)).size;
  $app.innerHTML = `<div class="panel"><h1>Practicar examen</h1><h2>Simulacro completo</h2>
    <p>Cada simulacro se arma al azar con un banco de ${QS.length} preguntas, ${nCase} casos prácticos y ${nSer} series Sí/No. El orden de las preguntas y de las respuestas cambia cada vez, y se priorizan las preguntas que todavía no viste.</p>
    <div class="scroll"><table><tr><th></th><th>Completo</th><th>Corto</th></tr>
    <tr><th>Preguntas</th><td>100</td><td>50</td></tr><tr><th>Tiempo</th><td>200 minutos</td><td>100 minutos</td></tr><tr><th>Casos prácticos</th><td>2</td><td>1</td></tr><tr><th>Series Sí/No</th><td>2</td><td>1</td></tr></table></div>
    <ul><li>Las preguntas se agrupan en secciones. No puedes volver a una sección terminada.</li><li>En las series Sí/No la respuesta es obligatoria y no puedes volver atrás.</li><li>Si tomas una pausa, las preguntas vistas quedan bloqueadas y el reloj sigue.</li><li>No hay penalización por responder mal, así que contesta todo.</li></ul>
    <div class="row"><button class="primary" data-act="exam100">Comenzar 100 preguntas</button><button data-act="exam50">Comenzar 50 preguntas</button></div>
    <p class="muted" style="margin-top:8px">El examen real suele tener entre 40 y 60 preguntas en 100 minutos.</p></div>
    <div class="panel"><h2>Tipos de pregunta</h2><p>Los mismos formatos del demo del examen, con contenido del AB-400. Prueba cada uno por separado.</p>
    <div class="scroll"><table><tr><th>Tipo</th><th>Preguntas</th><th></th></tr>${Object.keys(TYPES).map(k => `<tr><td>${TYPES[k]}</td><td>${QS.filter(q => kind(q) === k).length}</td><td><button data-try="${k}">Probar</button></td></tr>`).join("")}
    <tr><td>Casos prácticos</td><td>${QS.filter(q => q.cs).length}</td><td class="muted">En el simulacro</td></tr></table></div>
    <p class="muted">No se incluyen laboratorios (usan una máquina virtual real) ni el interlinear dropdown, que el demo marca como experimental.</p></div>
    <div class="panel"><h2>Práctica con respuesta inmediata</h2><p>Sin reloj. Compruebas cada respuesta y lees la explicación.</p>
    <div class="row"><label for="pd">Dominio</label><select id="pd"><option value="all">Todos</option>${DOM.map(d => `<option value="${d.id}">${d.id}. ${esc(d.name)}</option>`).join("")}</select>
    <label for="pn">Preguntas</label><select id="pn"><option>10</option><option>20</option><option value="0">Todas</option></select>
    <button data-act="practice">Comenzar práctica</button></div></div>`;
}
const canVisit = j => j >= 0 && j < S.order.length && !S.locked[S.order[j].id] && (S.practice || S.order[j].sec === S.order[S.i].sec);
const secItems = sec => S.order.filter(o => o.sec === sec);

/* Marco común: herramientas a la izquierda, progreso y reloj arriba, botones abajo */
function progressBar() {
  if (S.practice) return "";
  const cur = S.order[S.i].sec, inReview = S.screen === "review";
  const seg = (sec, label) => {
    const items = secItems(sec), at = S.order.indexOf(items[0]);
    const n = sec === cur && !inReview ? items.indexOf(S.order[S.i]) + 1 : S.i >= at ? items.length : 0;
    return `<div class="seg wide"><span>${label} (${n}/${items.length})</span><div class="meter"><i style="width:${100 * n / items.length}%"></i></div></div>
      <div class="seg"><span>Revisión</span><div class="meter"><i style="width:${(inReview && sec === cur) || S.i >= at + items.length ? 100 : 0}%"></i></div></div>`;
  };
  return prefs.noprog ? "" : `<div class="progress">${seg(INDEP, "Independientes")}${seg(CASE, "Caso práctico")}</div>`;
}
function clockBox() {
  if (S.practice) return "";
  return `<div class="clockbox"><button class="link" data-act="toggleclock" aria-pressed="${!prefs.noclock}">Tiempo restante ${prefs.noclock ? "(mostrar)" : "(ocultar)"}</button><span class="clock" id="clock" role="timer" ${prefs.noclock ? "hidden" : ""}></span></div>`;
}
function frame(title, content, footer) {
  const o = S.order[S.i], q = BY[o.id], inQ = S.screen === "q";
  const tool = (act, icon, label, off) => `<button class="tool" data-act="${act}" ${off ? "disabled" : ""} title="${label}"><i aria-hidden="true">${icon}</i><span>${label}</span></button>`;
  $app.innerHTML = `<div class="exam ${prefs.wide ? "wide" : ""}">
    <div class="rail" role="toolbar" aria-label="Herramientas">
      ${tool("togglerail", prefs.wide ? "«" : "»", "Contraer")}
      ${tool("review", "☑", "Revisión", !inQ || (q.series && !S.practice))}
      ${S.practice ? "" : tool("toggleprog", "◔", "Progreso") + tool("break", "❙❙", "Pausa", !inQ || q.series)}
      ${tool("theme", "◐", "Tema")}
      ${tool("help", "?", "Ayuda")}
      ${S.practice ? tool("quit", "✕", "Salir") : `<a class="tool" href="https://learn.microsoft.com/es-es/power-platform/" target="_blank" rel="noopener" title="Microsoft Learn"><i aria-hidden="true">↗</i><span>Microsoft Learn</span></a>`}
    </div>
    <div class="stage">
      <div class="exambar"><h2>${esc(title)}${S.practice && inQ ? ` <span class="pill">${TYPES[kind(q)]}</span>` : ""}</h2>${progressBar()}${clockBox()}</div>
      ${content}
      <div class="navbar">${footer}</div>
    </div></div>`;
  save(); clock();
}
const INTROS = {
  series: ["Instrucciones de la serie Sí/No", "Esta parte contiene preguntas con el mismo escenario y el mismo problema. Cada una propone una solución distinta y debes decidir si cumple el objetivo. Puede haber más de una que lo cumpla, o ninguna.\n\nDespués de responder no podrás volver, y estas preguntas no aparecen en la pantalla de revisión."],
  case: ["Instrucciones del caso práctico", "Los casos prácticos no tienen un tiempo aparte: administra el reloj del examen.\n\nLa información del caso aparece junto a cada pregunta y puedes recorrerla con su índice. Léela antes de responder.\n\nAl terminar podrás revisar tus respuestas. Cuando salgas del caso no podrás volver."]
};
function introKey() { const o = S.order[S.i], q = BY[o.id]; return S.practice ? null : q.series ? "series" : o.sec === CASE ? "case" : null; }

function question() {
  const o = S.order[S.i], q = BY[o.id], a = S.ans[o.id], reveal = !!S.checked[o.id];
  const key = introKey();
  if (key && !S.intro[key]) return frame(INTROS[key][0], `<div class="qbox"><p class="stem plain">${esc(INTROS[key][1])}</p></div>`, `<button class="primary" data-act="introdone">Siguiente ›</button>`);
  S.seen[o.id] = 1;
  const last = S.i === S.order.length - 1;
  const content = `<div class="${q.cs ? "split" : ""}"><div class="qbox"><div id="qbody">${body(o, a, reveal)}</div>${reveal ? explain(q) : ""}
      <div class="under">
        <button data-act="reset" ${reveal || a === undefined ? "disabled" : ""}>↺ Reiniciar respuesta</button>
        <div class="row">${q.series ? "" : `<label><input type="checkbox" id="mark" ${S.mark[o.id] ? "checked" : ""}> Revisar más tarde</label>`}
        <label><input type="checkbox" id="fb" ${S.fb[o.id] ? "checked" : ""}> Dejar un comentario</label></div>
        <textarea id="note" rows="2" aria-label="Comentario sobre la pregunta" ${S.fb[o.id] ? "" : "hidden"}>${esc(S.notes[o.id] || "")}</textarea>
      </div></div>${q.cs ? casePane(q) : ""}</div>`;
  const footer = `<button data-act="prev" ${canVisit(S.i - 1) && !q.series ? "" : "disabled"}>‹ Anterior</button>
    ${S.practice && !reveal ? `<button class="primary" data-act="check" ${complete(q, a) ? "" : "disabled"}>Comprobar</button>` : ""}
    <button class="${S.practice && !reveal ? "" : "primary"}" data-act="next">${S.practice && last ? "Terminar" : "Siguiente ›"}</button>
    ${S.reviewing && !q.series ? `<button data-act="review">Volver a la revisión</button>` : ""}`;
  frame(`Pregunta ${S.i + 1}`, content, footer);
}
function review() {
  const sec = S.order[S.i].sec;
  const all = S.order.map((o, i) => [o, i]).filter(([o]) => (S.practice || o.sec === sec) && !BY[o.id].series);
  const tests = { all: () => true, ans: ([o]) => complete(BY[o.id], S.ans[o.id]), un: ([o]) => !complete(BY[o.id], S.ans[o.id]), mark: ([o]) => S.mark[o.id] };
  const labels = { all: "Todas", ans: "Respondidas", un: "Sin responder", mark: "Para revisar" };
  const rows = all.filter(tests[filter]).map(([o, i]) => `<tr><td>${i + 1}</td><td><button class="link qlink" data-go="${i}" ${canVisit(i) ? "" : "disabled"}>${esc(BY[o.id].q.split("\n")[0].slice(0, 90))}…</button>${S.locked[o.id] ? ` <span class="pill">Bloqueada</span>` : ""}</td>
    <td class="tick">${tests.ans([o]) ? "✓" : ""}</td><td class="tick">${tests.un([o]) ? "✓" : ""}</td><td class="tick">${S.mark[o.id] ? "✓" : ""}</td></tr>`).join("");
  const final = S.practice || S.order.findIndex((o, i) => i > S.i && o.sec !== sec) < 0;
  frame("Revisión de preguntas", `<div class="notice"><strong>Instrucciones</strong><br>Elige una pregunta de la tabla para volver a ella. Cuando termines, pulsa «${final ? "Terminar examen" : "Siguiente sección"}».</div>
    <fieldset class="filters"><legend class="muted">Filtrar por</legend>${Object.keys(labels).map(k => `<label><input type="radio" name="f" data-filter="${k}" ${filter === k ? "checked" : ""}> ${labels[k]} (${all.filter(tests[k]).length})</label>`).join("")}</fieldset>
    <div class="scroll"><table><tr><th>N.º</th><th>Pregunta</th><th>Respondida</th><th>Sin responder</th><th>Para revisar</th></tr>${rows || `<tr><td colspan="5" class="muted">No hay preguntas con este filtro.</td></tr>`}</table></div>`,
    `<button class="primary" data-act="endsec">${final ? "Terminar examen" : "Siguiente sección →"}</button>`);
}
function paused() {
  $app.innerHTML = `<div class="panel"><h2>Pausa</h2><p>El reloj sigue corriendo. Las preguntas que ya viste quedaron bloqueadas.</p><p><span class="clock" id="clock" role="timer"></span></p><button class="primary" data-act="resume">Volver al examen</button></div>`;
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
      <div style="margin-top:12px">${q.cs ? `<p class="muted">${esc(window.CASES[q.cs].title)}: ${esc(window.CASES[q.cs].tabs.map(t => t[1]).join(" "))}</p>` : ""}${body(o, S.ans[o.id], true, "r" + i, true)}${explain(q)}${S.notes[o.id] ? `<p class="muted">Tu comentario: ${esc(S.notes[o.id])}</p>` : ""}</div></details>`; }).join("")}`;
}
function finish() {
  if (!S || S.finished) return;
  S.finished = true; closeModal();
  let got = 0, max = 0; S.order.forEach(o => { const [g, m] = score(BY[o.id], S.ans[o.id]); got += g; max += m; });
  history_.push({ date: new Date().toLocaleDateString("es"), kind: S.kind, pct: Math.round(100 * got / max) });
  store.set(".history", history_);
  if (window.AB400_ON_FINISH) window.AB400_ON_FINISH({
    clientId: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10), kind: S.kind,
    answers: S.order.map(o => { const [g, m] = score(BY[o.id], S.ans[o.id]); return { id: o.id, d: BY[o.id].d, g, m }; })
  });
  save(); render(); scrollTo(0, 0);
}
function clock() {
  clearInterval(tick);
  if (!S || S.practice || S.finished) return;
  const paint = () => {
    const left = Math.max(0, Math.round((S.endsAt - Date.now()) / 1000)), el = document.getElementById("clock");
    const two = n => String(n).padStart(2, "0");
    if (el) { el.textContent = `${two(Math.floor(left / 3600))} : ${two(Math.floor(left / 60) % 60)} : ${two(left % 60)}`; el.classList.toggle("low", left < 600); }
    if (!left) { clearInterval(tick); finish(); }
  };
  tick = setInterval(paint, 1000); paint();
}

/* ───── Diálogo ───── */
function ask(title, text, yes, fn, no = "Cancelar") {
  $modal.hidden = false;
  $modal.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="primary" id="yes">${esc(yes)}</button>${no ? `<button id="no">${esc(no)}</button>` : ""}</div></div>`;
  document.getElementById("yes").onclick = () => { closeModal(); fn(); };
  if (no) document.getElementById("no").onclick = closeModal;
  document.getElementById(no ? "no" : "yes").focus();
}
function closeModal() { $modal.hidden = true; $modal.innerHTML = ""; }

const HELP = {
  single: "Elige una sola respuesta.", multi: "Elige la cantidad de respuestas que indica la pregunta.",
  yn: "Decide si la solución propuesta cumple el objetivo. La respuesta es obligatoria.",
  order: "Pasa al área de respuesta solo las acciones correctas y ordénalas. Puedes arrastrarlas o usar los botones.",
  match: "Arrastra cada opción a su destino, o púlsala y luego pulsa el destino.",
  hot: "Marca Sí o No en cada afirmación. Cada fila puntúa por separado.", code: "Elige un valor en cada lista desplegable del código."
};

/* ───── Acciones ───── */
function go(j) { S.i = j; S.screen = "q"; picked = null; save(); render(); scrollTo(0, 0); }
function toReview() { S.screen = "review"; S.reviewing = true; filter = "all"; save(); render(); scrollTo(0, 0); }
function endSection() {
  const sec = S.order[S.i].sec, next = S.order.findIndex((o, i) => i > S.i && o.sec !== sec);
  const open = S.order.filter(o => (S.practice || o.sec === sec) && !complete(BY[o.id], S.ans[o.id])).length;
  const warn = open ? ` Tienes ${open} sin completar.` : "";
  const last = S.practice || next < 0;
  ask("¿Seguro?", (last ? "Vas a terminar y ver el resultado." : "Vas a cerrar esta sección y no podrás cambiar sus respuestas.") + warn, "Sí", () => {
    if (last) return finish();
    secItems(sec).forEach(o => S.locked[o.id] = 1); S.reviewing = false; go(next);
  });
}
function next() {
  const o = S.order[S.i], q = BY[o.id];
  const advance = () => {
    if (q.series && !S.practice) S.locked[o.id] = 1;
    let k = S.i + 1;
    while (k < S.order.length && S.order[k].sec === o.sec && S.locked[S.order[k].id]) k++;
    if (k < S.order.length && S.order[k].sec === o.sec) return go(k);
    S.practice ? endSection() : toReview();
  };
  if (!S.practice && !complete(q, S.ans[o.id])) {
    if (q.series) return ask("Falta tu respuesta", "Debes responder antes de continuar. Después no podrás volver a esta pregunta.", "Aceptar", () => {}, "");
    return ask("Pregunta incompleta", "No elegiste respuesta o faltan selecciones. Pulsa Aceptar para seguir o Cancelar para quedarte.", "Aceptar", advance);
  }
  advance();
}
const pref = (k, v) => { prefs[k] = v; store.set(".prefs", prefs); render(); };
const actions = {
  exam100: () => startExam(100),
  exam50: () => startExam(50),
  practice: () => startPractice(document.getElementById("pd").value, +document.getElementById("pn").value),
  introdone: () => { S.intro[introKey()] = 1; go(S.i); },
  prev: () => canVisit(S.i - 1) && go(S.i - 1),
  next,
  reset: () => { setAnswer(undefined); picked = null; render(); },
  check: () => { S.checked[S.order[S.i].id] = 1; render(); },
  review: toReview,
  endsec: endSection,
  togglerail: () => pref("wide", !prefs.wide),
  toggleclock: () => pref("noclock", !prefs.noclock),
  toggleprog: () => pref("noprog", !prefs.noprog),
  theme: () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "light" : "dark";
    pref("theme", dark ? "light" : "dark");
  },
  help: () => ask("Ayuda", S.screen === "review" ? "Elige una pregunta para volver a ella o cierra la sección." : HELP[BY[S.order[S.i].id].t], "Aceptar", () => {}, ""),
  break: () => ask("Tomar una pausa", "El reloj seguirá corriendo y no podrás volver a las preguntas ya vistas.", "Iniciar pausa", () => { Object.keys(S.seen).forEach(id => S.locked[id] = 1); S.screen = "break"; S.reviewing = false; save(); render(); }),
  resume: () => {
    const k = S.order.findIndex(o => !S.locked[o.id]);
    if (k < 0) return finish();
    go(k);
  },
  quit: () => { const out = () => { S = null; save(); render(); scrollTo(0, 0); }; S.finished ? out() : ask("Salir", "Se perderá esta práctica.", "Salir", out); }
};

/* Cambios de respuesta */
function setAnswer(v) { const id = S.order[S.i].id; if (v === undefined) delete S.ans[id]; else S.ans[id] = v; save(); }
function redraw() {
  const o = S.order[S.i];
  document.getElementById("qbody").innerHTML = body(o, S.ans[o.id], !!S.checked[o.id]);
  refreshCheck();
  const r = document.querySelector('[data-act="reset"]'); if (r) r.disabled = S.ans[o.id] === undefined;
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
  if (t.dataset.try) return startPractice("all", 0, t.dataset.try);
  if (t.dataset.exh !== undefined) { exhTab[S.order[S.i].id] = +t.dataset.exh; return render(); }
  if (!active()) return;
  const id = S.order[S.i].id;
  if (t.dataset.spot !== undefined) {
    const n = +t.dataset.spot, max = BY[id].correct.length;
    let a = (S.ans[id] || []).slice();
    a = a.includes(n) ? a.filter(x => x !== n) : a.concat(n).slice(-max);
    setAnswer(a.length ? a : undefined); return redraw();
  }
  if (t.dataset.move) { const a = S.ans[id].slice(), i = +t.dataset.pos, j = i + +t.dataset.move; [a[i], a[j]] = [a[j], a[i]]; setAnswer(a); return redraw(); }
  if (t.dataset.del !== undefined) { const a = S.ans[id].filter((_, i) => i !== +t.dataset.del); setAnswer(a.length ? a : undefined); return redraw(); }
  if (t.dataset.add !== undefined) return place(+t.dataset.item, { zone: "ans" });
  if (t.dataset.pick !== undefined && picked === null) {
    const slot = t.closest("[data-drop]");
    if (slot && slot.dataset.drop !== "free") return place(+t.dataset.item, { zone: "free" });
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
  if (t.dataset.filter) { filter = t.dataset.filter; return render(); }
  if (t.id === "mark") { if (t.checked) S.mark[o.id] = 1; else delete S.mark[o.id]; return save(); }
  if (t.id === "fb") { if (t.checked) S.fb[o.id] = 1; else delete S.fb[o.id]; document.getElementById("note").hidden = !t.checked; return save(); }
  if (!active()) return;
  const q = BY[o.id];
  if (t.dataset.opt !== undefined) {
    if (q.t === "multi") setAnswer([...document.querySelectorAll("#qbody input:checked")].map(x => o.opts[+x.dataset.opt]));
    else setAnswer(q.t === "yn" ? t.dataset.opt === "0" : o.opts[+t.dataset.opt]);
  } else if (t.dataset.field !== undefined) {
    const a = { ...(S.ans[o.id] || {}) };
    if (t.value) a[t.dataset.field] = t.value; else delete a[t.dataset.field];
    setAnswer(Object.keys(a).length ? a : undefined);
  } else if (t.dataset.hot !== undefined) setAnswer({ ...(S.ans[o.id] || {}), [t.dataset.hot]: t.dataset.v === "true" });
  else if (t.dataset.blank !== undefined) {
    const a = { ...(S.ans[o.id] || {}) };
    if (t.value) a[t.dataset.blank] = t.value; else delete a[t.dataset.blank];
    setAnswer(a);
  } else return;
  refreshCheck();
  const r = document.querySelector('[data-act="reset"]'); if (r) r.disabled = false;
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
  document.body.classList.toggle("in-exam", page === "simulador" && !!S && !S.finished);
  if (S && !S.practice && !S.finished && Date.now() >= S.endsAt) return finish();
  if (location.hash === "#equipo" && window.AB400_TEAM) {
    document.querySelectorAll("#nav a").forEach(l => l.getAttribute("href") === "#equipo" ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
    return window.AB400_TEAM($app);
  }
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
