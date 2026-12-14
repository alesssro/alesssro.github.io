// Filtro del catálogo por consola, votación de mi lista (hasta el 14/12) y lista del público (propuestas y elegido semanal).
// Desde el 04/12/2026 votar exige «Iniciar sesión con Google»: el script de Google (VOTO.api) comprueba el token y
// guarda un código anónimo por cuenta, así que cada cuenta solo puede apoyar una vez cada juego (lo impide el servidor).
// Los votos anónimos de antes (formulario antiguo, ya cerrado) siguen contando hasta VOTO.corteAnonimo, menos los anulados.
const VOTO = {
  api: "https://script.google.com/macros/s/AKfycbxrzX_nh-IQOO71qqzqtlZBSQ2CTEgQmn3XFzmGq5-Dlgam0kgO6jx-_YIzTd6ElCHtoQ/exec",   // aplicación web «Traducciones Alesssro · Votos verificados» (GET = CSV, POST = votar)
  clientId: "265158538583-i58pdbfq3peih4fk5unh6mhjhk716rtt.apps.googleusercontent.com",
  csv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQAApUczNFuseHWG2ZdMSpJ512Mup1z3Kf4VygiYrT5L5TV0nflcnbDbU5suT_z0TsSQhw-T6zl4eNT/pub?gid=441157856&single=true&output=csv",  // votos anónimos antiguos (hoja publicada en CSV)
  corteAnonimo: [2026, 12, 4, 18, 5, 25],   // [a, m, d, h, min, s] hora de España: lo anónimo posterior no cuenta (= cierre del formulario antiguo)
  // ráfagas de votos falsos anuladas (hora de España; juego en minúsculas sin signos)
  anulados: [{ juego: "the x files resist or serve", desde: [2026, 12, 4, 12, 33, 0], hasta: [2026, 12, 4, 15, 10, 0] }],
  votacion: {
    id: "v1",
    titulo: "Posibles próximas traducciones",
    cierre: "2026-12-14",
    opciones: [
      { t: "Front Mission", c: "Nintendo DS · 2007", n: "Solo en inglés", img: "img/voto_front-mission-ds.webp", hecho: true },  // traducido (03/12): no se muestra, pero se conserva para no mover los números
      { t: "Super Robot Wars OG: The Moon Dwellers", c: "PS3 / PS4 · 2016", n: "Nunca salió en Europa", img: "img/voto_moon-dwellers.webp" },
      { t: "Rainbow Moon", c: "PS3 / PS Vita · 2012", n: "Solo en inglés", img: "img/voto_rainbow-moon.webp" },
      { t: "Hero's Saga: Laevatein Tactics", c: "Nintendo DS · 2009", n: "Solo en inglés", img: "img/voto_laevatein-tactics.webp" },
      { t: "Brigandine: Grand Edition", c: "PlayStation · 2000", n: "Solo en japonés", img: "img/voto_brigandine.webp" },
      { t: "Langrisser I & II", c: "PlayStation · 1997", n: "Versión de PS1 solo en japonés", img: "img/voto_langrisser.webp" },
    ],
  },
  // Lista del público: cada domingo a las 23:59 (hora de España) el más votado queda elegido (se calcula solo con la hoja).
  publico: {
    primerCorte: [2026, 12, 6],   // primer domingo de elección
    estado: { "tales of the tempest": "Publicado", "tales of innocence": "Publicado" },                   // estado de cada elegido, p. ej. { "mega man x command mission": "En traducción" }
  },
  // propuestas que llegaron antes por GitHub (se suman a las de la web)
  previas: [
    { j: "Tales of Phantasia X", c: "PSP", v: 1 },
    { j: "Marvel Ultimate Alliance", c: "PlayStation 2", v: 1 },
    { j: "Dragon Quest V", c: "PlayStation 2", v: 1 },
  ],
  ocultas: [],  // propuestas retiradas a mano (ya traducidas, repetidas o inapropiadas), en minúsculas
  // Blindaje 10/12/2026: máximo de juegos por cuenta y semana (lo impone el servidor; aquí se aplica también al recuento
  // desde la semana que empezó el 06/12 23:59) y grupos de cuentas que votaban por turnos lo mismo: cada grupo cuenta como UNA persona.
  maxSemana: 3,
  maxDesde: [2026, 12, 6, 23, 59, 59],
  grupos: [
    ["g-922f767f49b2a98788135191", "g-1e03e84f3e71b472d093c675", "g-7e2a93cf86d9b144c995b21e", "g-56ca55fc305e976d47a45e6d"],
    ["g-f470e71c446cc6df5ffbf667", "g-c09f585667eaa31ac2dec6f4", "g-07e9439ae55712ab98888e4d", "g-34b142b23dae56c2eb800116", "g-26a29f56beda2462747277ef", "g-c902b3ab4c46cd321524c976", "g-999c2ceb65242b33760f4186"],
    ["g-d28e2853fb35201694cd2de2", "g-470f954cb9b7e1a3990f4774", "g-d15d3894f668eca81e7f95a0"],
  ],
  excluidos: ["4c74b528-8d39-41f4-abad-0e374f1323c0", "3aef3565-debf-4b90-9c61-5db2a5b15643", "e8d2eb39-93d2-4c01-be2f-6faa665cf2ce", "e9c8a70c-1e47-499a-8804-44abbe0069fe", "f035bca6-4470-4747-88cf-6d07ddde1496"],  // votantes de prueba (03/12 0:30-1:05), no cuentan en el recuento
};

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clave = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };

