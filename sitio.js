// Configuración del sitio: cambiar aquí si cambia la cuenta o se añade un juego.
const CFG = {
  github: "alesssro",
  repo: "alesssro.github.io",          // el mismo repositorio sirve la web (GitHub Pages) y los parches (Releases)
  kofi: "alesssro",                    // usuario de Ko-fi (ko-fi.com/<usuario>); vacío = botones ocultos
  // juego -> etiqueta del release y nombres de los archivos subidos
  juegos: {
    "berwick-saga": { tag: "berwick-saga-v1.0", win: "Parche-Berwick-Saga-Espanol.exe", linux: "Parche-Berwick-Saga-Espanol-Linux-SteamDeck" },
    "ragnarok-tactics": { tag: "ragnarok-tactics-v1.0", win: "Parche-Ragnarok-Tactics-Espanol.exe", linux: "Parche-Ragnarok-Tactics-Espanol-Linux-SteamDeck" },
    "dragon-shadow-spell": { tag: "dragon-shadow-spell-v1.0.2", win: "Parche-Dragon-Shadow-Spell-Espanol.exe", linux: "Parche-Dragon-Shadow-Spell-Espanol-Linux-SteamDeck" },
    "tear-ring-saga": { tag: "tear-ring-saga-v1.0", win: "Parche-Tear-Ring-Saga-Espanol.exe", linux: "Parche-Tear-Ring-Saga-Espanol-Linux-SteamDeck" },
    "ginga999": { tag: "ginga999-v1.0", win: "Parche-Ginga-Tetsudou-999-DS-Espanol.exe", linux: "Parche-Ginga-Tetsudou-999-DS-Espanol-Linux-SteamDeck" },
    "nora": { tag: "nora-v1.0", win: "Parche-Nora-to-Toki-no-Koubou-Kiri-no-Mori-no-Majo-Espanol.exe", linux: "Parche-Nora-to-Toki-no-Koubou-Kiri-no-Mori-no-Majo-Espanol-Linux-SteamDeck" },
    "front-mission-2089": { tag: "front-mission-2089-v1.0", win: "Parche-Front-Mission-2089-Border-of-Madness-Espanol.exe", linux: "Parche-Front-Mission-2089-Border-of-Madness-Espanol-Linux-SteamDeck" },
    "venus-braves": { tag: "venus-braves-v1.0", win: "Parche-Venus-Braves-Espanol.exe", linux: "Parche-Venus-Braves-Espanol-Linux-SteamDeck" },
    "project-x-zone": { tag: "project-x-zone-v1.0", win: "Parche-Project-X-Zone-Espanol.exe", linux: "Parche-Project-X-Zone-Espanol-Linux-SteamDeck" },
    "ore-no-shikabane": { tag: "ore-no-shikabane-v1.0", win: "Parche-Ore-no-Shikabane-Espanol.exe", linux: "Parche-Ore-no-Shikabane-Espanol-Linux-SteamDeck" },
    "seven-pirates": { tag: "seven-pirates-v1.0", win: "Parche-Seven-Pirates-Espanol.exe", linux: "Parche-Seven-Pirates-Espanol-Linux-SteamDeck", xdelta: "Parche-Seven-Pirates-Espanol-xdelta.zip", bps: "Parche-Seven-Pirates-Espanol-bps.zip", sinMovil: true },
    "eldorado-gate": { tag: "eldorado-gate-v1.0.1", win: "Parche-Eldorado-Gate-Vol{v}-Espanol.exe", linux: "Parche-Eldorado-Gate-Vol{v}-Espanol-Linux-SteamDeck", xdelta: "Parches-Eldorado-Gate-Espanol-xdelta.zip", bps: "Parches-Eldorado-Gate-Espanol-bps.zip", vols: 7 },
    "molmorth": { tag: "molmorth-v1.0", win: "Parche-Molmorth-Espanol.exe", linux: "Parche-Molmorth-Espanol-Linux-SteamDeck" },
    "devil-survivor-overclocked": { tag: "devil-survivor-overclocked-v1.1.1", win: "Parche-Devil-Survivor-Overclocked-Espanol.exe", linux: "Parche-Devil-Survivor-Overclocked-Espanol-Linux-SteamDeck" },
    "raidou-2": { tag: "raidou-2-v1.0", win: "Parche-Raidou-Kuzunoha-2-Espanol.exe", linux: "Parche-Raidou-Kuzunoha-2-Espanol-Linux-SteamDeck" },
    "spectral-souls": { tag: "spectral-souls-v1.0.1", win: "Parche-Spectral-Souls-Espanol.exe", linux: "Parche-Spectral-Souls-Espanol-Linux-SteamDeck" },
    "tales-of-innocence": { tag: "tales-of-innocence-v1.0", win: "Parche-Tales-of-Innocence-Espanol.exe", linux: "Parche-Tales-of-Innocence-Espanol-Linux-SteamDeck" },
    "digital-devil-saga-2": { tag: "digital-devil-saga-2-v1.0", win: "Parche-Digital-Devil-Saga-2-Espanol.exe", linux: "Parche-Digital-Devil-Saga-2-Espanol-Linux-SteamDeck" },
    "digital-devil-saga": { tag: "digital-devil-saga-v1.0", win: "Parche-Digital-Devil-Saga-Espanol.exe", linux: "Parche-Digital-Devil-Saga-Espanol-Linux-SteamDeck" },
    "endless-frontier-exceed": { tag: "endless-frontier-exceed-v1.0.1", win: "Parche-Endless-Frontier-EXCEED-Espanol.exe", linux: "Parche-Endless-Frontier-EXCEED-Espanol-Linux-SteamDeck" },
    "shadow-hearts": { tag: "shadow-hearts-v1.0.1", win: "Parche-Shadow-Hearts-Espanol.exe", linux: "Parche-Shadow-Hearts-Espanol-Linux-SteamDeck" },
    "endless-frontier": { tag: "endless-frontier-v1.0.1", win: "Parche-Endless-Frontier-Espanol.exe", linux: "Parche-Endless-Frontier-Espanol-Linux-SteamDeck" },
    "london-seirei-tanteidan": { tag: "london-seirei-tanteidan-v1.0", win: "Parche-London-Seirei-Tanteidan-Espanol.exe", linux: "Parche-London-Seirei-Tanteidan-Espanol-Linux-SteamDeck" },
    "raidou": { tag: "raidou-v1.0", win: "Parche-Raidou-Kuzunoha-Espanol.exe", linux: "Parche-Raidou-Kuzunoha-Espanol-Linux-SteamDeck" },
    "tales-of-the-tempest": { tag: "tales-of-the-tempest-v1.0.2", win: "Parche-Tales-of-the-Tempest-Espanol.exe", linux: "Parche-Tales-of-the-Tempest-Espanol-Linux-SteamDeck" },
    "eternal-poison": { tag: "eternal-poison-v1.0.1", win: "Parche-Eternal-Poison-Espanol.exe", linux: "Parche-Eternal-Poison-Espanol-Linux-SteamDeck" },
    "black-matrix-zero": { tag: "black-matrix-zero-v1.0.3", win: "Parche-Black-Matrix-Zero-Espanol.exe", linux: "Parche-Black-Matrix-Zero-Espanol-Linux-SteamDeck" },
    "ash": { tag: "ash-v1.0.2", win: "Parche-ASH-Espanol.exe", linux: "Parche-ASH-Espanol-Linux-SteamDeck" },
    "front-mission-ds": { tag: "front-mission-ds-v1.0.2", win: "Parche-Front-Mission-DS-Espanol.exe", linux: "Parche-Front-Mission-DS-Espanol-Linux-SteamDeck" },
    "operation-darkness": { tag: "operation-darkness-v1.1", win: "Parche-Operation-Darkness-Espanol.exe", linux: "Parche-Operation-Darkness-Espanol-Linux-SteamDeck" },
    "rondo-of-swords": { tag: "rondo-of-swords-v1.3.1", win: "Parche-Rondo-of-Swords-Espanol.exe", linux: "Parche-Rondo-of-Swords-Espanol-Linux-SteamDeck" },
    "valkyrie-profile-covenant": { tag: "valkyrie-profile-covenant-v1.0.1", win: "Parche-Valkyrie-Covenant-Espanol.exe", linux: "Parche-Valkyrie-Covenant-Espanol-Linux-SteamDeck" },
    "front-mission-3": { tag: "front-mission-3-v1.0.2", win: "Parche-Front-Mission-3-Espanol.exe", linux: "Parche-Front-Mission-3-Espanol-Linux-SteamDeck" },
    "el-estigma-de-la-sirena": { tag: "ningyo-no-rakuin-v1.0", win: "Parche-Ningyo-no-Rakuin-Espanol.exe", linux: "Parche-Ningyo-no-Rakuin-Espanol-Linux-SteamDeck" },
    "grand-knights-history": { tag: "grand-knights-history-v1.1.3", win: "Parche-Grand-Knights-History-Espanol.exe", linux: "Parche-Grand-Knights-History-Espanol-Linux-SteamDeck" },
    "knights-in-the-nightmare": { tag: "knights-in-the-nightmare-v1.0.5", win: "Parche-Knights-in-the-Nightmare-Espanol.exe", linux: "Parche-Knights-in-the-Nightmare-Espanol-Linux-SteamDeck" },
    "namco-x-capcom": { tag: "namco-x-capcom-v1.4.2", win: "Parche-Namco-x-Capcom-Espanol.exe", linux: "Parche-Namco-x-Capcom-Espanol-Linux-SteamDeck" },
    "stella-deus":    { tag: "stella-deus-v1.2",    win: "Parche-Stella-Deus-Espanol.exe",    linux: "Parche-Stella-Deus-Espanol-Linux-SteamDeck", sinBps: true },
    "vandal-hearts":  { tag: "vandal-hearts-v1.0.1",  win: "Parche-Vandal-Hearts-Espanol.exe",  linux: "Parche-Vandal-Hearts-Espanol-Linux-SteamDeck" },
    "eternal-eyes":   { tag: "eternal-eyes-v1.0.1",   win: "Parche-Eternal-Eyes-Espanol.exe",   linux: "Parche-Eternal-Eyes-Espanol-Linux-SteamDeck" },
  },
};

