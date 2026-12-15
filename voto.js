// Filtro del catálogo por consola, buzón de propuestas y suscripción a las novedades.
// Desde diciembre de 2026 no hay votaciones: cada propuesta llega con un argumento y Alesssro elige los juegos.
// Proponer exige «Iniciar sesión con Google» (evita el spam): el script de Google (VOTO.api) comprueba el token y guarda un
// código anónimo por cuenta. Máximo 3 propuestas por cuenta y semana (lo impone el servidor).
const VOTO = {
  api: "https://script.google.com/macros/s/AKfycbxrzX_nh-IQOO71qqzqtlZBSQ2CTEgQmn3XFzmGq5-Dlgam0kgO6jx-_YIzTd6ElCHtoQ/exec",   // aplicación web «Traducciones Alesssro · Votos verificados» (POST)
  clientId: "265158538583-i58pdbfq3peih4fk5unh6mhjhk716rtt.apps.googleusercontent.com",
  maxSemana: 3,
  minArgumento: 80,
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
    ? `<b>✓ Sesión iniciada.</b> ${quedan === null ? `Puedes enviar hasta ${VOTO.maxSemana} propuestas cada semana.` : quedan > 0 ? `Te ${quedan === 1 ? "queda" : "quedan"} <b>${quedan}</b> de ${VOTO.maxSemana} propuestas esta semana.` : "Ya has enviado tus " + VOTO.maxSemana + " propuestas de esta semana."} <button type="button" class="enlace" id="salir-google">Salir</button>`
    : `<b>🔒 Entra para proponer.</b> Se pide una cuenta de Google para evitar el spam. <span class="tenue">No vemos ni guardamos tu email. <a href="privacidad.html">Privacidad</a></span>`;
  $("#boton-google").hidden = !!credencial;
  if (msg) { const m = $("#acceso-msg"); m.textContent = msg; m.hidden = false; }
}
async function alEntrar(resp) {
  credencial = resp.credential;
  try { sessionStorage.setItem("cred_g", JSON.stringify({ t: credencial, exp: expDe(credencial) })); } catch (e) {}
  pintaSesion();
  try { const r = await llamaApi({ accion: "yo" }); if (r.ok && typeof r.quedan === "number") { quedan = r.quedan; pintaSesion(); } } catch (e) {}
  if (pendiente) { const f = pendiente; pendiente = null; f(); }
}
function pideSesion(accion) {
  pendiente = accion;
  pintaSesion("Primero entra con tu cuenta de Google (botón de arriba). En cuanto entres, se enviará tu propuesta.");
  $("#acceso-voto")?.scrollIntoView({ behavior: "smooth", block: "center" });
  try { google.accounts.id.prompt(); } catch (e) {}
}
// Devuelve { ok, motivo } — motivo: "ya" (ya lo votó con esta cuenta), "sesion", "limite", "datos", "red"
async function envia(datos) {
  if (!credencial) return { ok: false, motivo: "sesion" };
  let r;
  try { r = await llamaApi({ accion: "votar", ...datos, disp: dispId(), aparato: await huella() }); } catch (e) { return { ok: false, motivo: "red" }; }
  if (typeof r.quedan === "number") { quedan = r.quedan; pintaSesion(); }
  if (r.motivo === "sesion") { credencial = null; try { sessionStorage.removeItem("cred_g"); } catch (e) {} pintaSesion(); }
  return r;
}
const MOTIVO = { ya: "Ya has propuesto ese juego esta semana con esta cuenta.", limite: "Has llegado al máximo por hoy. ¡Vuelve mañana!",
  nombre: "Ese nombre de usuario no se puede usar o ya lo tiene otra persona: elige otro.",
  datos: "Ese nombre de juego no es válido o el texto lleva un enlace: quítalo y vuelve a enviarlo.", argumento: "Cuéntame un poco más: hacen falta al menos 80 letras.",
  red: "No se pudo enviar. Revisa tu conexión y vuelve a intentarlo.", ocupado: "Hay mucha gente enviando ahora mismo; prueba otra vez en unos segundos.",
  sesion: "Tu sesión ha caducado: vuelve a entrar con Google.",
  maximo: "Ya has enviado tus 3 propuestas de esta semana. El lunes podrás enviar más.",
  aparato: "Desde este aparato ya se han enviado propuestas esta semana con otra cuenta de Google.",
  version: "La página está desactualizada: recárgala (F5) y vuelve a intentarlo.",
  palabras: "Tu propuesta lleva algún insulto o palabra malsonante. Cámbialo y vuelve a enviarla." };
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