// ---------- Catálogo: filtro por consola y buscador (el orden del HTML se respeta) ----------
(() => {
  const juegos = [...document.querySelectorAll("#juegos article.juego")];
  const caja = $("#chips-consola"); if (!caja || !juegos.length) return;
  const consola = (a) => a.querySelector(".etiquetas span")?.textContent.trim() || "Otras";
  const cuenta = {}; juegos.forEach((a) => { a.dataset.consola = consola(a); cuenta[a.dataset.consola] = (cuenta[a.dataset.consola] || 0) + 1; });
  const orden = ["PlayStation", "PlayStation 2", "PSP", "Nintendo DS", "Xbox 360"];
  const lista = Object.keys(cuenta).sort((a, b) => (orden.indexOf(a) + 99) % 99 - (orden.indexOf(b) + 99) % 99 || a.localeCompare(b));
  // Menú de consola (diseño A): lista de juegos a la izquierda y, a la derecha, la ficha del elegido.
  // Las fichas completas se mueven a la «pantalla»; solo se ve la seleccionada (sin JS se ven todas seguidas).
  const vitrina = $("#vitrina"), pantalla = $("#pantalla"), fichas = new Map();
  const corto = { "PlayStation": "PS1", "PlayStation 2": "PS2", "Nintendo DS": "DS", "Xbox 360": "X360", "Game Boy Advance": "GBA" };
  const anio = { "vandal-hearts": "1996", "eternal-eyes": "2000", "stella-deus": "2004", "namco-x-capcom": "2005", "knights-in-the-nightmare": "2008",
    "grand-knights-history": "2011", "el-estigma-de-la-sirena": "JAPÓN", "front-mission-3": "1999", "valkyrie-profile-covenant": "2008",
    "rondo-of-swords": "2007", "operation-darkness": "2007", "front-mission-ds": "2007", "eternal-poison": "2008", "ash": "2007", "black-matrix-zero": "2002" };
  let elegido = null;
  const elige = (id, foco) => {
    const a = juegos.find((x) => x.id === id); if (!a) return;
    elegido = id;
    juegos.forEach((x) => x.classList.toggle("activo", x === a));
    fichas.forEach((b, k) => { b.setAttribute("aria-selected", k === id); b.tabIndex = k === id ? 0 : -1; });
    if (foco) fichas.get(id)?.focus();
  };
  if (vitrina && pantalla) {
    vitrina.innerHTML = juegos.map((a, i) => {
      const nombre = a.querySelector("h3")?.textContent.trim() || a.id;
      const extra = a.querySelector(".etiquetas .destacado")?.textContent || "";
      const act = a.dataset.actualizado && (Date.now() - Date.parse(a.dataset.actualizado + "T12:00:00")) / 864e5 <= 30;
      const chapa = act || i === juegos.length - 1
        ? (i === juegos.length - 1 ? '<small class="chapa-nuevo">NUEVO</small>' : "") + (act ? `<small class="chapa-act">↻ v${esc(a.dataset.version || "")}</small>` : "")
        : /doblad/i.test(extra) && !/narraci/i.test(extra) ? '<small class="chapa">DOBLADO</small>' : "";
      return `<li><button type="button" class="fila" role="option" data-id="${esc(a.id)}" aria-selected="false" tabindex="-1">
        <span class="cursor" aria-hidden="true">▶</span><span class="nom">${esc(nombre)} ${chapa}</span>
        <span class="meta">${esc(corto[a.dataset.consola] || a.dataset.consola)} · ${esc(anio[a.id] || "")}</span></button></li>`;
    }).join("");
    vitrina.setAttribute("role", "listbox");
    vitrina.querySelectorAll(".fila").forEach((b) => fichas.set(b.dataset.id, b));
    juegos.forEach((a) => pantalla.appendChild(a));
    document.getElementById("consola").classList.add("con-js");
    vitrina.addEventListener("click", (e) => {
      const b = e.target.closest(".fila"); if (!b) return;
      elige(b.dataset.id);
      history.replaceState(null, "", "#" + b.dataset.id);
      if (matchMedia("(max-width: 860px)").matches) pantalla.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    // Flechas arriba/abajo para moverse por la lista, como en el menú de una consola
    vitrina.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const vis = [...fichas.values()].filter((b) => !b.closest("li").hidden);
      const i = vis.findIndex((b) => b.dataset.id === elegido);
      const sig = vis[Math.max(0, Math.min(vis.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
      if (sig) { e.preventDefault(); elige(sig.dataset.id, true); history.replaceState(null, "", "#" + sig.dataset.id); }
    });
    // Enlaces a una ficha (#operation-darkness, ¡Novedades!…): se elige y se baja hasta la consola
    const porHash = (salta) => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!fichas.has(id)) return false;
      elige(id);
      if (salta) requestAnimationFrame(() => document.getElementById("consola").scrollIntoView({ behavior: "smooth", block: "start" }));
      return true;
    };
    window.addEventListener("hashchange", () => porHash(true));
    if (!porHash(true)) elige(juegos[juegos.length - 1].id);
  }
  let actual = "Todas";
  caja.innerHTML = [["Todas", juegos.length], ...lista.map((c) => [c, cuenta[c]])]
    .map(([c, n]) => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === actual}">${esc(c)} <small>${n}</small></button>`).join("");
  const aplica = () => {
    const q = clave($("#buscar-juego").value); let vis = 0;
    const visibles = [];
    juegos.forEach((a) => {
      const ok = (actual === "Todas" || a.dataset.consola === actual) && (!q || clave(a.querySelector("h3")?.textContent + " " + a.id).includes(q));
      a.hidden = !ok; if (ok) { vis++; visibles.push(a.id); }
      const t = fichas.get(a.id); if (t) t.closest("li").hidden = !ok;
    });
    // si el juego elegido ha quedado fuera del filtro, se elige el más reciente de los que quedan
    if (fichas.size && visibles.length && !visibles.includes(elegido)) elige(visibles[visibles.length - 1]);
    $("#consola")?.toggleAttribute("hidden", vis === 0);
    $("#sin-juegos").hidden = vis > 0;
  };
  caja.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    actual = b.dataset.c; caja.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); aplica();
  });
  $("#buscar-juego").addEventListener("input", aplica);
})();

