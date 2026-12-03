// Filtro del catálogo por consola, votación del próximo juego y propuestas del público.
// Votos y propuestas se envían a un formulario de Google (sin registrarse); los resultados se leen de su hoja publicada en CSV.
const VOTO = {
  form: "https://docs.google.com/forms/d/e/1FAIpQLScPLlFsrlYH12j5rLNJaWHCp9HGu8sSStE1AMFml26cblNJ_Q/formResponse",
  campos: { tipo: "entry.98440694", juego: "entry.821009358", consola: "entry.1142195758", comentario: "entry.1134729666", nombre: "entry.572369646", votante: "entry.150271563" },
  csv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQAApUczNFuseHWG2ZdMSpJ512Mup1z3Kf4VygiYrT5L5TV0nflcnbDbU5suT_z0TsSQhw-T6zl4eNT/pub?gid=441157856&single=true&output=csv",  // hoja de respuestas publicada (Archivo → Compartir → Publicar en la Web → CSV)
  votacion: {
    id: "v1",
    titulo: "Votación 1 · RPG tácticos sin traducir",
    cierre: "2026-12-14",
    opciones: [
      { t: "Front Mission", c: "Nintendo DS · 2007", n: "Solo en inglés", img: "img/voto_front-mission-ds.webp" },
      { t: "Super Robot Wars OG: The Moon Dwellers", c: "PS3 / PS4 · 2016", n: "Nunca salió en Europa", img: "img/voto_moon-dwellers.webp" },
      { t: "Rainbow Moon", c: "PS3 / PS Vita · 2012", n: "Solo en inglés", img: "img/voto_rainbow-moon.webp" },
      { t: "Hero's Saga: Laevatein Tactics", c: "Nintendo DS · 2009", n: "Solo en inglés", img: "img/voto_laevatein-tactics.webp" },
      { t: "Brigandine: Grand Edition", c: "PlayStation · 2000", n: "Solo en japonés", img: "img/voto_brigandine.webp" },
      { t: "Langrisser I & II", c: "PlayStation · 1997", n: "Versión de PS1 solo en japonés", img: "img/voto_langrisser.webp" },
    ],
  },
  // propuestas que llegaron antes por GitHub (se suman a las de la web)
  previas: [
    { j: "Tales of Phantasia X", c: "PSP", v: 1 },
    { j: "Marvel Ultimate Alliance", c: "PlayStation 2", v: 1 },
    { j: "Dragon Quest V", c: "PlayStation 2", v: 1 },
  ],
  ocultas: [],  // propuestas retiradas a mano (ya traducidas, repetidas o inapropiadas), en minúsculas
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
  const corto = { "PlayStation": "PS1", "PlayStation 2": "PS2", "Nintendo DS": "DS", "Xbox 360": "X360" };
  const anio = { "vandal-hearts": "1996", "eternal-eyes": "2000", "stella-deus": "2004", "namco-x-capcom": "2005", "knights-in-the-nightmare": "2008",
    "grand-knights-history": "2011", "el-estigma-de-la-sirena": "JAPÓN", "front-mission-3": "1999", "valkyrie-profile-covenant": "2008",
    "rondo-of-swords": "2007", "operation-darkness": "2007" };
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
      const chapa = i === juegos.length - 1 ? '<small class="chapa-nuevo">NUEVO</small>'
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

// ---------- Envío al formulario ----------
const votante = (() => { let id = lee("votante", null); if (!id) { id = (crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now()); guarda("votante", id); } return id; })();
async function envia(datos) {
  const cuerpo = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...datos, votante })) cuerpo.append(VOTO.campos[k], v ?? "");
  // el formulario no permite leer la respuesta (no-cors): si la petición sale, se da por enviada
  await fetch(VOTO.form, { method: "POST", mode: "no-cors", body: cuerpo });
}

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
async function cargaRespuestas() {
  if (!VOTO.csv) return;
  try {
    const t = await fetch(VOTO.csv + (VOTO.csv.includes("?") ? "&" : "?") + "t=" + Math.floor(Date.now() / 60000)).then((r) => r.text());
    const [cab, ...filas] = csv(t);
    const i = (n) => cab.findIndex((x) => x.trim().toLowerCase() === n);
    const ix = { tipo: i("tipo"), juego: i("juego"), consola: i("consola"), comentario: i("comentario"), votante: i("votante") };
    RESP = filas.map((f) => ({ tipo: f[ix.tipo], juego: f[ix.juego], consola: f[ix.consola], comentario: f[ix.comentario], votante: f[ix.votante] }));
  } catch (e) { RESP = []; }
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
    <article class="candidato${mio === k + 1 ? " elegido" : ""}">
      <div class="cand-img"><img src="${o.img}" alt="${esc(o.t)}" loading="lazy" width="640" height="360"><span class="num">${k + 1}</span></div>
      <div class="cand-txt">
        <h4>${esc(o.t)}</h4>
        <p class="mini">${esc(o.c)} · ${esc(o.n)}</p>
        ${ver ? `<div class="barra"><i style="width:${(n[k] * 100) / max}%"></i></div><p class="mini"><b>${n[k]}</b> ${n[k] === 1 ? "voto" : "votos"}${tot ? ` · ${Math.round((n[k] * 100) / tot)} %` : ""}</p>` : ""}
        ${cerrada() ? "" : `<button class="boton${mio === k + 1 ? "" : " secundario"}" type="button" data-voto="${k + 1}">${mio === k + 1 ? "✓ Tu voto" : mio ? "Cambiar mi voto" : "Votar"}</button>`}
      </div>
    </article>`).join("");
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
function propuestas() {
  const g = {};
  const suma = (j, c, quien, n = 1) => {
    const k = clave(j); if (!k || k.length < 2 || VOTO.ocultas.includes(k) || /https?:|www\./i.test(j)) return;
    g[k] ||= { j: j.trim().slice(0, 70), c: c || "", quienes: new Set(), extra: 0 };
    if (quien) g[k].quienes.add(quien); else g[k].extra += n;
    if (!g[k].c && c) g[k].c = c;
  };
  VOTO.previas.forEach((p) => suma(p.j, p.c, null, p.v));
  RESP.filter((r) => r.tipo === "propuesta" || r.tipo === "apoyo").forEach((r) => suma(r.juego, r.consola, r.votante));
  lee("apoyos", []).forEach((a) => suma(a.j, a.c, votante));
  return Object.entries(g).map(([k, x]) => ({ k, j: x.j, c: x.c, v: x.quienes.size + x.extra, mio: x.quienes.has(votante) }))
    .sort((a, b) => b.v - a.v || a.j.localeCompare(b.j));
}
function pintaPropuestas() {
  const ol = $("#propuestas"); if (!ol) return;
  const todas = propuestas();
  const cons = [...new Set(todas.map((p) => p.c).filter(Boolean))].sort();
  const chips = $("#chips-propuesta");
  if (!cons.includes(filtroProp)) filtroProp = "Todas";
  chips.innerHTML = ["Todas", ...cons].map((c) => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === filtroProp}">${esc(c)}</button>`).join("");
  const q = clave($("#buscar-propuesta").value);
  const vis = todas.filter((p) => (filtroProp === "Todas" || p.c === filtroProp) && (!q || p.k.includes(q))).slice(0, 25);
  ol.innerHTML = vis.length ? vis.map((p) => `
    <li><span class="votos-prop"><b>${p.v}</b></span><span class="nom-prop">${esc(p.j)}${p.c ? ` <small class="mini">${esc(p.c)}</small>` : ""}</span>
    <button type="button" class="mas1" data-j="${esc(p.j)}" data-c="${esc(p.c)}" ${p.mio ? "disabled" : ""} aria-label="Apoyar ${esc(p.j)}">${p.mio ? "✓" : "+1"}</button></li>`).join("")
    : `<li class="mini">Aún no hay propuestas${q || filtroProp !== "Todas" ? " con ese filtro" : ""}. ¡Sé el primero!</li>`;
}
$("#chips-propuesta")?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; filtroProp = b.dataset.c; pintaPropuestas(); });
$("#buscar-propuesta")?.addEventListener("input", pintaPropuestas);
$("#propuestas")?.addEventListener("click", async (e) => {
  const b = e.target.closest(".mas1"); if (!b || b.disabled) return;
  b.disabled = true;
  try {
    await envia({ tipo: "apoyo", juego: b.dataset.j, consola: b.dataset.c });
    guarda("apoyos", [...lee("apoyos", []), { j: b.dataset.j, c: b.dataset.c }]); pintaPropuestas();
  } catch (err) { b.disabled = false; }
});
$("#form-propuesta")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, est = $("#propuesta-estado"), bt = f.querySelector("button");
  const j = f.juego.value.trim(), c = f.consola.value;
  if (j.length < 2) return;
  const ya = propuestas().find((p) => p.k === clave(j));
  bt.disabled = true; bt.textContent = "Enviando…";
  try {
    await envia({ tipo: ya ? "apoyo" : "propuesta", juego: j, consola: c, comentario: f.comentario.value.trim() });
    guarda("apoyos", [...lee("apoyos", []), { j: ya ? ya.j : j, c }]);
    est.textContent = ya ? `«${ya.j}» ya estaba propuesto: te hemos sumado a su lista de apoyos. ¡Gracias!` : `¡Gracias! «${j}» ya está en la lista de propuestas.`;
    f.reset(); pintaPropuestas();
  } catch (err) { est.textContent = "No se pudo enviar. Revisa tu conexión y vuelve a intentarlo."; }
  bt.disabled = false; bt.textContent = "Enviar propuesta";
});

(async () => { pintaVotacion(); pintaPropuestas(); await cargaRespuestas(); pintaVotacion(); pintaPropuestas(); })();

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