const base = `https://github.com/${CFG.github}/${CFG.repo}`;

// botones de descarga de cada juego (enlazan directamente a GitHub, que sirve los archivos desde su red mundial)
document.querySelectorAll(".descargas").forEach((caja) => {
  const j = CFG.juegos[caja.dataset.juego];
  if (!j) return;
  const url = (f) => `${base}/releases/download/${j.tag}/${f}`;
  const tam = caja.dataset.tam ? ` <small>${caja.dataset.tam}</small>` : "";
  if (j.vols) {
    const fila = (txt, cls, f) => `<div class="vols"><span class="vols-t">${txt}</span>` +
      Array.from({ length: j.vols }, (_, i) => `<a class="boton descarga${cls}" href="${url(f.replace("{v}", i + 1))}">Vol. ${i + 1}</a>`).join("") + `</div>`;
    caja.innerHTML = fila("⬇ Windows", "", j.win) + fila("⬇ Linux / Steam Deck", " secundario", j.linux) +
      `<a class="mini" href="${url(j.xdelta)}">Parches .xdelta (${j.vols} volúmenes)</a>` +
      `<a class="mini" href="${url(j.bps)}">Parches .bps (${j.vols} volúmenes)</a>` +
      `<a class="mini" href="${base}/releases/tag/${j.tag}">Notas de la versión</a>` +
      `<a class="boton descarga secundario movil" href="movil.html#${caja.dataset.juego}-vol1">📱 Solo móvil: parchear sin PC</a>`;
    return;
  }
  caja.innerHTML =
    `<a class="boton descarga" href="${url(j.win)}">⬇ Windows${tam}</a>` +
    `<a class="boton descarga secundario" href="${url(j.linux)}">⬇ Linux / Steam Deck${tam}</a>` +
    `<a class="mini" href="${url(j.xdelta || j.win.replace(".exe", ".xdelta"))}">Parche .xdelta</a>` +
    (j.sinBps ? "" : `<a class="mini" href="${url(j.bps || j.win.replace(".exe", ".bps"))}">Parche .bps</a>`) +
    `<a class="mini" href="${base}/releases/tag/${j.tag}">Notas de la versión</a>` +
    (j.sinMovil ? "" : `<a class="boton descarga secundario movil" href="movil.html#${caja.dataset.juego}">📱 Solo móvil: parchear sin PC</a>`);
});