// ---------- Sesión de Google y envío ----------
const votante = lee("votante", null);         // código del sistema anónimo antiguo (solo para marcar lo que ya votó)
let votanteG = lee("votante_g", null);        // código anónimo de su cuenta de Google (lo calcula el servidor)
let credencial = null, pendiente = null;
try { const s = JSON.parse(sessionStorage.getItem("cred_g")); if (s && s.exp > Date.now() / 1000 + 60) credencial = s.t; } catch (e) {}
const expDe = (t) => { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp || 0; } catch (e) { return 0; } };
// Aparato: código aleatorio guardado en este navegador + huella del navegador (cifrada aquí con SHA-256). El servidor solo
// deja votar con UNA cuenta de Google por aparato y semana (para que nadie vote con varias cuentas desde el mismo sitio).
function dispId() {
  let d = lee("aparato_id", null);
  if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")); guarda("aparato_id", d); }
  return d;
}
let huellaP = null;
function huella() {
  return huellaP ||= (async () => {
    const n = navigator, partes = [n.userAgent, n.language, (n.languages || []).join(","), n.platform, n.hardwareConcurrency, n.deviceMemory, n.maxTouchPoints,
      [screen.width, screen.height, screen.colorDepth, devicePixelRatio].join("x"), Intl.DateTimeFormat().resolvedOptions().timeZone];
    try {
      const c = document.createElement("canvas"); c.width = 240; c.height = 60; const x = c.getContext("2d");
      x.textBaseline = "top"; x.font = "16px Arial"; x.fillStyle = "#f60"; x.fillRect(100, 1, 62, 20);
      x.fillStyle = "#069"; x.fillText("Traducciones Alesssro ¿ñ? 🐧", 2, 15); x.fillStyle = "rgba(102,204,0,.7)"; x.fillText("Traducciones Alesssro ¿ñ? 🐧", 4, 17);
      partes.push(c.toDataURL());
    } catch (e) {}
    try {
      const g = document.createElement("canvas").getContext("webgl"), i = g && g.getExtension("WEBGL_debug_renderer_info");
      if (g) partes.push(i ? g.getParameter(i.UNMASKED_VENDOR_WEBGL) + "|" + g.getParameter(i.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
    } catch (e) {}
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(partes.join("||")));
    return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
  })();
}
let quedan = null;   // juegos que le quedan por votar esta semana (lo dice el servidor)
async function llamaApi(cuerpo) {
  // texto plano = petición simple, sin preflight; Apps Script responde con JSON
  const r = await fetch(VOTO.api, { method: "POST", body: JSON.stringify({ ...cuerpo, credencial }) });
  return r.json();
}
function pintaSesion(msg) {
  const caja = $("#acceso-voto"); if (!caja) return;
  caja.classList.toggle("dentro", !!credencial);
  $("#acceso-estado").innerHTML = credencial
    ? `<b>✓ Sesión iniciada.</b> ${quedan === null ? `Puedes votar hasta ${VOTO.maxSemana} juegos cada semana.` : quedan > 0 ? `Te ${quedan === 1 ? "queda" : "quedan"} <b>${quedan}</b> de ${VOTO.maxSemana} votos esta semana.` : "Ya has usado tus " + VOTO.maxSemana + " votos de esta semana: el domingo a las 23:59 se reinician."} <button type="button" class="enlace" id="salir-google">Salir</button>`
    : `<b>🔒 Un voto por persona.</b> Para que nadie pueda votar varias veces, entra con tu cuenta de Google antes de proponer o dar +1. Cada persona tiene <b>${VOTO.maxSemana} votos a la semana</b>. <span class="tenue">No vemos ni guardamos tu email. <a href="privacidad.html">Privacidad</a></span>`;
  $("#boton-google").hidden = !!credencial;
  if (msg) { const m = $("#acceso-msg"); m.textContent = msg; m.hidden = false; }
}
async function alEntrar(resp) {
  credencial = resp.credential;
  try { sessionStorage.setItem("cred_g", JSON.stringify({ t: credencial, exp: expDe(credencial) })); } catch (e) {}
  pintaSesion();
  try { const r = await llamaApi({ accion: "yo" }); if (r.ok) { votanteG = r.votante; guarda("votante_g", votanteG); if (typeof r.quedan === "number") quedan = r.quedan; pintaSesion(); pintaPropuestas(); } } catch (e) {}
  if (pendiente) { const f = pendiente; pendiente = null; f(); }
}
function pideSesion(accion) {
  pendiente = accion;
  pintaSesion("Primero entra con tu cuenta de Google (botón de arriba). En cuanto entres, se enviará tu voto.");
  $("#acceso-voto")?.scrollIntoView({ behavior: "smooth", block: "center" });
  try { google.accounts.id.prompt(); } catch (e) {}
}
// Devuelve { ok, motivo } — motivo: "ya" (ya lo votó con esta cuenta), "sesion", "limite", "datos", "red"
async function envia(datos) {
  if (!credencial) return { ok: false, motivo: "sesion" };
  let r;
  try { r = await llamaApi({ accion: "votar", ...datos, disp: dispId(), aparato: await huella() }); } catch (e) { return { ok: false, motivo: "red" }; }
  if (r.votante) { votanteG = r.votante; guarda("votante_g", votanteG); }
  if (typeof r.quedan === "number") { quedan = r.quedan; pintaSesion(); }
  if (r.motivo === "sesion") { credencial = null; try { sessionStorage.removeItem("cred_g"); } catch (e) {} pintaSesion(); }
  return r;
}
const MOTIVO = { ya: "Ya has votado ese juego esta semana con esta cuenta. El domingo a las 23:59 los votos vuelven a cero y podrás votarlo otra vez.", limite: "Has llegado al máximo de votos por hoy. ¡Vuelve mañana!",
  datos: "Ese nombre de juego no es válido.", red: "No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.", ocupado: "Hay mucha gente votando ahora mismo; prueba otra vez en unos segundos.",
  sesion: "Tu sesión ha caducado: vuelve a entrar con Google.",
  maximo: "Ya has usado tus 3 votos de esta semana. El domingo a las 23:59 se reinician y podrás votar otra vez.",
  aparato: "Desde este aparato ya se ha votado esta semana con otra cuenta de Google. Solo vale una cuenta por persona.",
  version: "La página está desactualizada: recárgala (F5) y vuelve a intentarlo." };
(() => {
  const caja = $("#acceso-voto"); if (!caja) return;
  pintaSesion();
  caja.addEventListener("click", (e) => {
    if (e.target.id !== "salir-google") return;
    credencial = null; try { sessionStorage.removeItem("cred_g"); google.accounts.id.disableAutoSelect(); } catch (err) {}
    pintaSesion();
  });
  const s = document.createElement("script");
  s.src = "https://accounts.google.com/gsi/client"; s.async = true;
  s.onload = () => {
    google.accounts.id.initialize({ client_id: VOTO.clientId, callback: alEntrar, auto_select: true, cancel_on_tap_outside: true, use_fedcm_for_prompt: true });
    google.accounts.id.renderButton($("#boton-google"), { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", locale: "es" });
  };
  document.head.appendChild(s);
})();

// ---------- Lectura de resultados ----------
function csv(texto) {
  const filas = []; let f = [], c = "", q = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (q) { if (ch === '"') { if (texto[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { f.push(c); c = ""; }
    else if (ch === "\n") { f.push(c); filas.push(f); f = []; c = ""; } else if (ch !== "\r") c += ch;
  }
  if (c || f.length) { f.push(c); filas.push(f); }
  return filas;
}
let RESP = [];
// Fechas como «hora de España sin zona» (milisegundos), para comparar la hoja (d/m/aaaa h:mm:ss) con los cortes semanales.
function fecha(s) { const m = /(\d+)\/(\d+)\/(\d+)\s+(\d+):(\d+):(\d+)/.exec(s || ""); return m ? Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5], +m[6]) : 0; }
function ahoraEspana() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
}
const SEMANA = 7 * 864e5;
const desdeSemana = () => { const h = cortes().hechos; return h.length ? h[h.length - 1] : -Infinity; };  // inicio de la semana en curso
function cortes() {  // cortes ya pasados y el siguiente
  const [a, m, d] = VOTO.publico.primerCorte, ahora = ahoraEspana(), hechos = [];
  let c = Date.UTC(a, m - 1, d, 23, 59, 59);
  while (c <= ahora) { hechos.push(c); c += SEMANA; }
  return { hechos, siguiente: c, ahora };
}
const utc = (a) => Date.UTC(a[0], a[1] - 1, a[2], a[3] || 0, a[4] || 0, a[5] || 0);
async function leeCsv(url) {
  try {
    const t = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Math.floor(Date.now() / 60000)).then((r) => r.text());
    const [cab, ...filas] = csv(t);
    const i = (n) => cab.findIndex((x) => x.trim().toLowerCase() === n);
    const ix = { ts: i("marca temporal"), tipo: i("tipo"), juego: i("juego"), consola: i("consola"), comentario: i("comentario"), votante: i("votante") };
    if (ix.ts < 0) return [];
    return filas.map((f) => ({ ts: fecha(f[ix.ts]), tipo: f[ix.tipo], juego: f[ix.juego], consola: f[ix.consola], comentario: f[ix.comentario], votante: f[ix.votante] }));
  } catch (e) { return []; }
}
async function cargaRespuestas() {
  const corte = Array.isArray(VOTO.corteAnonimo) ? utc(VOTO.corteAnonimo) : Infinity;
  const anulado = (r) => VOTO.anulados.some((a) => clave(r.juego || "") === a.juego && r.ts >= utc(a.desde) && r.ts < utc(a.hasta));
  const [viejos, nuevos] = await Promise.all([leeCsv(VOTO.csv), VOTO.api.startsWith("http") ? leeCsv(VOTO.api) : []]);
  RESP = viejos.filter((r) => r.ts && r.ts <= corte && !anulado(r))
    .concat(nuevos.filter((r) => /^g-/.test(r.votante || "")));
}

// ---------- Votación ----------
const V = VOTO.votacion;
const cerrada = () => new Date() > new Date(V.cierre + "T23:59:59");
function recuento() {
  const ultimo = {};  // un voto por persona (vale el último)
  RESP.filter((r) => r.tipo === "voto" && r.comentario === V.id && !VOTO.excluidos.includes(r.votante)).forEach((r) => { ultimo[r.votante] = +r.juego; });
  const mio = lee("voto_" + V.id, null);
  if (mio) ultimo[votante] = mio;   // el voto propio cuenta ya aunque la hoja tarde unos minutos en actualizarse
  const n = V.opciones.map(() => 0);
  Object.values(ultimo).forEach((x) => { if (x >= 1 && x <= n.length) n[x - 1]++; });
  return n;
}
function pintaVotacion() {
  const cont = $("#candidatos"); if (!cont) return;
  $("#voto-titulo").textContent = V.titulo;
  const f = new Date(V.cierre + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  $("#voto-cierre").textContent = cerrada() ? `Votación cerrada el ${f}` : `Abierta hasta el ${f}`;
  const n = recuento(), tot = n.reduce((a, b) => a + b, 0), max = Math.max(1, ...n), mio = lee("voto_" + V.id, null);
  const ver = !!mio || cerrada();
  cont.innerHTML = V.opciones.map((o, k) => `
    ${o.hecho ? "" : `<article class="candidato${mio === k + 1 ? " elegido" : ""}">
      <div class="cand-img"><img src="${o.img}" alt="${esc(o.t)}" loading="lazy" width="640" height="360"><span class="num">${k + 1}</span></div>
      <div class="cand-txt">
        <h4>${esc(o.t)}</h4>
        <p class="mini">${esc(o.c)} · ${esc(o.n)}</p>
        ${ver ? `<div class="barra"><i style="width:${(n[k] * 100) / max}%"></i></div><p class="mini"><b>${n[k]}</b> ${n[k] === 1 ? "voto" : "votos"}${tot ? ` · ${Math.round((n[k] * 100) / tot)} %` : ""}</p>` : ""}
        ${cerrada() ? "" : `<button class="boton${mio === k + 1 ? "" : " secundario"}" type="button" data-voto="${k + 1}">${mio === k + 1 ? "✓ Tu voto" : mio ? "Cambiar mi voto" : "Votar"}</button>`}
      </div>
    </article>`}`).join("");
}
$("#candidatos")?.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-voto]"); if (!b || cerrada()) return;
  const k = +b.dataset.voto; b.disabled = true; b.textContent = "Enviando…";
  try {
    await envia({ tipo: "voto", juego: String(k), consola: V.opciones[k - 1].c, comentario: V.id });
    guarda("voto_" + V.id, k); pintaVotacion();
  } catch (err) { b.disabled = false; b.textContent = "No se pudo enviar, reintenta"; }
});

