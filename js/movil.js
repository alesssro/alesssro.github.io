/* Traducciones Alesssro · parcheador para móviles.
   Aplica en el navegador el mismo parche (.apz) que llevan los parcheadores de PC:
   cabecera JSON + registros [u64 desplazamiento | u32 tamaño | u32 tamaño comprimido | zstd].
   El juego resultante se arma como un Blob con trozos del archivo original y los bloques
   traducidos, sin cargar el juego entero en memoria. Necesita fzstd (js/fzstd.js). */
(function (raiz) {
  "use strict";
  const TROZO = 8 * 1024 * 1024;

  // ---------- SHA-1 por trozos (crypto.subtle no admite huellas incrementales)
  function Sha1() {
    this.h = new Int32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]);
    this.w = new Int32Array(80);
    this.resto = new Uint8Array(64);
    this.nr = 0;
    this.total = 0;
  }
  Sha1.prototype.bloque = function (b, o) {
    const w = this.w, h = this.h;
    for (let i = 0; i < 16; i++, o += 4) w[i] = (b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3];
    for (let i = 16; i < 80; i++) { const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]; w[i] = (x << 1) | (x >>> 31); }
    let a = h[0], bb = h[1], c = h[2], d = h[3], e = h[4];
    for (let i = 0; i < 80; i++) {
      let f, k;
      if (i < 20) { f = (bb & c) | (~bb & d); k = 0x5a827999; }
      else if (i < 40) { f = bb ^ c ^ d; k = 0x6ed9eba1; }
      else if (i < 60) { f = (bb & c) | (bb & d) | (c & d); k = 0x8f1bbcdc; }
      else { f = bb ^ c ^ d; k = 0xca62c1d6; }
      const t = (((a << 5) | (a >>> 27)) + f + e + k + w[i]) | 0;
      e = d; d = c; c = (bb << 30) | (bb >>> 2); bb = a; a = t;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + bb) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0; h[4] = (h[4] + e) | 0;
  };
  Sha1.prototype.update = function (u8) {
    let i = 0;
    this.total += u8.length;
    if (this.nr) {
      while (this.nr < 64 && i < u8.length) this.resto[this.nr++] = u8[i++];
      if (this.nr < 64) return;
      this.bloque(this.resto, 0); this.nr = 0;
    }
    for (; i + 64 <= u8.length; i += 64) this.bloque(u8, i);
    while (i < u8.length) this.resto[this.nr++] = u8[i++];
  };
  Sha1.prototype.hex = function () {
    const bits = this.total * 8, fin = new Uint8Array(this.nr < 56 ? 64 - this.nr : 128 - this.nr);
    fin[0] = 0x80;
    const dv = new DataView(fin.buffer);
    dv.setUint32(fin.length - 8, Math.floor(bits / 0x100000000));
    dv.setUint32(fin.length - 4, bits >>> 0);
    this.update(fin);
    return Array.from(this.h, (x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  };

  async function sha1Blob(blob, progreso) {
    const s = new Sha1();
    for (let p = 0; p < blob.size; p += TROZO) {
      s.update(new Uint8Array(await blob.slice(p, p + TROZO).arrayBuffer()));
      if (progreso) progreso(Math.min(1, (p + TROZO) / blob.size));
    }
    return s.hex();
  }

  // Copia el resultado en trozos propios de 8 MB mientras calcula la huella: así al guardar ya no
  // depende de miles de trocitos del archivo original (en algunos móviles la descarga no empezaba).
  async function compactar(blob, progreso) {
    const s = new Sha1(), partes = [];
    for (let p = 0; p < blob.size; p += TROZO) {
      const u8 = new Uint8Array(await blob.slice(p, p + TROZO).arrayBuffer());
      s.update(u8); partes.push(new Blob([u8]));
      if (progreso) progreso(Math.min(1, (p + TROZO) / blob.size));
    }
    return { blob: new Blob(partes, { type: "application/octet-stream" }), sha1: s.hex() };
  }

  // ---------- ROM de DS recortadas: se completa el relleno igual que el parcheador de PC
  async function usadoDS(file) {
    const h = new DataView(await file.slice(0x80, 0x84).arrayBuffer());
    return h.byteLength === 4 ? h.getUint32(0, true) : 0;
  }
  function relleno(desde, hasta, cerosHasta) {
    const partes = [];
    const z = Math.min(hasta, Math.max(desde, cerosHasta || 0));
    if (z > desde) partes.push(new Blob([new Uint8Array(z - desde)]));
    let p = z;
    const MB = 4 * 1024 * 1024, ff = new Uint8Array(Math.min(MB, Math.max(0, hasta - z))).fill(0xff);
    while (p < hasta) { const n = Math.min(MB, hasta - p); partes.push(new Blob([n === ff.length ? ff : ff.subarray(0, n)])); p += n; }
    return new Blob(partes);
  }

  // Devuelve el archivo original listo (con el relleno si era una ROM de DS recortada) o un error claro
  async function prepararOrigen(file, j) {
    if (file.size === j.origen.tamano) return file;
    if (j.ds && file.size < j.origen.tamano) {
      const u = await usadoDS(file);
      if (u > 0 && file.size >= u) return new Blob([file, relleno(file.size, j.origen.tamano, j.origen.ceros_hasta)]);
    }
    const e = new Error("tamano"); e.tam = file.size; throw e;
  }

  // ---------- lector por trozos de las partes del parche
  function Lector(urls, fetchFn, alLeer) {
    this.urls = urls; this.i = 0; this.fetchFn = fetchFn; this.alLeer = alLeer;
    this.buf = new Uint8Array(0); this.pos = 0; this.rd = null; this.leido = 0;
  }
  Lector.prototype.trozo = async function () {
    for (;;) {
      if (!this.rd) {
        if (this.i >= this.urls.length) return null;
        const r = await this.fetchFn(this.urls[this.i++]);
        if (!r.ok) throw new Error("red");
        this.rd = r.body.getReader();
      }
      const { done, value } = await this.rd.read();
      if (done) { this.rd = null; continue; }
      this.leido += value.length;
      if (this.alLeer) this.alLeer(this.leido);
      return value;
    }
  };
  Lector.prototype.leer = async function (n) {
    while (this.buf.length - this.pos < n) {
      const t = await this.trozo();
      if (!t) throw new Error("parche");
      const quedan = this.buf.length - this.pos, nb = new Uint8Array(quedan + t.length);
      nb.set(this.buf.subarray(this.pos)); nb.set(t, quedan);
      this.buf = nb; this.pos = 0;
    }
    const out = this.buf.subarray(this.pos, this.pos + n);
    this.pos += n;
    return out;
  };

  // ---------- aplicar el parche
  // opciones: { origen (Blob ya preparado), juego, fetchFn, alDescargar(bytes), alAplicar(frac) }
  async function aplicar(o) {
    const j = o.juego, src = o.origen, fz = raiz.fzstd;
    const L = new Lector(j.partes, o.fetchFn || ((u) => fetch(u, { cache: "no-cache" })), o.alDescargar);
    const magia = new TextDecoder().decode(await L.leer(8));
    if (magia !== "ALSRAPZ1" && magia !== "ALSRAPZ2") throw new Error("parche");
    const n = new DataView((await L.leer(4)).slice().buffer).getUint32(0, true);
    const cab = JSON.parse(new TextDecoder().decode(await L.leer(n)));
    if (cab.origen.sha1 !== j.origen.sha1 || cab.salida.sha1 !== j.salida.sha1) throw new Error("parche");
    const total = cab.salida.tamano, partes = [];
    let cur = 0;
    if (magia === "ALSRAPZ2") {
      // formato 2 (DS): operaciones [u32 largo | u64 origen]; origen = ~0 -> datos nuevos, si no, trozo de ese punto del original
      const u32 = async () => new DataView((await L.leer(4)).slice().buffer).getUint32(0, true);
      const nops = await u32(), ops = fz.decompress(await L.leer(await u32())), nuevos = fz.decompress(await L.leer(await u32()));
      if (ops.length !== nops * 12) throw new Error("parche");
      const dv = new DataView(ops.buffer, ops.byteOffset, ops.length);
      let d = 0;
      for (let i = 0; i < ops.length; i += 12) {
        const n = dv.getUint32(i, true), bajo = dv.getUint32(i + 4, true), alto = dv.getUint32(i + 8, true);
        if (bajo === 0xffffffff && alto === 0xffffffff) { partes.push(nuevos.subarray(d, d + n)); d += n; }
        else { const o2 = bajo + alto * 0x100000000; partes.push(src.slice(o2, o2 + n)); }
        cur += n;
      }
      if (cur !== total || d !== nuevos.length) throw new Error("parche");
      if (o.alAplicar) o.alAplicar(1);
      return { blob: new Blob(partes, { type: "application/octet-stream" }), cab };
    }
    const hueco = (hasta) => {
      if (hasta <= cur) return;
      const a = Math.min(hasta, src.size);
      if (a > cur) partes.push(src.slice(cur, a));
      if (hasta > Math.max(cur, a)) partes.push(new Blob([new Uint8Array(hasta - Math.max(cur, a))]));
      cur = hasta;
    };
    for (;;) {
      const r = new DataView((await L.leer(16)).slice().buffer);
      const off = r.getUint32(0, true) + r.getUint32(4, true) * 0x100000000;
      const tam = r.getUint32(8, true), comp = r.getUint32(12, true);
      if (r.getUint32(0, true) === 0xffffffff && r.getUint32(4, true) === 0xffffffff) break;
      const datos = fz.decompress(await L.leer(comp));
      if (datos.length !== tam) throw new Error("parche");
      if (off >= total) continue;
      hueco(off);
      const util = datos.subarray(0, Math.min(tam, total - off));
      partes.push(new Blob([util]));
      cur = off + util.length;
      if (o.alAplicar) o.alAplicar(cur / total);
    }
    hueco(total);
    return { blob: new Blob(partes, { type: "application/octet-stream" }), cab };
  }

  raiz.ParcheMovil = { sha1Blob, compactar, prepararOrigen, aplicar, Sha1 };
})(typeof self !== "undefined" ? self : globalThis);