// Ko-fi (si aún no hay cuenta, se ocultan los botones y la sección de apoyo) y página de avisos
if (!CFG.kofi) {
  document.querySelectorAll("[data-kofi], #apoyar").forEach((e) => (e.style.display = "none"));
}
if (CFG.kofi) document.querySelectorAll("[data-kofi]").forEach((a) => {
  a.href = `https://ko-fi.com/${CFG.kofi}`;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll("[data-github-issues]").forEach((a) => (a.href = `${base}/issues`));

// galería: clic en una captura para verla en grande
document.querySelectorAll(".galeria > img").forEach((img) => {
  img.addEventListener("click", () => {
    const v = document.createElement("div");
    v.className = "visor";
    v.innerHTML = `<img src="${img.src}" alt="${img.alt}">`;
    v.addEventListener("click", () => v.remove());
    document.body.appendChild(v);
  });
});

// tráileres: se cambia la miniatura por el reproductor de YouTube (sin cookies) solo al pulsar
document.querySelectorAll(".galeria .yt[data-yt]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
    f.title = a.getAttribute("aria-label") || "Tráiler";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    a.replaceChildren(f);
    a.removeAttribute("href");
  });
});

// Contador de visitas anónimo (sin cookies, sin guardar nada en el dispositivo, sin IP): suma 1 al día con el dominio de origen
// y la sección. Lo recibe el script de Google de las votaciones (accion "visita"); el panel lo lee con ?visitas=1.
(() => {
  if (navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent) || location.hostname !== "alesssro.github.io") return;
  let origen = "directo";
  try {
    const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "").replace(/^m\./, "") : "";
    if (r && r !== location.hostname) origen = r;
    else if (r) origen = "interno";
  } catch (e) {}
  const seccion = (location.hash || "").replace(/[^a-z0-9\-#]/gi, "").slice(0, 40) || (location.pathname.replace(/\/|\.html$/g, "") ? "#" + location.pathname.replace(/\/|\.html$/g, "") : "#inicio");
  const api = "https://script.google.com/macros/s/AKfycbxrzX_nh-IQOO71qqzqtlZBSQ2CTEgQmn3XFzmGq5-Dlgam0kgO6jx-_YIzTd6ElCHtoQ/exec";
  try { fetch(api, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ accion: "visita", origen, seccion }) }); } catch (e) {}
})();