// ---------- Propuestas ----------
let filtroProp = "Todas";
// Ranking de propuestas de una semana: cuentan los votos entre «desde» (corte anterior) y «hasta» (por defecto, ahora),
// sin los juegos ya elegidos. Desde el 06/12/2026 los votos se ponen a cero cada domingo a las 23:59: los juegos propuestos
// siguen en la lista (con 0 votos) para que se puedan volver a apoyar.
function propuestas(hasta = Infinity, fuera = new Set(), desde = -Infinity) {
  const g = {};
  const suma = (j, c, quien, n = 1, t = 0, cuenta = true) => {
    const k = clave(j); if (!k || k.length < 2 || fuera.has(k) || VOTO.ocultas.includes(k) || /https?:|www\./i.test(j)) return;
    g[k] ||= { j: j.trim().slice(0, 70), c: c || "", quienes: new Set(), extra: 0, t: Infinity };
    if (cuenta) { if (quien) g[k].quienes.add(quien); else g[k].extra += n; }
    if (!g[k].c && c) g[k].c = c;
    if (t) g[k].t = Math.min(g[k].t, t);
  };
  VOTO.previas.forEach((p) => suma(p.j, p.c, null, p.v, 0, desde === -Infinity));   // solo contaron la primera semana
  // cada grupo de cuentas sospechoso = una persona; desde maxDesde, solo cuentan los primeros maxSemana juegos de cada persona y semana
  const alias = {}; VOTO.grupos.forEach((gr) => gr.forEach((c) => { alias[c] = gr[0]; }));
  const quienDe = (v) => alias[v] || alias[(v || "").slice(0, 10)] || v;
  const maxD = utc(VOTO.maxDesde), usados = {};
  RESP.filter((r) => (r.tipo === "propuesta" || r.tipo === "apoyo") && !VOTO.excluidos.includes(r.votante) && (r.ts || 0) <= hasta)
    .sort((a, b) => (a.ts || 0) - (b.ts || 0))
    .forEach((r) => {
      const q = quienDe(r.votante);
      if (q && (r.ts || 0) > maxD) {
        const u = (usados[q + "|" + Math.floor(((r.ts || 0) - maxD - 1) / SEMANA)] ||= new Set()), k = clave(r.juego || "");
        if (!u.has(k)) { if (u.size >= VOTO.maxSemana) return; u.add(k); }
      }
      suma(r.juego, r.consola, q, 1, r.ts, (r.ts || 0) > desde);
    });
  // su voto recién enviado cuenta ya aunque la hoja tarde un minuto en actualizarse (solo si es de esta semana)
  if (hasta === Infinity && votanteG) lee("apoyos_g", []).filter((a) => (a.ts || 0) > desde).forEach((a) => suma(a.j, a.c, votanteG));
  // empate: gana el que se propuso antes
  return Object.entries(g).map(([k, x]) => ({ k, j: x.j, c: x.c, v: x.quienes.size + x.extra, mio: (!!votanteG && x.quienes.has(votanteG)) || (!!votante && x.quienes.has(votante)), t: x.t }))
    .sort((a, b) => b.v - a.v || a.t - b.t || a.j.localeCompare(b.j));
}
// Elegidos: en cada domingo pasado, el primero del ranking de ese momento (sin contar los elegidos antes).
function elegidos() {
  const lista = [], fuera = new Set();
  let antes = -Infinity;
  for (const c of cortes().hechos) {
    const top = propuestas(c, fuera, antes)[0];
    if (top && top.v > 0) { lista.push({ ...top, corte: c }); fuera.add(top.k); }
    antes = c;
  }
  return { lista, fuera };
}
const diaCorte = (c) => new Date(c).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
function pintaElegidos(el) {
  const ol = $("#elegidos"); if (!ol) return;
  const { siguiente } = cortes();
  ol.innerHTML = el.lista.length ? el.lista.slice().reverse().map((p) => `
    <li><span class="trofeo" aria-hidden="true">★</span><span class="nom-prop"><b>${esc(p.j)}</b>${p.c ? ` <small class="mini">${esc(p.c)}</small>` : ""}<small class="mini cuando">Elegido el ${diaCorte(p.corte)} con ${p.v} ${p.v === 1 ? "voto" : "votos"}</small></span>
    <span class="estado-eleg">${esc(VOTO.publico.estado[p.k] || "En cola")}</span></li>`).join("")
    : `<li class="mini">Todavía no hay ninguno: el primero se elige el ${diaCorte(siguiente)} a las 23:59. ¡Propón el tuyo o apoya uno de la lista!</li>`;
}
function pintaCuenta() {
  const e = $("#cuenta-atras"); if (!e) return;
  const { siguiente, ahora } = cortes(), r = Math.max(0, siguiente - ahora);
  const d = Math.floor(r / 864e5), h = Math.floor((r % 864e5) / 36e5), m = Math.floor((r % 36e5) / 6e4);
  e.innerHTML = `⏳ ${cortes().hechos.length ? "El próximo" : "El primero"} se elige el <b>${diaCorte(siguiente)} a las 23:59</b> · quedan ${d ? d + " d " : ""}${h} h ${m} min`;
}
function pintaPropuestas() {
  const ol = $("#propuestas"); if (!ol) return;
  const el = elegidos(); pintaElegidos(el); pintaCuenta();
  const todas = propuestas(Infinity, el.fuera, desdeSemana());
  const cons = [...new Set(todas.map((p) => p.c).filter(Boolean))].sort();
  const chips = $("#chips-propuesta");
  if (!cons.includes(filtroProp)) filtroProp = "Todas";
  chips.innerHTML = ["Todas", ...cons].map((c) => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === filtroProp}">${esc(c)}</button>`).join("");
  const q = clave($("#buscar-propuesta").value);
  const vis = todas.filter((p) => (filtroProp === "Todas" || p.c === filtroProp) && (!q || p.k.includes(q))).slice(0, 25);
  const maxV = Math.max(1, todas[0]?.v || 1), medalla = ["🥇", "🥈", "🥉"];
  ol.innerHTML = vis.length ? vis.map((p) => {
    const pos = todas.indexOf(p) + 1, top = pos <= 3 && p.v > 0;
    return `
    <li class="${top ? `podio p${pos}` : ""}${pos === 1 && p.v > 0 ? " lider" : ""}">
    <span class="puesto" aria-label="Puesto ${pos}">${top ? medalla[pos - 1] : pos}</span>
    <span class="nom-prop">${esc(p.j)}${p.c ? ` <small class="mini">${esc(p.c)}</small>` : ""}${pos === 1 && p.v > 0 ? '<small class="va-primero">Si sigue 1.º el domingo, queda elegido</small>' : ""}
      <span class="barra-prop" aria-hidden="true"><i style="width:${Math.round((p.v * 100) / maxV)}%"></i></span></span>
    <span class="votos-prop"><b>${p.v}</b><small>${p.v === 1 ? "voto" : "votos"}</small></span>
    <button type="button" class="mas1" data-j="${esc(p.j)}" data-c="${esc(p.c)}" ${p.mio ? "disabled" : ""} aria-label="Apoyar ${esc(p.j)}">${p.mio ? "✓" : "+1"}</button></li>`; }).join("")
    : `<li class="mini">Aún no hay propuestas${q || filtroProp !== "Todas" ? " con ese filtro" : ""}. ¡Sé el primero!</li>`;
}
$("#chips-propuesta")?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; filtroProp = b.dataset.c; pintaPropuestas(); });
$("#buscar-propuesta")?.addEventListener("input", pintaPropuestas);
const apunta = (j, c) => guarda("apoyos_g", [...lee("apoyos_g", []).filter((a) => (a.ts || 0) > desdeSemana()), { j, c, ts: ahoraEspana() }]);
async function apoya(b) {
  const j = b.dataset.j, c = b.dataset.c;
  if (!credencial) { pideSesion(() => apoya(b)); return; }
  b.disabled = true; b.textContent = "…";
  const r = await envia({ tipo: "apoyo", juego: j, consola: c });
  if (r.ok || r.motivo === "ya") { apunta(j, c); pintaPropuestas(); if (r.motivo === "ya") pintaSesion(MOTIVO.ya); return; }
  if (r.motivo === "sesion") { pideSesion(() => apoya(b)); return; }
  b.disabled = false; b.textContent = "+1"; pintaSesion(MOTIVO[r.motivo] || MOTIVO.red);
}
$("#propuestas")?.addEventListener("click", (e) => { const b = e.target.closest(".mas1"); if (b && !b.disabled) apoya(b); });
async function propone(f) {
  const est = $("#propuesta-estado"), bt = f.querySelector("button");
  const j = f.juego.value.trim(), c = f.consola.value;
  if (j.length < 2) return;
  const el = elegidos(), ele = el.lista.find((p) => p.k === clave(j));
  if (ele) { est.textContent = `«${ele.j}» ya fue elegido por el público: lo tienes en la lista de elegidos.`; return; }
  const ya = propuestas(Infinity, el.fuera, desdeSemana()).find((p) => p.k === clave(j));
  if (ya?.mio) { est.textContent = `Ya has votado «${ya.j}» esta semana. El domingo a las 23:59 los votos vuelven a cero.`; return; }
  if (!credencial) { est.textContent = "Entra con tu cuenta de Google (arriba) y se enviará tu propuesta."; pideSesion(() => propone(f)); return; }
  bt.disabled = true; bt.textContent = "Enviando…";
  const r = await envia({ tipo: ya ? "apoyo" : "propuesta", juego: j, consola: c, comentario: f.comentario.value.trim() });
  if (r.ok) {
    apunta(ya ? ya.j : j, c);
    est.textContent = ya ? `«${ya.j}» ya estaba propuesto: te hemos sumado a su lista de apoyos. ¡Gracias!` : `¡Gracias! «${j}» ya está en la lista de propuestas.`;
    f.reset(); pintaPropuestas();
  } else if (r.motivo === "sesion") { pideSesion(() => propone(f)); est.textContent = MOTIVO.sesion; }
  else { if (r.motivo === "ya") { apunta(ya ? ya.j : j, c); pintaPropuestas(); } est.textContent = MOTIVO[r.motivo] || MOTIVO.red; }
  bt.disabled = false; bt.textContent = "Enviar propuesta";
}
$("#form-propuesta")?.addEventListener("submit", (e) => { e.preventDefault(); propone(e.target); });