// ---------- Buzón de propuestas ----------
(() => {
  const f = $("#form-propuesta"); if (!f) return;
  const est = $("#propuesta-estado"), bt = f.querySelector("button"), cl = $("#cuenta-letras");
  const letras = () => {
    const n = f.comentario.value.trim().length;
    cl.textContent = n < VOTO.minArgumento ? `Mínimo ${VOTO.minArgumento} letras${n ? `: faltan ${VOTO.minArgumento - n}` : ""}.` : `${n} de 1.000 letras.`;
  };
  f.usuario.value = lee("usuario", "");
  f.comentario.addEventListener("input", letras);
  async function propone() {
    const j = f.juego.value.trim(), com = f.comentario.value.trim(), us = f.usuario.value.trim();
    if (us.length < 2) { est.textContent = "Escribe el nombre de usuario con el que quieres firmar."; f.usuario.focus(); return; }
    if (j.length < 2) { est.textContent = "Escribe el nombre del juego."; f.juego.focus(); return; }
    if (com.length < VOTO.minArgumento) { est.textContent = MOTIVO.argumento; f.comentario.focus(); return; }
    if (!credencial) { est.textContent = "Entra con tu cuenta de Google (arriba) y se enviará tu propuesta."; pideSesion(propone); return; }
    bt.disabled = true; bt.textContent = "Enviando…";
    const r = await envia({ tipo: "propuesta", usuario: us, juego: j, consola: f.consola.value, comentario: com });
    if (r.ok) { est.textContent = `¡Gracias, ${us}! He recibido tu propuesta de «${j}». Ya está publicada en el mural.`; guarda("usuario", us); f.reset(); f.usuario.value = us; letras();
      dispatchEvent(new Event("propuesta-nueva")); }
    else if (r.motivo === "sesion") { pideSesion(propone); est.textContent = MOTIVO.sesion; }
    else est.textContent = MOTIVO[r.motivo] || MOTIVO.red;
    bt.disabled = false; bt.textContent = "Enviar propuesta";
  }
  f.addEventListener("submit", (e) => { e.preventDefault(); propone(); });
})();

// ---------- Mural: propuestas publicadas al momento (filtro de palabras malsonantes), firmadas con el nombre de usuario ----------
(async () => {
  const ol = $("#mural-lista"), portada = $("#mural-portada"), mas = $("#mural-mas"), busca = $("#buscar-propuesta");
  if (!ol) return;
  const lista = async (u) => { try { const x = await (await fetch(u)).json(); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  const dia = (f) => { const m = /^(\d+)\/(\d+)\/(\d+)/.exec(f || ""); return m ? new Date(Date.UTC(+m[3], m[2] - 1, +m[1])).toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "UTC" }) : ""; };
  const tarjeta = (p) => `<li class="prop${p.e ? " con-estado" : ""}">
    <div class="prop-cab"><div><h4>${esc(p.j)}</h4><small>${esc(p.c)}</small></div>${p.e ? `<span class="estado-eleg">${esc(p.e)}</span>` : ""}</div>
    <p class="prop-txt">${esc(p.t)}</p>
    ${p.r ? `<p class="prop-resp"><b>Alesssro responde:</b> ${esc(p.r)}</p>` : ""}
    <p class="prop-pie"><span class="avatar" aria-hidden="true">${esc([...(p.u || "?")][0].toUpperCase())}</span><b>${esc(p.u || "Anónimo")}</b><small>${esc(dia(p.f))}</small></p></li>`;
  let todas = await lista("js/propuestas_anteriores.json"), tope = 9;
  const pinta = () => {
    const q = clave(busca.value), vis = todas.filter((p) => !q || clave(`${p.j} ${p.c} ${p.u}`).includes(q));
    ol.innerHTML = vis.slice(0, tope).map(tarjeta).join("") || '<li class="mini">No hay propuestas con esa búsqueda. ¡Escribe la primera!</li>';
    mas.hidden = vis.length <= tope;
    portada.innerHTML = todas.slice(0, 3).map(tarjeta).join("");
  };
  busca.addEventListener("input", () => { tope = 9; pinta(); });
  mas.addEventListener("click", () => { tope += 9; pinta(); });
  pinta();
  const anteriores = todas;
  const carga = async (t) => { const nuevas = await lista(VOTO.api + "?propuestas=1&t=" + t); if (nuevas.length) { todas = nuevas.concat(anteriores); pinta(); } };
  await carga(Math.floor(Date.now() / 60000));
  addEventListener("propuesta-nueva", () => carga(Date.now()));
})();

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