// ---------- Parches actualizados (08/12/2026) ----------
// Cada ficha actualizada lleva data-actualizado="AAAA-MM-DD" y data-version. Las de los últimos 30 días salen en el
// bloque «Parches actualizados» de arriba, con su última nota abierta en la ficha. Para una actualización nueva basta
// con cambiar esos dos datos (y la etiqueta «↻ Actualizado el…» de la ficha).
(() => {
  const DIAS = 30, hoy = Date.now();
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const corto = { "PlayStation": "PS1", "PlayStation 2": "PS2", "Nintendo DS": "DS", "Xbox 360": "X360", "Game Boy Advance": "GBA" };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const recientes = [...document.querySelectorAll("article.juego[data-actualizado]")]
    .filter((a) => (hoy - Date.parse(a.dataset.actualizado + "T12:00:00")) / 864e5 <= DIAS)
    .map((a, i) => ({ a, i })).sort((x, y) => y.a.dataset.actualizado.localeCompare(x.a.dataset.actualizado) || y.i - x.i).map((x) => x.a);
  recientes.forEach((a) => { const d = a.querySelector(".novedades"); if (d) d.open = true; });
  const lista = document.getElementById("act-lista"), sec = document.getElementById("actualizados");
  if (!lista || !sec || !recientes.length) return;
  lista.innerHTML = recientes.map((a) => {
    const f = a.dataset.actualizado, nombre = a.querySelector("h3")?.textContent.trim() || a.id;
    const consola = a.querySelector(".etiquetas span")?.textContent.trim() || "";
    const img = a.querySelector(".galeria > img");
    const nota = a.querySelector(".novedades li")?.textContent.trim() || "";
    return `<li><a class="act-item" href="#${esc(a.id)}">
      ${img ? `<img src="${esc(img.getAttribute("src"))}" alt="" loading="lazy" width="96" height="72">` : ""}
      <span class="act-txt"><span class="act-meta">${esc(corto[consola] || consola)} · ${+f.slice(8)} ${meses[+f.slice(5, 7) - 1]}</span>
      <b>${esc(nombre)} <span class="act-v">v${esc(a.dataset.version)}</span></b>
      <small>${esc(nota)}</small></span></a></li>`;
  }).join("");
  if (recientes.length > 3) {        // en el móvil solo se ven 3; el resto con un botón
    lista.classList.add("plegada");
    lista.insertAdjacentHTML("afterend", `<button type="button" class="act-mas boton secundario" id="act-mas">Ver las ${recientes.length} actualizaciones</button>`);
    document.getElementById("act-mas").addEventListener("click", (e) => { lista.classList.remove("plegada"); e.currentTarget.remove(); });
  }
  sec.hidden = false;
})();