(async () => { pintaVotacion(); pintaPropuestas(); await cargaRespuestas(); pintaVotacion(); pintaPropuestas(); setInterval(pintaCuenta, 30000); })();

// ---------- Novedades por email (formulario privado aparte: los emails NO van a la hoja pública de votos) ----------
(() => {
  const URL_NOV = "https://docs.google.com/forms/d/e/1FAIpQLSeq2eAVHLJ5wLM6VYLhlrpKUOnwQucuMHlALsp748XTyC5Vxw/formResponse";
  const f = $("#form-novedades"); if (!f) return;
  let baja = false;
  const est = $("#nov-estado"), bt = $("#nov-boton"), ac = f.querySelector(".consiente");
  const modo = () => {
    bt.textContent = baja ? "Darme de baja" : "Suscribirme";
    ac.hidden = baja; $("#nov-baja").textContent = baja ? "Quiero suscribirme" : "Darme de baja"; est.textContent = "";
  };
  $("#nov-baja").addEventListener("click", (e) => { e.preventDefault(); baja = !baja; modo(); f.email.focus(); });
  if (lee("suscrito", false)) est.textContent = "✓ Ya estás suscrito desde este navegador.";
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = f.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { est.textContent = "Escribe un email válido."; f.email.focus(); return; }
    if (!baja && !f.acepto.checked) { est.textContent = "Marca la casilla para aceptar recibir los emails."; return; }
    bt.disabled = true; bt.textContent = "Enviando…";
    try {
      const cuerpo = new URLSearchParams({ "entry.681345803": email, "entry.958442120": (baja ? "baja" : "alta") + " · web" });
      await fetch(URL_NOV, { method: "POST", mode: "no-cors", body: cuerpo });
      guarda("suscrito", !baja);
      est.textContent = baja ? "Hecho: te hemos dado de baja. Ya no recibirás más emails." : "¡Listo! Te avisaremos de cada novedad. Gracias por apoyar el proyecto.";
      f.reset();
    } catch (err) { est.textContent = "No se pudo enviar. Revisa tu conexión y vuelve a intentarlo."; }
    bt.disabled = false; bt.textContent = baja ? "Darme de baja" : "Suscribirme";
  });
})();

/* Barra flotante de novedades: sale al pasar la portada; no molesta a quien ya se suscribió o la cerró (vuelve a los 14 días). */
(() => {
  const b = document.getElementById("barra-nov"), sec = document.getElementById("novedades");
  if (!b || !sec || lee("suscrito", false) || Date.now() - lee("barra_nov_cerrada", 0) < 14 * 864e5) return;
  let enSeccion = false, cerrada = false;
  const pinta = () => { b.hidden = cerrada || enSeccion || lee("suscrito", false) || scrollY < 700; };
  new IntersectionObserver((e) => { enSeccion = e[0].isIntersecting; pinta(); }).observe(sec);
  addEventListener("scroll", pinta, { passive: true });
  document.getElementById("barra-nov-x").addEventListener("click", () => { cerrada = true; guarda("barra_nov_cerrada", Date.now()); pinta(); });
  document.getElementById("barra-nov-ir").addEventListener("click", () => { cerrada = true; pinta(); setTimeout(() => document.getElementById("nov-email")?.focus(), 600); });
})();
