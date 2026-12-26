/* Banco de contenidos y preguntas: Matemática 4° básico (Mineduc).
   Funciona en el navegador (window.Banco) y en Node (module.exports) para poder probarlo. */
(function (root) {
  'use strict';

  /* ---------- utilidades ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuf = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');            // 4682 -> 4.682
  const D = h => {                                                            // centésimos enteros -> "2,35"
    const w = Math.floor(h / 100), c = h % 100;
    if (c === 0) return String(w);
    if (c % 10 === 0) return w + ',' + (c / 10);
    return w + ',' + String(c).padStart(2, '0');
  };
  const F = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;       // fracción apilada
  const M = (w, a, b) => `${w}&#8239;${F(a, b)}`;                             // número mixto
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const NOMBRES = ['Sofía', 'Martina', 'Tomás', 'Benjamín', 'Josefa', 'Agustina', 'Vicente', 'Florencia', 'Matías', 'Isidora', 'Emilia', 'Joaquín'];

  /* opción múltiple: respuesta + distractores (únicos, sin negativos) */
  function mc(q, ans, dis, e, v) {
    ans = String(ans);
    const set = [ans];
    for (const d of dis) {
      const s = String(d);
      if (!s || set.includes(s) || /NaN|undefined|^-/.test(s)) continue;
      set.push(s);
      if (set.length === 4) break;
    }
    const o = shuf(set);
    return { q, v: v || '', o, a: o.indexOf(ans), e };
  }

  /* ---------- números en palabras (0 a 9.999) ---------- */
  const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const T = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
  const H = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  const w99 = n => n < 30 ? U[n] : T[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
  const w999 = n => { if (n === 100) return 'cien'; const h = Math.floor(n / 100), r = n % 100; return [H[h], r ? w99(r) : ''].filter(Boolean).join(' '); };
  function palabras(n) {
    if (n === 0) return 'cero';
    const m = Math.floor(n / 1000), r = n % 1000;
    const pm = m === 0 ? '' : m === 1 ? 'mil' : w99(m) + ' mil';
    return [pm, r ? w999(r) : ''].filter(Boolean).join(' ');
  }

  /* ---------- dibujos SVG ---------- */
  const C = { a: '#2346d8', b: '#ff6b57', c: '#ffc928', d: '#1bb5a5', e: '#8a5cf6', g: '#e9ecf5', k: '#1c2340', m: '#6b7393' };
  const svg = (w, h, body, cls) => `<svg class="vis ${cls || ''}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const txt = (x, y, s, size, fill, anchor, weight) => `<text x="${x}" y="${y}" font-size="${size || 14}" fill="${fill || C.k}" text-anchor="${anchor || 'middle'}" font-weight="${weight || 700}" font-family="Nunito,system-ui,sans-serif">${s}</text>`;

  function pie(n, k) {
    const cx = 80, cy = 80, r = 70;
    if (n === 1) return svg(160, 160, `<circle cx="80" cy="80" r="70" fill="${k ? C.b : C.g}" stroke="${C.k}" stroke-width="3"/>`);
    let s = '';
    for (let i = 0; i < n; i++) {
      const a1 = (-90 + i * 360 / n) * Math.PI / 180, a2 = (-90 + (i + 1) * 360 / n) * Math.PI / 180;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      s += `<path d="M${cx} ${cy}L${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${360 / n > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z" fill="${i < k ? C.b : '#fff'}" stroke="${C.k}" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
    return svg(160, 160, s);
  }
  function barra(n, k, color) {
    const W = 300, h = 60; let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${(5 + i * W / n).toFixed(2)}" y="5" width="${(W / n).toFixed(2)}" height="${h}" fill="${i < k ? (color || C.d) : '#fff'}" stroke="${C.k}" stroke-width="2.5"/>`;
    return svg(310, 70, s);
  }
  function grilla100(k) {
    let s = '';
    for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10; s += `<rect x="${5 + col * 16}" y="${5 + row * 16}" width="16" height="16" fill="${i < k ? C.e : '#fff'}" stroke="${C.k}" stroke-width="1"/>`; }
    return svg(170, 170, s + `<rect x="5" y="5" width="160" height="160" fill="none" stroke="${C.k}" stroke-width="2.5"/>`);
  }
  function grupo(n, k) { // n objetos, k marcados (fracción de un grupo)
    let s = ''; const per = Math.min(n, 6);
    for (let i = 0; i < n; i++) { const x = 25 + (i % per) * 44, y = 25 + Math.floor(i / per) * 44; s += `<circle cx="${x}" cy="${y}" r="17" fill="${i < k ? C.c : '#fff'}" stroke="${C.k}" stroke-width="2.5"/>`; }
    return svg(25 + per * 44 - 19, 25 + Math.ceil(n / per) * 44 - 19, s);
  }
  function reloj(h, m) {
    const cx = 90, cy = 90; let s = `<circle cx="90" cy="90" r="82" fill="#fff" stroke="${C.k}" stroke-width="5"/>`;
    for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 76 : 70; s += `<line x1="${(cx + r1 * Math.sin(a)).toFixed(1)}" y1="${(cy - r1 * Math.cos(a)).toFixed(1)}" x2="${(cx + 80 * Math.sin(a)).toFixed(1)}" y2="${(cy - 80 * Math.cos(a)).toFixed(1)}" stroke="${C.k}" stroke-width="${i % 5 ? 1 : 3}"/>`; }
    for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; s += txt((cx + 58 * Math.sin(a)).toFixed(1), (cy - 58 * Math.cos(a) + 6).toFixed(1), i, 17); }
    const ah = ((h % 12) + m / 60) * 30 * Math.PI / 180, am = m * 6 * Math.PI / 180;
    s += `<line x1="90" y1="90" x2="${(cx + 40 * Math.sin(ah)).toFixed(1)}" y2="${(cy - 40 * Math.cos(ah)).toFixed(1)}" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/>`;
    s += `<line x1="90" y1="90" x2="${(cx + 64 * Math.sin(am)).toFixed(1)}" y2="${(cy - 64 * Math.cos(am)).toFixed(1)}" stroke="${C.a}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="90" cy="90" r="6" fill="${C.k}"/>`;
    return svg(180, 180, s);
  }
  function rectArea(a, b) { // a columnas, b filas, cuadrados de 1 cm²
    const u = Math.min(30, Math.floor(260 / Math.max(a, b))); let s = '';
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += `<rect x="${10 + i * u}" y="${10 + j * u}" width="${u}" height="${u}" fill="#d9f4f0" stroke="${C.d}" stroke-width="1.5"/>`;
    s += `<rect x="10" y="10" width="${a * u}" height="${b * u}" fill="none" stroke="${C.k}" stroke-width="3"/>`;
    s += `<rect x="${a * u + 30}" y="10" width="${u}" height="${u}" fill="#d9f4f0" stroke="${C.k}" stroke-width="2"/>` + txt(a * u + 30 + u / 2, 10 + u + 16, '1 cm²', 12, C.m);
    return svg(a * u + 30 + u + 40, Math.max(b * u, u + 20) + 20, s);
  }
  function cubos(l, w, h) { // cuerpo de cubos en perspectiva isométrica
    const s = 26, cx = Math.cos(Math.PI / 6) * s, pts = [];
    const pr = (x, y, z) => [(x - y) * cx, (x + y) * s * 0.5 - z * s];
    const list = [];
    for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) for (let z = 0; z < h; z++) list.push([x, y, z]);
    list.sort((A, B) => (A[0] + A[1] + A[2]) - (B[0] + B[1] + B[2]));
    const faces = [];
    const poly = (ps, f) => { ps = ps.map(p => pr(...p)); ps.forEach(p => pts.push(p)); faces.push([ps, f]); };
    for (const [x, y, z] of list) {
      poly([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#ffd95e');
      poly([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], '#ff8a6b');
      poly([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#5fb0f0');
    }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = Math.min(...xs) - 6, my = Math.min(...ys) - 6;
    const body = faces.map(([ps, f]) => `<polygon points="${ps.map(p => (p[0] - mx).toFixed(1) + ',' + (p[1] - my).toFixed(1)).join(' ')}" fill="${f}" stroke="${C.k}" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
    return svg((Math.max(...xs) - mx + 6).toFixed(0), (Math.max(...ys) - my + 6).toFixed(0), body);
  }
  function barras(cats, vals, titulo, paso) {
    const max = Math.max(...vals), top = Math.ceil((max + 1) / paso) * paso, W = 330, Hh = 200, x0 = 40, y0 = 170, sc = 150 / top;
    let s = txt(W / 2, 16, titulo, 14);
    for (let v = 0; v <= top; v += paso) s += `<line x1="${x0}" x2="${W - 5}" y1="${(y0 - v * sc).toFixed(1)}" y2="${(y0 - v * sc).toFixed(1)}" stroke="${v ? '#d3d8e8' : C.k}" stroke-width="${v ? 1 : 2}"/>` + txt(x0 - 8, (y0 - v * sc + 4).toFixed(1), v, 11, C.m, 'end');
    const bw = (W - x0 - 10) / cats.length, cols = [C.b, C.a, C.c, C.d, C.e];
    cats.forEach((c, i) => { s += `<rect x="${(x0 + 8 + i * bw).toFixed(1)}" y="${(y0 - vals[i] * sc).toFixed(1)}" width="${(bw - 16).toFixed(1)}" height="${(vals[i] * sc).toFixed(1)}" fill="${cols[i]}" rx="3"/>` + txt((x0 + i * bw + bw / 2).toFixed(1), y0 + 18, c, 12); });
    return svg(W, Hh, s);
  }
  function estrella(x, y, r, f) {
    let p = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.45 : r; p += (x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1) + ' '; }
    return `<polygon points="${p}" fill="${f || C.c}" stroke="${C.k}" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  function picto(cats, cuentas, valor, cosa) {
    const W = 320, fila = 40; let s = '';
    cats.forEach((c, i) => { s += txt(8, 30 + i * fila, c, 13, C.k, 'start'); for (let j = 0; j < cuentas[i]; j++) s += estrella(100 + j * 32, 25 + i * fila, 13); });
    const y = 30 + cats.length * fila;
    s += estrella(20, y - 5, 11) + txt(38, y, `= ${valor} ${cosa}`, 13, C.k, 'start');
    return svg(W, y + 12, s);
  }
  function palitos(n) {
    const g = Math.ceil(n / 5); let s = '';
    for (let i = 0; i < g; i++) {
      const k = Math.min(5, n - i * 5), x0 = 12 + i * 62;
      for (let j = 0; j < Math.min(k, 4); j++) s += `<line x1="${x0 + j * 11}" y1="12" x2="${x0 + j * 11}" y2="62" stroke="${C.k}" stroke-width="4" stroke-linecap="round"/>`;
      if (k === 5) s += `<line x1="${x0 - 6}" y1="54" x2="${x0 + 40}" y2="20" stroke="${C.b}" stroke-width="4" stroke-linecap="round"/>`;
    }
    return svg(12 + g * 62, 74, s);
  }
  function bolsa(cols) { // cols: [[color, cantidad], ...]
    let s = `<path d="M40 50 Q20 160 110 165 Q200 160 180 50 Z" fill="#f4e3c3" stroke="${C.k}" stroke-width="3"/><path d="M60 50 Q110 30 160 50" fill="none" stroke="${C.k}" stroke-width="3"/>`;
    let i = 0; const pos = [[75, 80], [110, 78], [145, 82], [65, 115], [100, 112], [135, 116], [165, 108], [85, 145], [120, 145], [150, 140], [92, 95], [128, 98]];
    for (const [col, n] of cols) for (let j = 0; j < n; j++) { const [x, y] = pos[i++ % pos.length]; s += `<circle cx="${x}" cy="${y}" r="13" fill="${col}" stroke="${C.k}" stroke-width="2"/>`; }
    return svg(220, 175, s);
  }
  const COLS = { roja: '#ef4444', azul: '#3b82f6', verde: '#22c55e', amarilla: '#facc15' };
  function iconoMapa(t, x, y) {
    if (t === 'árbol') return `<rect x="${x - 3}" y="${y + 4}" width="6" height="12" fill="#8b5a2b"/><circle cx="${x}" cy="${y - 2}" r="12" fill="#22a35a" stroke="${C.k}" stroke-width="1.5"/>`;
    if (t === 'casa') return `<rect x="${x - 11}" y="${y - 2}" width="22" height="16" fill="${C.b}" stroke="${C.k}" stroke-width="1.5"/><polygon points="${x - 15},${y - 1} ${x},${y - 15} ${x + 15},${y - 1}" fill="${C.a}" stroke="${C.k}" stroke-width="1.5"/>`;
    if (t === 'estrella') return estrella(x, y, 14);
    if (t === 'pelota') return `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${C.k}" stroke-width="2"/><path d="M${x - 12} ${y}H${x + 12}M${x} ${y - 12}V${y + 12}" stroke="${C.b}" stroke-width="2"/>`;
    return `<circle cx="${x}" cy="${y}" r="11" fill="${C.e}" stroke="${C.k}" stroke-width="1.5"/>`;
  }
  const LET = 'ABCDE';
  function mapa(objs) { // objs: [{t, c (0-4), f (1-5)}]
    const u = 50, x0 = 30, y0 = 10; let s = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s += `<rect x="${x0 + i * u}" y="${y0 + j * u}" width="${u}" height="${u}" fill="${(i + j) % 2 ? '#eef7ff' : '#fff'}" stroke="#9aa6c8"/>`;
    for (let i = 0; i < 5; i++) s += txt(x0 + i * u + u / 2, y0 + 5 * u + 20, LET[i], 15) + txt(x0 - 14, y0 + (4 - i) * u + u / 2 + 5, i + 1, 15);
    for (const o of objs) s += iconoMapa(o.t, x0 + o.c * u + u / 2, y0 + (5 - o.f) * u + u / 2);
    return svg(x0 + 5 * u + 10, y0 + 5 * u + 30, s);
  }
  const L0 = [[0, 0], [1, 0], [1, 2], [2, 2], [2, 3], [0, 3]];
  function norm(ps) { const mx = Math.min(...ps.map(p => p[0])), my = Math.min(...ps.map(p => p[1])); return ps.map(p => [p[0] - mx, p[1] - my]); }
  function movimiento(tipo) {
    const u = 22, a = L0;
    let b = tipo === 'Reflexión' ? norm(a.map(([x, y]) => [-x, y])) : tipo === 'Rotación' ? norm(a.map(([x, y]) => [-y, x])) : a;
    const dy = tipo === 'Traslación' ? 1 : 0;
    let s = '';
    for (let i = 0; i <= 12; i++) s += `<line x1="${i * u + 5}" y1="5" x2="${i * u + 5}" y2="${6 * u + 5}" stroke="#d3d8e8"/>`;
    for (let j = 0; j <= 6; j++) s += `<line x1="5" y1="${j * u + 5}" x2="${12 * u + 5}" y2="${j * u + 5}" stroke="#d3d8e8"/>`;
    const pl = (ps, ox, oy, f) => `<polygon points="${ps.map(([x, y]) => ((x + ox) * u + 5) + ',' + ((y + oy) * u + 5)).join(' ')}" fill="${f}" stroke="${C.k}" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += pl(a, 1, 1, C.a) + pl(b, 7, 1 + dy, C.b);
    s += `<path d="M${4 * u} ${3 * u + 5}h${2.4 * u}" stroke="${C.m}" stroke-width="3" marker-end="url(#fl)"/><defs><marker id="fl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.m}"/></marker></defs>`;
    return svg(12 * u + 10, 6 * u + 10, s);
  }
  function transportador(ang) {
    const cx = 160, cy = 165, r = 140; let s = `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="#fff6d6" stroke="${C.k}" stroke-width="2"/>`;
    for (let g = 0; g <= 180; g += 5) { const a = g * Math.PI / 180, r1 = g % 10 ? r - 8 : r - 14; s += `<line x1="${(cx + r1 * Math.cos(a)).toFixed(1)}" y1="${(cy - r1 * Math.sin(a)).toFixed(1)}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy - r * Math.sin(a)).toFixed(1)}" stroke="${C.k}" stroke-width="${g % 10 ? 1 : 1.6}"/>`; if (g % 10 === 0) s += txt((cx + (r - 26) * Math.cos(a)).toFixed(1), (cy - (r - 26) * Math.sin(a) + 4).toFixed(1), g, 10, C.m); }
    const a = ang * Math.PI / 180;
    s += `<line x1="${cx}" y1="${cy}" x2="${cx + r + 10}" y2="${cy}" stroke="${C.a}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<line x1="${cx}" y1="${cy}" x2="${(cx + (r + 10) * Math.cos(a)).toFixed(1)}" y2="${(cy - (r + 10) * Math.sin(a)).toFixed(1)}" stroke="${C.b}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${cx + 30} ${cy}A30 30 0 0 0 ${(cx + 30 * Math.cos(a)).toFixed(1)} ${(cy - 30 * Math.sin(a)).toFixed(1)}" fill="none" stroke="${C.e}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.k}"/>`;
    return svg(330, 175, s);
  }
  function angulo(ang) { // ángulo sin transportador
    const cx = 60, cy = 120, r = 110, a = ang * Math.PI / 180;
    let s = `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${C.a}" stroke-width="5" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy - r * Math.sin(a)).toFixed(1)}" stroke="${C.b}" stroke-width="5" stroke-linecap="round"/>`;
    s += ang === 90 ? `<path d="M${cx + 22} ${cy}V${cy - 22}H${cx}" fill="none" stroke="${C.e}" stroke-width="3"/>` : `<path d="M${cx + 28} ${cy}A28 28 0 ${ang > 180 ? 1 : 0} 0 ${(cx + 28 * Math.cos(a)).toFixed(1)} ${(cy - 28 * Math.sin(a)).toFixed(1)}" fill="none" stroke="${C.e}" stroke-width="3"/>`;
    return svg(200, 135, s);
  }
  function cuerpo(t) {
    const k = C.k, f = '#8fd3ff';
    if (t === 'cilindro') return svg(160, 170, `<path d="M30 35V135A50 18 0 0 0 130 135V35" fill="${f}" stroke="${k}" stroke-width="3"/><ellipse cx="80" cy="35" rx="50" ry="18" fill="#c7ebff" stroke="${k}" stroke-width="3"/>`);
    if (t === 'cono') return svg(160, 170, `<path d="M80 15L30 135A50 18 0 0 0 130 135Z" fill="${f}" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><path d="M30 135A50 18 0 0 1 130 135" fill="none" stroke="${k}" stroke-width="2" stroke-dasharray="5 4"/>`);
    if (t === 'esfera') return svg(160, 160, `<circle cx="80" cy="80" r="65" fill="${f}" stroke="${k}" stroke-width="3"/><ellipse cx="80" cy="80" rx="65" ry="18" fill="none" stroke="${k}" stroke-width="1.6" stroke-dasharray="5 4"/>`);
    if (t === 'pirámide') return svg(170, 160, `<polygon points="20,125 110,140 150,110" fill="#c7ebff" stroke="${k}" stroke-width="2" stroke-dasharray="5 4"/><polygon points="85,15 20,125 110,140" fill="${f}" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><polygon points="85,15 110,140 150,110" fill="#5fb0f0" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>`);
    if (t === 'cubo') return svg(160, 160, `<polygon points="30,55 105,55 105,130 30,130" fill="${f}" stroke="${k}" stroke-width="3"/><polygon points="30,55 60,25 135,25 105,55" fill="#c7ebff" stroke="${k}" stroke-width="3"/><polygon points="105,55 135,25 135,100 105,130" fill="#5fb0f0" stroke="${k}" stroke-width="3"/>`);
    return svg(220, 140, `<polygon points="20,55 160,55 160,120 20,120" fill="${f}" stroke="${k}" stroke-width="3"/><polygon points="20,55 50,25 190,25 160,55" fill="#c7ebff" stroke="${k}" stroke-width="3"/><polygon points="160,55 190,25 190,90 160,120" fill="#5fb0f0" stroke="${k}" stroke-width="3"/>`);
  }
  function tablaPos(n) {
    const d = String(n).padStart(4, '0').split('');
    return `<table class="tpos"><tr><th>UM</th><th>C</th><th>D</th><th>U</th></tr><tr>${d.map(x => `<td>${x}</td>`).join('')}</tr></table>`;
  }
  function columna(a, b, op, res, lleva) {
    return `<div class="colop">${lleva ? `<span class="lleva">${lleva}</span>` : ''}<span>${a}</span><span>${op} ${b}</span><span class="raya">${res}</span></div>`;
  }

  /* ---------- islas (unidades) ---------- */
  const T_ = [];
  const isla = o => { T_.push(o); return o; };

  /* 1. Números hasta 10.000 (OA 1) */
  isla({
    id: 'numeros', pistas: [["Arma una tabla con 4 casillas: UM, C, D y U. Escribe cada cantidad en su casilla, en ese orden, y lee el número de izquierda a derecha. Si una casilla tiene 0, igual escribe el 0.", 0], ["Fíjate en qué lugar está el dígito, contando desde la derecha: el último son las unidades (vale lo mismo), el penúltimo las decenas (por 10), luego las centenas (por 100) y el primero las unidades de mil (por 1.000).", 0], ["Todos empiezan igual en las unidades de mil. Mira el segundo dígito (las centenas) de cada número: gana el más grande. Si hay empate, mira el tercero (las decenas).", 1], ["Separa la frase en dos partes: lo que va antes de la palabra «mil» son las unidades de mil, y lo que va después es el resto. Si falta alguna parte, en ese lugar va un 0.", 2], ["Lee primero la parte de los miles y después el resto del número. Compara las opciones de a una y descarta las que cambian algún dígito.", 2], ["Cada sumando te dice el valor de un lugar: los miles van en UM, los cientos en C, las decenas en D y lo demás en U. Si falta un lugar, pon un 0.", 0]], eje: 'Números y operaciones', titulo: 'Números hasta 10.000', icono: '1.234', color: '#2346d8', oa: 'OA 1',
    aprende: [
      { t: 'El valor de cada dígito', p: `Un dígito vale distinto según el <b>lugar</b> donde está. En <b>4.682</b> el 4 está en las <b>unidades de mil</b> y vale 4.000; el 6 está en las <b>centenas</b> y vale 600; el 8 en las <b>decenas</b> vale 80, y el 2 en las <b>unidades</b> vale 2.`, v: tablaPos(4682),
        ej: { t: 'Descomponer 7.305', pasos: ['Pon cada dígito en su lugar: UM = 7, C = 3, D = 0, U = 5.', 'Multiplica cada uno por lo que vale su lugar: 7 · 1.000 = 7.000; 3 · 100 = 300; 0 · 10 = 0; 5 · 1 = 5.', 'Escribe la suma: <b>7.305 = 7.000 + 300 + 5</b>. El 0 no suma nada, pero guarda el lugar de las decenas.'] } },
      { t: 'Comparar números', p: `Para saber cuál es mayor, compara los dígitos <b>de izquierda a derecha</b>, lugar por lugar. El signo <b>&gt;</b> significa "mayor que" y <b>&lt;</b> "menor que": la punta siempre apunta al número menor.`,
        ej: { t: '¿Cuál es mayor: 5.381 o 5.318?', pasos: ['Unidades de mil: 5 y 5. Son iguales, sigue.', 'Centenas: 3 y 3. Iguales, sigue.', 'Decenas: 8 y 1. ¡8 es mayor!', 'Entonces <b>5.381 &gt; 5.318</b>.'] } },
      { t: 'Leer y escribir números', p: 'Primero se leen los miles y después el resto del número, como si fueran dos números juntos.',
        ej: { t: '¿Cómo se lee 6.045?', pasos: ['Separa en el punto: 6 | 045.', '6 mil se lee "seis mil".', '045 es 45 y se lee "cuarenta y cinco".', 'Junta todo: <b>seis mil cuarenta y cinco</b>.'] } }
    ],
    gen: [
      () => { const a = R(1, 9), b = R(0, 9), c = R(0, 9), d = R(1, 9), n = a * 1000 + b * 100 + c * 10 + d;
        return mc(`¿Qué número tiene <b>${pl(a, 'unidad de mil', 'unidades de mil')}</b>, <b>${pl(b, 'centena', 'centenas')}</b>, <b>${pl(c, 'decena', 'decenas')}</b> y <b>${pl(d, 'unidad', 'unidades')}</b>?`, N(n),
          [N(a * 1000 + c * 100 + b * 10 + d), N(a * 1000 + b * 100 + d * 10 + c), N(d * 1000 + b * 100 + c * 10 + a), N(a * 100 + b * 10 + c), N(n + 1000), N(n + 10)],
          `Pon cada dígito en su lugar: UM ${a}, C ${b}, D ${c}, U ${d}. El número es <b>${N(n)}</b>.`, tablaPos(n)); },
      () => { const ds = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), n = +ds.join(''), pos = R(0, 3), dig = ds[pos], val = dig * Math.pow(10, 3 - pos);
        const nom = ['unidades de mil', 'centenas', 'decenas', 'unidades'][pos];
        return mc(`¿Cuánto vale el dígito <b>${dig}</b> en el número <b>${N(n)}</b>?`, N(val), [N(dig), N(dig * 10), N(dig * 100), N(dig * 1000)],
          `El ${dig} está en las <b>${nom}</b>, así que vale <b>${N(val)}</b>.`); },
      () => { const base = R(1, 8) * 1000; const set = new Set(); while (set.size < 4) set.add(base + R(0, 9) * 100 + R(0, 9) * 10 + R(0, 9)); const arr = [...set], mx = Math.max(...arr);
        return mc('¿Cuál es el número <b>mayor</b>?', N(mx), arr.filter(x => x !== mx).map(N), `Todos tienen ${base / 1000} unidades de mil, así que compara centenas, luego decenas y unidades. El mayor es <b>${N(mx)}</b>.`); },
      () => { const n = R(1, 9) * 1000 + P([0, R(1, 9)]) * 100 + R(0, 9) * 10 + R(0, 9); const s = String(n).split('').map(Number);
        const alt = [s[0] * 1000 + s[2] * 100 + s[1] * 10 + s[3], s[0] * 1000 + s[1] * 100 + s[3] * 10 + s[2], s[0] * 1000 + s[3] * 100 + s[2] * 10 + s[1], n + 100, n + 1, n + 10];
        return mc(`¿Qué número es <b>"${cap(palabras(n))}"</b>?`, N(n), alt.map(N), `Primero los miles: ${palabras(Math.floor(n / 1000) * 1000)}; después ${palabras(n % 1000) === 'cero' ? 'nada más' : '"' + palabras(n % 1000) + '"'}. Se escribe <b>${N(n)}</b>.`); },
      () => { const n = R(1, 9) * 1000 + R(0, 9) * 100 + R(0, 9) * 10 + R(0, 9); const alt = [n + 100, n - 10, n + 1000, n + 1, n - 1, n + 10].filter(x => x > 999 && x < 10000);
        return mc(`¿Cómo se escribe <b>${N(n)}</b> con palabras?`, cap(palabras(n)), alt.map(x => cap(palabras(x))), `Se lee primero la parte de los miles y después el resto: <b>${palabras(n)}</b>.`); },
      () => { const a = R(1, 9), b = R(1, 9), c = P([0, R(1, 9)]), d = R(1, 9), n = a * 1000 + b * 100 + c * 10 + d;
        const parts = [a * 1000, b * 100, c * 10, d].filter(x => x).map(N).join(' + ');
        return mc(`¿Qué número se forma con <b>${parts}</b>?`, N(n), [N(a * 1000 + b * 10 + c * 100 + d), N(a * 100 + b * 1000 + c * 10 + d), N(n + 1000), N(a * 1000 + b * 100 + d * 10 + c), N(n + 100)],
          `Junta los valores: ${parts} = <b>${N(n)}</b>.`); }
    ]
  });

  /* 2. Suma y resta (OA 2, 3, 7) */
  const ITEMS = [['un cuaderno', 1800], ['un jugo', 900], ['un lápiz', 600], ['una pelota', 4500], ['un libro', 6900], ['un helado', 1500], ['una mochila', 8500], ['unas láminas', 1200]];
  isla({
    id: 'sumaresta', pistas: [["Escribe un número debajo del otro, unidades bajo unidades. Suma columna por columna desde la derecha. Si una columna da 10 o más, anota la unidad y lleva 1 a la columna siguiente.", 0], ["Escribe el número mayor arriba con las columnas alineadas. Resta desde las unidades. Si arriba hay menos que abajo, pide prestado 1 a la columna de la izquierda: se convierte en 10.", 1], ["Pregúntate: ¿la persona gana o gasta dinero? Si compra algo, su dinero disminuye: al dinero que tenía le restas el precio.", 3], ["«En total» significa juntar las dos cantidades, o sea sumar. Puedes sumar primero los miles y después los cientos.", 3], ["Redondea cada número a la centena más cercana: mira las decenas; si son 50 o más, subes, y si no, bajas. Después suma los números redondeados.", 2], ["Cambia el primer número por el número «redondo» más cercano (por ejemplo 199 por 200). Suma con ese número y al final quita lo que le agregaste.", 2]], eje: 'Números y operaciones', titulo: 'Suma y resta', icono: '+ −', color: '#ff6b57', oa: 'OA 3 y OA 7',
    aprende: [
      { t: 'Sumar llevando (reserva)', p: 'Se suma por columnas, empezando por las <b>unidades</b>. Si una columna da 10 o más, escribes la unidad y <b>llevas 1</b> a la columna siguiente.', v: columna(478, 356, '+', 834, '1 1'),
        ej: { t: '478 + 356', pasos: ['Unidades: 8 + 6 = 14. Escribe 4 y llevas 1 decena.', 'Decenas: 7 + 5 + 1 = 13. Escribe 3 y llevas 1 centena.', 'Centenas: 4 + 3 + 1 = 8.', 'Resultado: <b>834</b>.'] } },
      { t: 'Restar con canje', p: 'Si arriba hay menos que abajo, <b>pides prestado</b> 1 a la columna de la izquierda: 1 decena son 10 unidades, 1 centena son 10 decenas.', v: columna(542, 278, '−', 264),
        ej: { t: '542 − 278', pasos: ['Unidades: a 2 no le puedo quitar 8. Pido 1 decena: 12 − 8 = 4.', 'Decenas: quedaron 3 (presté 1). A 3 no le puedo quitar 7. Pido 1 centena: 13 − 7 = 6.', 'Centenas: quedaron 4. 4 − 2 = 2.', 'Resultado: <b>264</b>. Compruebo sumando: 264 + 278 = 542.'] } },
      { t: 'Estimar y calcular mentalmente', p: 'Para <b>estimar</b> redondeas a la centena más cercana y calculas fácil. Para calcular de cabeza, puedes usar números "redondos": 299 + 150 es como 300 + 150 − 1.',
        ej: { t: 'Estimar 389 + 412', pasos: ['389 está más cerca de 400 que de 300.', '412 está más cerca de 400.', '400 + 400 = 800, así que el resultado es <b>cerca de 800</b> (el exacto es 801).'] } },
      { t: 'Problemas con dinero', p: 'Lee con calma y busca los datos. Si <b>juntas o agregas</b>, sumas. Si <b>gastas, quitas o preguntan cuánto queda o cuánto falta</b>, restas.',
        ej: { t: 'Josefa tiene $5.000 y compra un jugo de $1.200. ¿Cuánto le queda?', pasos: ['Datos: tiene $5.000 y gasta $1.200.', '"Cuánto le queda" → restar.', '5.000 − 1.200 = 3.800.', 'Respuesta: le quedan <b>$3.800</b>.'] } }
    ],
    gen: [
      () => { const a = R(120, 680), b = R(110, 999 - a), s = a + b; const sinLlevar = +[2, 1, 0].map(i => ((Math.floor(a / 10 ** i) % 10) + (Math.floor(b / 10 ** i) % 10)) % 10).join('');
        return mc(`¿Cuánto es <b>${a} + ${b}</b>?`, N(s), [N(sinLlevar), N(s + 10), N(s - 10), N(s + 100), N(s - 100)], `Suma por columnas desde las unidades y no olvides lo que llevas: ${a} + ${b} = <b>${N(s)}</b>.`, columna(a, b, '+', '?')); },
      () => { const a = R(300, 999), b = R(101, a - 50), r = a - b; const err = +[2, 1, 0].map(i => Math.abs((Math.floor(a / 10 ** i) % 10) - (Math.floor(b / 10 ** i) % 10))).join('');
        return mc(`¿Cuánto es <b>${a} − ${b}</b>?`, N(r), [N(err), N(r + 10), N(r - 10), N(r + 100), N(r + 1)], `Resta por columnas y pide prestado cuando arriba hay menos: ${a} − ${b} = <b>${N(r)}</b>. Compruebo: ${N(r)} + ${b} = ${a}.`, columna(a, b, '−', '?')); },
      () => { const nom = P(NOMBRES), [it, pr] = P(ITEMS), tiene = Math.ceil((pr + R(5, 40) * 100) / 1000) * 1000, q = tiene - pr;
        return mc(`${nom} tiene <b>$${N(tiene)}</b> y compra ${it} que cuesta <b>$${N(pr)}</b>. ¿Cuánto dinero le queda?`, '$' + N(q), ['$' + N(tiene + pr), '$' + N(q + 1000), '$' + N(q - 100), '$' + N(q + 100)], `"Le queda" significa restar: ${N(tiene)} − ${N(pr)} = <b>$${N(q)}</b>.`); },
      () => { const nom = P(NOMBRES), a = R(15, 45) * 100, b = R(10, 40) * 100, s = a + b;
        return mc(`${nom} ahorró <b>$${N(a)}</b> en enero y <b>$${N(b)}</b> en febrero. ¿Cuánto ahorró en total?`, '$' + N(s), ['$' + N(Math.abs(a - b)), '$' + N(s + 100), '$' + N(s - 1000), '$' + N(s + 1000)], `"En total" significa juntar, o sea sumar: ${N(a)} + ${N(b)} = <b>$${N(s)}</b>.`); },
      () => { const h1 = R(1, 5), h2 = R(1, 4), a = h1 * 100 + R(-20, 20), b = h2 * 100 + R(-20, 20), est = (h1 + h2) * 100;
        return mc(`¿Cuál es la <b>mejor estimación</b> de ${a} + ${b}?`, N(est), [N(est - 100), N(est + 100), N(est + 200), N(est - 200)], `Redondea a la centena más cercana: ${a} ≈ ${h1 * 100} y ${b} ≈ ${h2 * 100}. Entonces ${h1 * 100} + ${h2 * 100} = <b>${N(est)}</b>.`); },
      () => { const a = P([199, 299, 399, 499, 198, 298]), b = R(2, 6) * 100 + R(1, 9) * 10, s = a + b, red = Math.round(a / 100) * 100, dif = red - a;
        return mc(`Calcula de cabeza: <b>${a} + ${b}</b>`, N(s), [N(s + dif), N(s + 10), N(s - 10), N(s + 100)], `Piensa en ${red} + ${b} = ${red + b} y luego quita ${dif}: <b>${N(s)}</b>.`); }
    ]
  });

  /* 3. Multiplicación (OA 2, 4, 5) */
  isla({
    id: 'multi', pistas: [["Si no recuerdas la tabla, suma el número varias veces o usa un truco: ·2 es el doble, ·4 el doble del doble, ·5 la mitad de ·10 y ·9 es ·10 menos una vez el número.", 0], ["Recuerda las reglas especiales: cualquier número por 0 da 0, y cualquier número por 1 da el mismo número.", 1], ["Descompón el número grande en centenas, decenas y unidades. Multiplica cada parte por el número de un dígito y después suma los tres resultados.", 2], ["Hay varios grupos iguales: multiplica la cantidad de grupos por lo que trae cada grupo.", 0], ["Recorre la tabla del número que aparece: ¿cuántas veces lo tienes que repetir para llegar al resultado? También puedes dividir el resultado por ese número.", 0], ["Todas las entradas cuestan lo mismo: multiplica el precio por la cantidad de entradas, o suma el precio esas veces.", 2]], eje: 'Números y operaciones', titulo: 'Multiplicación', icono: '×', color: '#8a5cf6', oa: 'OA 2, OA 4 y OA 5',
    aprende: [
      { t: 'Multiplicar es sumar veces iguales', p: '4 · 3 significa "4 veces 3": 3 + 3 + 3 + 3 = 12. En Chile el punto <b>·</b> se usa como signo de multiplicar. Trucos para las tablas: <b>·2</b> es el doble; <b>·4</b> es el doble del doble; <b>·5</b> es la mitad de ·10; <b>·9</b> es ·10 menos una vez el número.', v: grupo(12, 12),
        ej: { t: '7 · 9 con el truco del 10', pasos: ['7 · 10 = 70.', 'Como es ·9, le quito un 7: 70 − 7.', '<b>7 · 9 = 63</b>.'] } },
      { t: 'Las propiedades del 0 y del 1', p: 'Cualquier número multiplicado por <b>0</b> da <b>0</b>. Cualquier número multiplicado por <b>1</b> da el <b>mismo número</b>. Y cualquier número dividido por <b>1</b> también da el mismo número.',
        ej: { t: '¿Cuánto es 845 · 0? ¿y 845 · 1?', pasos: ['845 · 0 es "0 veces 845": no tienes nada, <b>0</b>.', '845 · 1 es "1 vez 845": <b>845</b>.'] } },
      { t: 'Multiplicar 3 dígitos por 1 dígito', p: 'Descompón el número grande en centenas, decenas y unidades, multiplica cada parte y suma. Así funciona también el algoritmo, multiplicando desde las unidades y llevando.',
        ej: { t: '236 · 4', pasos: ['Descompón: 236 = 200 + 30 + 6.', '200 · 4 = 800; 30 · 4 = 120; 6 · 4 = 24.', 'Suma: 800 + 120 + 24 = <b>944</b>.', 'Con el algoritmo: 6 · 4 = 24, escribo 4 y llevo 2; 3 · 4 = 12, más 2 = 14, escribo 4 y llevo 1; 2 · 4 = 8, más 1 = 9. Resultado 944.'] } }
    ],
    gen: [
      () => { const a = R(2, 10), b = R(3, 10), p = a * b; return mc(`¿Cuánto es <b>${a} · ${b}</b>?`, p, [a * (b + 1), a * (b - 1), (a + 1) * b, a + b, p + 2], `${a} · ${b} es ${a} veces ${b}: <b>${p}</b>.`); },
      () => { const n = R(12, 999), t = P(['0a', '1a', '0b', '1b']), cero = t[0] === '0', q = t[1] === 'a' ? `${n} · ${t[0]}` : `${t[0]} · ${n}`;
        return mc(`¿Cuánto es <b>${q}</b>?`, cero ? 0 : N(n), cero ? [N(n), 1, N(n + 1), 10] : [0, 1, N(n + 1), N(n * 10)], cero ? 'Todo número multiplicado por 0 da <b>0</b>.' : `Todo número multiplicado por 1 da el mismo número: <b>${N(n)}</b>.`); },
      () => { const n = R(102, 330), d = R(2, 9), p = n * d; const c = Math.floor(n / 100) * 100, de = Math.floor(n % 100 / 10) * 10, u = n % 10;
        return mc(`¿Cuánto es <b>${n} · ${d}</b>?`, N(p), [N(p + 10), N(p - 10), N(p + 100), N(n * (d + 1)), N(p - d)], `Descompón: ${[c, de, u].filter(x => x).map(x => `${x} · ${d} = ${N(x * d)}`).join('; ')}. Suma todo: <b>${N(p)}</b>.`); },
      () => { const cosas = [['caja', 'lápices', 'os'], ['bolsa', 'dulces', 'os'], ['paquete', 'galletas', 'as'], ['estuche', 'plumones', 'os']], [c, o, g] = P(cosas), k = R(4, 9), m = R(3, 9), p = k * m;
        return mc(`Cada ${c} trae <b>${k} ${o}</b>. ¿Cuánt${g} ${o} hay en <b>${m}</b> ${c}s?`, p, [k + m, p + k, p - m, (k + 1) * m], `Son ${m} grupos de ${k}: ${m} · ${k} = <b>${p}</b>.`); },
      () => { const a = R(3, 9), b = R(3, 9), p = a * b; return mc(`¿Qué número falta? <b>? · ${b} = ${p}</b>`, a, [a + 1, a - 1, p - b, b], `Busca en la tabla del ${b}: ${a} · ${b} = ${p}. El número que falta es <b>${a}</b>.`); },
      () => { const pr = R(12, 49) * 100, k = R(2, 4), p = pr * k, nom = P(NOMBRES);
        return mc(`${nom} compra <b>${k}</b> entradas al cine de <b>$${N(pr)}</b> cada una. ¿Cuánto paga?`, '$' + N(p), ['$' + N(pr + k), '$' + N(p + pr), '$' + N(p - 100), '$' + N(p + 1000)], `Son ${k} veces $${N(pr)}: ${N(pr)} · ${k} = <b>$${N(p)}</b>.`); }
    ]
  });

  /* 4. División (OA 2, 6) */
  isla({
    id: 'divi', pistas: [["Busca en la tabla del divisor: ¿qué número multiplicado por el divisor da el número grande?", 0], ["Busca el múltiplo más grande del divisor que no se pase del número. Las veces que usaste son el cociente; lo que falta para llegar al número es el resto, y debe ser menor que el divisor.", 1], ["Repartir en partes iguales es dividir: divide el total por la cantidad de grupos. Puedes hacer el reparto con dibujos, de uno en uno.", 0], ["La división deshace la multiplicación: mira la multiplicación que te dan y busca en ella el número que falta.", 0], ["Separa el número en decenas y unidades (por ejemplo, 36 = 30 + 6). Divide cada parte por separado y suma los resultados.", 2], ["Dividir por 1 es repartir todo en un solo grupo: ese grupo se queda con todo.", 0]], eje: 'Números y operaciones', titulo: 'División', icono: ':', color: '#1bb5a5', oa: 'OA 2 y OA 6',
    aprende: [
      { t: 'Dividir es repartir en partes iguales', p: '12 : 3 significa repartir 12 en 3 grupos iguales. Cada grupo recibe 4. En Chile se usa el signo <b>:</b> para dividir. Dividir y multiplicar son operaciones inversas: si 3 · 4 = 12, entonces 12 : 3 = 4.', v: grupo(12, 4),
        ej: { t: '56 : 8', pasos: ['Pregúntate: ¿qué número por 8 da 56?', 'Recorre la tabla del 8: 8, 16, 24, 32, 40, 48, <b>56</b>... ¡7 veces!', 'Entonces <b>56 : 8 = 7</b>.'] } },
      { t: 'División con resto', p: 'A veces el reparto no es exacto y <b>sobra</b> algo: eso es el <b>resto</b>. El resto siempre tiene que ser <b>menor</b> que el divisor.',
        ej: { t: '47 : 5', pasos: ['Busca el múltiplo de 5 más cercano a 47 sin pasarse: 5 · 9 = 45.', 'Lo que sobra: 47 − 45 = 2.', 'Cociente <b>9</b>, resto <b>2</b>.', 'Compruebo: 5 · 9 + 2 = 47.'] } },
      { t: 'Dividir números de dos dígitos', p: 'Puedes <b>descomponer</b> el dividendo en partes fáciles de dividir y luego sumar los resultados.',
        ej: { t: '84 : 4', pasos: ['Descompón 84 = 80 + 4.', '80 : 4 = 20 y 4 : 4 = 1.', 'Suma: 20 + 1 = <b>21</b>.'] } }
    ],
    gen: [
      () => { const d = R(2, 9), q = R(2, 10), n = d * q; if (n < 10) return null; return mc(`¿Cuánto es <b>${n} : ${d}</b>?`, q, [q + 1, q - 1, n - d, d], `¿Qué número por ${d} da ${n}? ${d} · ${q} = ${n}. Entonces <b>${n} : ${d} = ${q}</b>.`); },
      () => { const d = R(3, 9), q = R(3, 11), r = R(1, d - 1), n = d * q + r; if (n > 99) return null;
        return mc(`Divide <b>${n} : ${d}</b>. ¿Cuál es el cociente y el resto?`, `${q} y resto ${r}`, [`${q - 1} y resto ${r + d}`, `${q + 1} y resto ${r}`, `${q} y resto ${r + 1 < d ? r + 1 : r - 1}`, `${q + 1} y resto 0`],
          `${d} · ${q} = ${d * q}, y sobran ${n} − ${d * q} = ${r}. Cociente <b>${q}</b>, resto <b>${r}</b> (el resto es menor que ${d}).`); },
      () => { const cosas = [['galletas', 'amigos'], ['láminas', 'niños'], ['flores', 'floreros'], ['manzanas', 'canastos']], [c, g] = P(cosas), k = R(2, 6), q = R(4, 12), n = k * q;
        return mc(`Se reparten <b>${n} ${c}</b> en partes iguales entre <b>${k} ${g}</b>. ¿Cuántas le tocan a cada uno?`, q, [n - k, q + 1, q - 1, n + k], `Repartir en partes iguales es dividir: ${n} : ${k} = <b>${q}</b>.`, grupo(n, q)); },
      () => { const a = R(3, 9), b = R(3, 9), p = a * b; return mc(`Si <b>${a} · ${b} = ${p}</b>, ¿cuánto es <b>${p} : ${b}</b>?`, a, [b === a ? a + 1 : b, p - b, a + 1, a - 1], `La división es la operación inversa: si ${a} · ${b} = ${p}, entonces ${p} : ${b} = <b>${a}</b>.`); },
      () => { const d = P([2, 3, 4]), q0 = R(1, 2), u = d * R(1, Math.floor(9 / d)), n = d * 10 * q0 + u; if (n > 99 || n % d) return null; const q = n / d;
        return mc(`¿Cuánto es <b>${n} : ${d}</b>?`, q, [q + 10, q - 1, q + 1, n - d], `Descompón: ${n} = ${d * 10 * q0} + ${u}. ${d * 10 * q0} : ${d} = ${10 * q0} y ${u} : ${d} = ${u / d}. Suma: <b>${q}</b>.`); },
      () => { const n = R(11, 99); return mc(`¿Cuánto es <b>${n} : 1</b>?`, n, [1, 0, n - 1, n + 1], `Todo número dividido por 1 da el mismo número: <b>${n}</b>.`); }
    ]
  });

  /* 5. Fracciones (OA 8, 9, 10) */
  const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
  const fr = (a, b) => `${a}/${b}`;
  isla({
    id: 'frac', pistas: [["Cuenta primero cuántas partes iguales hay en total: ese es el número de abajo (denominador). Después cuenta las pintadas: ese es el número de arriba (numerador).", 0], ["Todas tienen el mismo número de abajo, así que las partes son del mismo tamaño. Gana la que tiene más partes: la del número de arriba más grande.", 2], ["Todas tienen el mismo número de arriba. Piensa en una pizza: si la divides en menos partes, cada parte es más grande. Gana la del número de abajo más chico.", 2], ["Mira los denominadores de las opciones y busca por qué número hay que multiplicar el denominador de la fracción para llegar a ese. Multiplica también el numerador por ese mismo número.", 2], ["Si los números de abajo son iguales, ese número no cambia. Solo suma o resta los números de arriba.", 3], ["Un entero tiene tantas partes como dice el denominador. Para pasar a número mixto, divide el numerador por el denominador: el cociente son los enteros y el resto, las partes que sobran. Para volver a fracción, multiplica los enteros por el denominador y suma el numerador.", 4], ["Primero divide la cantidad por el número de abajo para saber cuánto vale una parte. Después multiplica por el número de arriba.", 1]], eje: 'Números y operaciones', titulo: 'Fracciones', icono: '½', color: '#ffb020', oa: 'OA 8, OA 9 y OA 10',
    aprende: [
      { t: '¿Qué es una fracción?', p: `Una fracción es una parte de un entero que se dividió en <b>partes iguales</b>. El número de abajo, el <b>denominador</b>, dice en cuántas partes se dividió. El de arriba, el <b>numerador</b>, dice cuántas partes tomamos. Aquí hay ${F(3, 8)} pintado.`, v: pie(8, 3),
        ej: { t: 'Leer una fracción', pasos: [`La pizza está dividida en 8 partes iguales: denominador 8.`, `Hay 3 partes pintadas: numerador 3.`, `Se escribe ${F(3, 8)} y se lee <b>"tres octavos"</b>.`] } },
      { t: 'Fracción de un grupo', p: `Para calcular ${F(1, 4)} de 12, divides 12 en 4 grupos iguales: cada grupo tiene 3.`, v: grupo(12, 3),
        ej: { t: `¿Cuánto es ${F(3, 4)} de 12?`, pasos: ['Divide por el denominador: 12 : 4 = 3. Eso es un cuarto.', 'Multiplica por el numerador: 3 · 3 = 9.', `${F(3, 4)} de 12 es <b>9</b>.`] } },
      { t: 'Comparar y fracciones equivalentes', p: `Con el <b>mismo denominador</b>, es mayor la que tiene mayor numerador: ${F(5, 8)} &gt; ${F(3, 8)}. Con el <b>mismo numerador</b>, es mayor la de denominador <b>menor</b>, porque sus partes son más grandes: ${F(1, 3)} &gt; ${F(1, 5)}. Las fracciones <b>equivalentes</b> representan la misma cantidad: ${F(1, 2)} = ${F(2, 4)} = ${F(4, 8)}.`, v: barra(2, 1, C.c) + barra(4, 2, C.c) + barra(8, 4, C.c),
        ej: { t: `¿Es ${F(3, 6)} equivalente a ${F(1, 2)}?`, pasos: [`Multiplica arriba y abajo de ${F(1, 2)} por el mismo número, 3.`, `1 · 3 = 3 y 2 · 3 = 6.`, `Sí: <b>${F(1, 2)} = ${F(3, 6)}</b>.`] } },
      { t: 'Sumar y restar fracciones', p: `Si tienen el <b>mismo denominador</b>, sumas o restas solo los numeradores. El denominador <b>no cambia</b>, porque las partes siguen siendo del mismo tamaño.`,
        ej: { t: `${F(2, 7)} + ${F(3, 7)}`, pasos: ['Los denominadores son iguales (7), así que se mantiene.', 'Suma los numeradores: 2 + 3 = 5.', `Resultado: <b>${F(5, 7)}</b>.`] } },
      { t: 'Números mixtos', p: `Un número mixto tiene un número entero y una fracción, como ${M(1, 3, 4)} (un entero y tres cuartos). ${F(7, 4)} es lo mismo que ${M(1, 3, 4)}, porque ${F(4, 4)} forman un entero.`, v: pie(4, 4) + pie(4, 3),
        ej: { t: `Pasar ${F(7, 4)} a número mixto`, pasos: ['Divide el numerador por el denominador: 7 : 4 = 1, resto 3.', 'El cociente es el entero: 1.', `El resto es el nuevo numerador: 3, y el denominador sigue siendo 4.`, `<b>${F(7, 4)} = ${M(1, 3, 4)}</b>.`] } }
    ],
    gen: [
      () => { const n = P(DEN.slice(0, 7)), k = R(1, n - 1), conPie = Math.random() < .6;
        return mc('¿Qué fracción está <b>pintada</b>?', fr(k, n), [fr(n - k, n), fr(k, n - k), fr(n, k), fr(k, n + 1), fr(k + 1, n)], `Hay ${n} partes iguales (denominador) y ${k} pintadas (numerador): <b>${F(k, n)}</b>.`, conPie ? pie(n, k) : barra(n, k)); },
      () => { const n = P(DEN.filter(d => d >= 5)), set = new Set(); while (set.size < 4) set.add(R(1, n - 1)); const arr = [...set], mx = Math.max(...arr);
        return mc('¿Cuál fracción es la <b>mayor</b>?', fr(mx, n), arr.filter(x => x !== mx).map(x => fr(x, n)), `Todas tienen denominador ${n}, así que gana la de mayor numerador: <b>${F(mx, n)}</b>.`); },
      () => { const a = R(1, 3), ds = shuf(DEN.filter(d => d > a)).slice(0, 4), mn = Math.min(...ds);
        return mc('¿Cuál fracción es la <b>mayor</b>?', fr(a, mn), ds.filter(x => x !== mn).map(x => fr(a, x)), `Todas tienen numerador ${a}. Si el denominador es más chico, las partes son más grandes. La mayor es <b>${F(a, mn)}</b>.`); },
      () => { const [a, b] = P([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]), ks = [2, 3, 4, 5, 6].filter(k => DEN.includes(b * k) || b * k === 100); const k = P(ks); if (!k) return null; const A = a * k, B = b * k;
        const dis = []; for (let x = 1; x < B; x++) if (x * b !== a * B) dis.push(fr(x, B));
        return mc(`¿Qué fracción es <b>equivalente</b> a ${F(a, b)}?`, fr(A, B), shuf(dis), `Multiplica numerador y denominador por ${k}: ${a} · ${k} = ${A} y ${b} · ${k} = ${B}. Entonces ${F(a, b)} = <b>${F(A, B)}</b>.`); },
      () => { const n = P(DEN.filter(d => d >= 5)), a = R(1, n - 2), b = R(1, n - 1 - a), s = a + b, suma = Math.random() < .55;
        if (suma) return mc(`¿Cuánto es ${F(a, n)} + ${F(b, n)}?`, fr(s, n), [fr(s, 2 * n), fr(s + 1, n), fr(Math.abs(a - b) || s + 2, n), fr(a * b, n)], `Mismo denominador: se mantiene el ${n} y se suman los numeradores, ${a} + ${b} = ${s}. Resultado: <b>${F(s, n)}</b>.`);
        return mc(`¿Cuánto es ${F(s, n)} − ${F(b, n)}?`, fr(a, n), [fr(s + b, n), fr(a + 1, n), fr(a, 2 * n), fr(a, n - b > 1 ? n - b : n + 1)], `Mismo denominador: se mantiene el ${n} y se restan los numeradores, ${s} − ${b} = ${a}. Resultado: <b>${F(a, n)}</b>.`); },
      () => { const d = P([2, 3, 4, 5, 6, 8]), w = R(1, 4), r = R(1, d - 1), num = w * d + r, dir = Math.random() < .5;
        if (dir) return mc(`¿Qué número mixto es igual a ${F(num, d)}?`, `${w} ${r}/${d}`, [`${w + 1} ${r}/${d}`, `${w} ${d - r}/${d}`, `${r} ${w}/${d}`, `${w} ${r + 1 < d ? r + 1 : r - 1}/${d}`], `${num} : ${d} = ${w}, resto ${r}. Son ${w} enteros y ${F(r, d)}: <b>${M(w, r, d)}</b>.`);
        return mc(`¿Qué fracción es igual a ${M(w, r, d)}?`, fr(num, d), [fr(w + r, d), fr(w * r, d), fr(num + 1, d), fr(w * d, d + r), fr(num, d + 1)], `Cada entero tiene ${d} partes: ${w} · ${d} = ${w * d}, más ${r} son ${num}. Resultado: <b>${F(num, d)}</b>.`); },
      () => { const d = P([2, 3, 4, 5]), a = R(1, d - 1), g = R(2, 5), n = d * g, res = a * g;
        return mc(`¿Cuánto es ${F(a, d)} de <b>${n}</b>?`, res, [g, n - res, res + 1, res + g, n], `Divide por el denominador: ${n} : ${d} = ${g}. Multiplica por el numerador: ${g} · ${a} = <b>${res}</b>.`, grupo(n, res)); }
    ]
  });

  /* 6. Decimales (OA 11, 12) */
  isla({
    id: 'deci', pistas: [["La cuadrícula tiene 100 cuadritos y cada columna llena son 10. Cuenta los pintados: esa cantidad son centésimos y se escribe con dos cifras después de la coma (por ejemplo, 35 cuadritos son 0,35).", 0], ["Los décimos (de 10 partes) tienen una cifra después de la coma; los centésimos (de 100 partes) tienen dos cifras después de la coma.", 0], ["Agrega un cero a los números que tienen una sola cifra después de la coma, para que todos tengan dos. Después compáralos como números normales.", 1], ["Escribe un número debajo del otro con las comas alineadas. Completa con un 0 si falta una cifra y suma como siempre, desde la derecha.", 2], ["Escribe un número debajo del otro con las comas alineadas. Resta desde la derecha y pide prestado si hace falta.", 2], ["«Cuánto suman» significa sumar. Alinea las comas y completa con ceros antes de sumar.", 2]], eje: 'Números y operaciones', titulo: 'Decimales', icono: '0,5', color: '#e0457b', oa: 'OA 11 y OA 12',
    aprende: [
      { t: 'Décimos y centésimos', p: `Si un entero se divide en 10 partes, cada una es un <b>décimo</b>: ${F(1, 10)} = 0,1. Si se divide en 100, cada una es un <b>centésimo</b>: ${F(1, 100)} = 0,01. La coma separa los enteros de las partes. Aquí hay 35 cuadritos pintados de 100: <b>0,35</b>.`, v: grilla100(35),
        ej: { t: '¿Qué número es 0,35?', pasos: ['El 0 está en los enteros: no hay ningún entero completo.', 'El 3 está en los décimos: 3 columnas de 10.', 'El 5 está en los centésimos: 5 cuadritos más.', `0,35 = ${F(35, 100)} = <b>treinta y cinco centésimos</b>.`] } },
      { t: 'Comparar decimales', p: 'Compara primero los enteros, después los décimos y después los centésimos. Un buen truco es <b>agregar un cero</b> para que tengan la misma cantidad de cifras después de la coma.',
        ej: { t: '¿Qué es mayor: 0,5 o 0,45?', pasos: ['Agrega un cero: 0,5 = 0,50.', 'Compara 0,50 con 0,45: 50 centésimos contra 45.', '<b>0,5 es mayor</b>, aunque 45 parezca más grande que 5.'] } },
      { t: 'Sumar y restar decimales', p: 'Escribe los números uno bajo el otro con las <b>comas alineadas</b>. Completa con ceros si hace falta, suma o resta como siempre y pon la coma en el mismo lugar.', v: columna('2,35', '1,40', '+', '3,75'),
        ej: { t: '2,35 + 1,4', pasos: ['Alinea las comas y completa: 1,4 = 1,40.', 'Centésimos: 5 + 0 = 5. Décimos: 3 + 4 = 7. Enteros: 2 + 1 = 3.', 'Resultado: <b>3,75</b>.'] } }
    ],
    gen: [
      () => { const k = R(11, 98); if (k % 10 === 0) return null; return mc('¿Qué número decimal representa la parte pintada?', D(k), [String(k), D(k * 10), '0,0' + (k % 10), D((k % 10) * 10 + Math.floor(k / 10))], `Hay ${k} cuadritos pintados de 100: ${F(k, 100)} = <b>${D(k)}</b>.`, grilla100(k)); },
      () => { const t = Math.random() < .5; if (t) { const k = R(1, 9); return mc(`¿Cómo se escribe ${F(k, 10)} como decimal?`, D(k * 10), [k + ',0', D(k), String(k * 10), '1,' + k], `${F(k, 10)} son ${k} décimos: <b>${D(k * 10)}</b>.`, barra(10, k, C.e)); }
        const k = R(11, 99); if (k % 10 === 0) return null; return mc(`¿Cómo se escribe ${F(k, 100)} como decimal?`, D(k), [D(k * 10), String(k), k + ',0', '0,0' + k], `${F(k, 100)} son ${k} centésimos: <b>${D(k)}</b>.`); },
      () => { const set = new Set(); const a = R(2, 9) * 10; set.add(a); set.add(a - 10 + R(1, 9)); while (set.size < 4) { const v = P([R(1, 9) * 10, R(11, 99)]); if (v % 10 || v !== a) set.add(v); } const arr = [...set], mx = Math.max(...arr);
        return mc('¿Cuál es el número <b>mayor</b>?', D(mx), arr.filter(x => x !== mx).map(D), `Agrega ceros para comparar: ${arr.map(x => D(x).includes(',') && D(x).split(',')[1].length === 1 ? D(x) + '0' : D(x)).join(', ')}. El mayor es <b>${D(mx)}</b>.`); },
      () => { const a = R(110, 650), b = P([R(11, 99) * 10, R(110, 340)]), s = a + b;
        return mc(`¿Cuánto es <b>${D(a)} + ${D(b)}</b>?`, D(s), [D(s + 10), D(s - 1), D(s + 100), D(a + Math.round(b / 10))], `Alinea las comas y completa con ceros: ${D(a)} + ${D(b)} = <b>${D(s)}</b>.`); },
      () => { const a = R(250, 900), b = R(110, a - 60), r = a - b;
        return mc(`¿Cuánto es <b>${D(a)} − ${D(b)}</b>?`, D(r), [D(r + 10), D(r - 10), D(r + 100), D(r + 1)], `Alinea las comas y resta columna por columna: ${D(a)} − ${D(b)} = <b>${D(r)}</b>.`); },
      () => { const nom = P(NOMBRES), a = R(11, 30) * 5, b = R(10, 25) * 5, s = a + b, cosa = P([['una cinta', 'otra cinta', 'm'], ['una botella', 'otra botella', 'litros']]);
        return mc(`${nom} tiene ${cosa[0]} de <b>${D(a)} ${cosa[2]}</b> y ${cosa[1]} de <b>${D(b)} ${cosa[2]}</b>. ¿Cuánto suman entre las dos?`, D(s) + ' ' + cosa[2], [D(s + 10) + ' ' + cosa[2], D(Math.abs(a - b)) + ' ' + cosa[2], D(s + 100) + ' ' + cosa[2], D(s - 5) + ' ' + cosa[2]], `Suma con las comas alineadas: ${D(a)} + ${D(b)} = <b>${D(s)}</b>.`); }
    ]
  });

  /* 7. Patrones y ecuaciones (OA 13, 14) */
  isla({
    id: 'alge', pistas: [["Resta un número al siguiente para saber cuánto aumenta cada vez. Suma ese mismo salto al último número.", 0], ["Calcula cuánto disminuye de un número al siguiente. Resta ese mismo salto al último número.", 0], ["Mira cada columna: ¿qué le pasó al número de arriba para convertirse en el de abajo? Prueba sumando o multiplicando, y revisa que la regla sirva para todas las columnas.", 0], ["Usa la operación inversa: si a x le sumaron un número, para encontrar x resta ese número al resultado.", 1], ["Usa la operación inversa: si a x le restaron un número, para encontrar x suma ese número al resultado.", 1], ["Piensa: ¿cuánto le tengo que quitar al primer número para que quede el resultado? Calcula la diferencia entre los dos números.", 1], ["Primero resuelve como si fuera un signo =. Después piensa: si es «menor que», sirven los números más chicos; si es «mayor que», los más grandes. Puedes probar cada opción poniéndola en lugar de x.", 2]], eje: 'Patrones y álgebra', titulo: 'Patrones y ecuaciones', icono: 'x', color: '#0ea5e9', oa: 'OA 13 y OA 14',
    aprende: [
      { t: 'Patrones', p: 'Un patrón es una regla que se repite. Para descubrirla, mira cuánto cambia de un número al siguiente. En una tabla, busca qué operación transforma cada número de entrada en su salida.',
        v: '<table class="tpos"><tr><th>Entrada</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>Salida</th><td>3</td><td>6</td><td>9</td><td>12</td></tr></table>',
        ej: { t: '3, 7, 11, 15, ... ¿qué sigue?', pasos: ['De 3 a 7 aumenta 4. De 7 a 11, también 4. De 11 a 15, otra vez 4.', 'La regla es <b>sumar 4</b>.', '15 + 4 = <b>19</b>.'] } },
      { t: 'Ecuaciones', p: 'Una ecuación es una igualdad con un número escondido, que llamamos <b>x</b>. Para encontrarlo usa la <b>operación inversa</b>: si a x le sumaron algo, réstalo; si le restaron, súmalo.',
        ej: { t: 'x + 15 = 42', pasos: ['A x le sumaron 15. La operación inversa es restar.', 'x = 42 − 15 = 27.', 'Compruebo: 27 + 15 = 42. ¡Correcto! <b>x = 27</b>.'] } },
      { t: 'Inecuaciones', p: 'En una inecuación hay un signo <b>&lt;</b> (menor que) o <b>&gt;</b> (mayor que). Tiene varias soluciones: todos los números que hacen verdadera la desigualdad.',
        ej: { t: 'x + 5 < 12', pasos: ['Si fuera un =, x sería 12 − 5 = 7.', 'Como es "menor que", x tiene que ser menor que 7.', 'Soluciones: <b>0, 1, 2, 3, 4, 5 o 6</b>.'] } }
    ],
    gen: [
      () => { const s = R(2, 30), k = R(2, 12), seq = [0, 1, 2, 3].map(i => s + i * k), nx = s + 4 * k;
        return mc(`¿Qué número sigue? <b>${seq.join(', ')}, ...</b>`, nx, [nx + 1, nx - 1, nx + k, seq[3] + k - 2, nx - k + 1], `Cada número aumenta ${k}. ${seq[3]} + ${k} = <b>${nx}</b>.`); },
      () => { const s = R(60, 100), k = R(3, 9), seq = [0, 1, 2, 3].map(i => s - i * k), nx = s - 4 * k;
        return mc(`¿Qué número sigue? <b>${seq.join(', ')}, ...</b>`, nx, [nx + 1, nx - 1, nx - k, seq[3] + k, nx + 2], `Cada número disminuye ${k}. ${seq[3]} − ${k} = <b>${nx}</b>.`); },
      () => { const op = P(['+', '·']), k = op === '+' ? R(3, 15) : R(2, 9), f = x => op === '+' ? x + k : x * k, ins = [1, 2, 3, 4], q = R(6, 10);
        const tb = `<table class="tpos"><tr><th>Entrada</th>${ins.map(x => `<td>${x}</td>`).join('')}<td>${q}</td></tr><tr><th>Salida</th>${ins.map(x => `<td>${f(x)}</td>`).join('')}<td>?</td></tr></table>`;
        return mc('Observa la tabla. ¿Qué número va en el <b>?</b>', f(q), [op === '+' ? q * k : q + k, f(q) + 1, f(q) - 1, f(4) + (op === '+' ? 1 : k)], `La regla es <b>${op === '+' ? 'sumar ' + k : 'multiplicar por ' + k}</b>. Para ${q}: ${q} ${op} ${k} = <b>${f(q)}</b>.`, tb); },
      () => { const x = R(5, 60), a = R(5, 40), c = x + a; if (c > 100) return null; return mc(`Resuelve: <b>x + ${a} = ${c}</b>`, x, [c + a, x + 1, x - 1, x + 10], `Operación inversa: x = ${c} − ${a} = <b>${x}</b>. Compruebo: ${x} + ${a} = ${c}.`); },
      () => { const b = R(5, 40), c = R(10, 60), x = b + c; if (x > 100) return null; return mc(`Resuelve: <b>x − ${b} = ${c}</b>`, x, [c - b < 0 ? c + 1 : c - b, x + 1, x - 10, x + 10], `Operación inversa: x = ${c} + ${b} = <b>${x}</b>. Compruebo: ${x} − ${b} = ${c}.`); },
      () => { const a = R(30, 90), x = R(5, a - 5), c = a - x; return mc(`Resuelve: <b>${a} − x = ${c}</b>`, x, [a + c, x + 1, x - 1, c], `¿Cuánto le quito a ${a} para que quede ${c}? x = ${a} − ${c} = <b>${x}</b>.`); },
      () => { const a = R(3, 20), c = R(a + 6, 50), lim = c - a, sol = R(0, lim - 1), menor = Math.random() < .6;
        if (menor) return mc(`¿Qué número hace verdadera la inecuación <b>x + ${a} &lt; ${c}</b>?`, sol, [lim, lim + R(1, 5), lim + R(6, 12), c], `x tiene que ser menor que ${c} − ${a} = ${lim}. Solo <b>${sol}</b> sirve: ${sol} + ${a} = ${sol + a}, que es menor que ${c}.`);
        const s2 = lim + R(1, 9); return mc(`¿Qué número hace verdadera la inecuación <b>x + ${a} &gt; ${c}</b>?`, s2, [lim, R(0, lim - 1), Math.max(0, lim - R(2, 6)), Math.floor(lim / 2)], `x tiene que ser mayor que ${c} − ${a} = ${lim}. Solo <b>${s2}</b> sirve: ${s2} + ${a} = ${s2 + a}, que es mayor que ${c}.`); }
    ]
  });

  /* 8. Ubicación y cuerpos (OA 15, 16) */
  const OBJS = ['árbol', 'casa', 'estrella', 'pelota'];
  const VISTAS = { cilindro: { arriba: 'Círculo', frente: 'Rectángulo' }, cono: { arriba: 'Círculo', frente: 'Triángulo' }, cubo: { arriba: 'Cuadrado', frente: 'Cuadrado' }, esfera: { arriba: 'Círculo', frente: 'Círculo' }, 'pirámide': { arriba: 'Cuadrado', frente: 'Triángulo' } };
  function ponerObjs() { const used = new Set(), out = []; for (const t of OBJS) { let c, f; do { c = R(0, 4); f = R(1, 5); } while (used.has(c + ',' + f)); used.add(c + ',' + f); out.push({ t, c, f }); } return out; }
  isla({
    id: 'geo1', pistas: [["Desde el objeto, baja la vista hasta las letras de abajo: esa es la columna. Después mira a la izquierda el número de su fila. Se escribe primero la letra y después el número.", 0], ["Busca la letra abajo y sube por esa columna hasta el número de la fila. Mira qué dibujo hay en esa casilla.", 0], ["Compara las letras de las columnas: las que van más adelante en el abecedario (A, B, C, D, E) están más a la derecha.", 0], ["Imagina que te subes arriba del cuerpo y miras hacia abajo, o que lo miras de frente a la altura de tus ojos. ¿Qué silueta ves?", 1], ["Todas las caras de una caja con forma de prisma rectangular son rectángulos. Mires desde donde mires de frente, ves una de esas caras.", 1]], eje: 'Geometría', titulo: 'Mapas y cuerpos', icono: '▲', color: '#22a35a', oa: 'OA 15 y OA 16',
    aprende: [
      { t: 'Ubicar objetos en un mapa', p: 'En un mapa cuadriculado cada casilla tiene una <b>letra</b> (la columna) y un <b>número</b> (la fila). Primero buscas la letra abajo y después subes hasta el número. También podemos decir dónde está algo comparándolo con otro: a la derecha, a la izquierda, arriba o abajo.', v: mapa([{ t: 'casa', c: 1, f: 3 }, { t: 'árbol', c: 3, f: 1 }, { t: 'estrella', c: 4, f: 5 }]),
        ej: { t: '¿Dónde está la casa?', pasos: ['Baja la vista desde la casa hasta las letras: está sobre la <b>B</b>.', 'Mira la fila a la izquierda: es la <b>3</b>.', 'La casa está en la casilla <b>B3</b>.'] } },
      { t: 'Vistas de los cuerpos', p: 'Un mismo cuerpo se ve distinto según desde dónde lo mires: <b>desde el frente, desde el lado o desde arriba</b>. Un cilindro, por ejemplo, desde el frente parece un rectángulo y desde arriba un círculo.', v: cuerpo('cilindro') + cuerpo('cono'),
        ej: { t: '¿Cómo se ve un cono?', pasos: ['Desde el frente ves su silueta: un <b>triángulo</b>.', 'Desde arriba ves su base redonda: un <b>círculo</b> (con la punta en el centro).'] } }
    ],
    gen: [
      () => { const os = ponerObjs(), o = P(os), ans = LET[o.c] + o.f, otros = os.filter(x => x !== o).map(x => LET[x.c] + x.f);
        return mc(`¿En qué casilla está ${o.t === 'casa' || o.t === 'estrella' || o.t === 'pelota' ? 'la' : 'el'} <b>${o.t}</b>?`, ans, [LET[(o.c + 1) % 5] + o.f, LET[o.c] + (o.f % 5 + 1), ...otros, LET[o.f - 1] + (o.c + 1)], `Busca la letra de su columna (${LET[o.c]}) y el número de su fila (${o.f}): <b>${ans}</b>.`, mapa(os)); },
      () => { const os = ponerObjs(), o = P(os);
        return mc(`¿Qué objeto está en la casilla <b>${LET[o.c]}${o.f}</b>?`, cap(o.t), OBJS.filter(x => x !== o.t).map(cap), `Ve a la columna ${LET[o.c]} y sube hasta la fila ${o.f}: ahí está ${o.t === 'árbol' ? 'el' : 'la'} <b>${o.t}</b>.`, mapa(os)); },
      () => { const os = ponerObjs(), [a, b] = shuf(os); if (a.c === b.c) return null; const der = b.c > a.c, art = t => t === 'árbol' ? 'el' : 'la';
        return mc(`¿Dónde está ${art(b.t)} <b>${b.t}</b> en relación con ${art(a.t)} <b>${a.t}</b>?`, der ? 'A la derecha' : 'A la izquierda', [der ? 'A la izquierda' : 'A la derecha', 'Justo encima', 'En la misma casilla'], `${cap(art(b.t))} ${b.t} está en la columna ${LET[b.c]} y ${art(a.t)} ${a.t} en la ${LET[a.c]}. Por eso está <b>${der ? 'a la derecha' : 'a la izquierda'}</b>.`, mapa(os)); },
      () => { const t = P(Object.keys(VISTAS)), desde = P(['arriba', 'frente']), ans = VISTAS[t][desde];
        return mc(`¿Qué figura ves si miras este <b>${t}</b> desde ${desde === 'arriba' ? '<b>arriba</b>' : 'el <b>frente</b>'}?`, ans, ['Círculo', 'Cuadrado', 'Triángulo', 'Rectángulo'].filter(x => x !== ans), `Imagina el ${t} ${desde === 'arriba' ? 'visto desde el techo' : 'parado frente a ti'}: se ve como un <b>${ans.toLowerCase()}</b>.`, cuerpo(t)); },
      () => { const desde = P(['arriba', 'frente', 'lado']), ans = desde === 'arriba' ? 'Rectángulo largo y angosto' : desde === 'frente' ? 'Rectángulo largo' : 'Rectángulo corto';
        return mc(`Esta caja tiene forma de prisma (largo 3, ancho 1, alto 2). Desde ${desde === 'arriba' ? 'arriba' : 'el ' + desde}, ¿qué ves?`, 'Un rectángulo', ['Un círculo', 'Un triángulo', 'Un pentágono'], `Todas las caras de esta caja son rectángulos, así que desde ${desde === 'arriba' ? 'arriba' : 'el ' + desde} ves <b>un rectángulo</b>.`, cuerpo('prisma')); }
    ]
  });

  /* 9. Simetría, movimientos y ángulos (OA 17, 18, 19) */
  isla({
    id: 'geo2', pistas: [["Imagina que doblas cada letra por la mitad, de arriba hacia abajo o de lado a lado. Si las dos mitades calzan exacto, la letra tiene eje de simetría.", 0], ["Imagina todas las formas de doblar la figura para que las dos mitades calcen: de arriba a abajo, de lado a lado y en diagonal. Cuenta cuántas formas sirven.", 0], ["Compara las dos figuras: si está igual y solo se movió, es traslación; si quedó al revés, como en un espejo, es reflexión; si quedó girada o acostada, es rotación.", 1], ["El lado azul está sobre el 0. Sigue el lado rojo hasta los números y léelos contando desde ese 0, de derecha a izquierda.", 2], ["Compara el ángulo con la esquina de un cuaderno, que mide 90°: si es más cerrado es agudo, si es igual es recto y si es más abierto es obtuso.", 2]], eje: 'Geometría', titulo: 'Simetría y ángulos', icono: '∠', color: '#f97316', oa: 'OA 17, OA 18 y OA 19',
    aprende: [
      { t: 'Simetría', p: 'Una figura es <b>simétrica</b> si una línea, el <b>eje de simetría</b>, la divide en dos mitades iguales que calzan perfecto al doblarla, como un espejo. El cuadrado tiene 4 ejes, el rectángulo 2, el triángulo equilátero 3 y el círculo infinitos.',
        ej: { t: '¿La letra A es simétrica?', pasos: ['Imagina una línea vertical por el medio de la A.', 'Si doblas por ahí, el lado izquierdo calza con el derecho.', '<b>Sí, la A tiene un eje de simetría vertical</b>.'] } },
      { t: 'Trasladar, reflejar y rotar', p: '<b>Traslación</b>: la figura se desliza a otro lugar sin girar. <b>Reflexión</b>: la figura se da vuelta como en un espejo. <b>Rotación</b>: la figura gira alrededor de un punto. En los tres casos la figura no cambia de forma ni de tamaño.', v: movimiento('Reflexión'),
        ej: { t: '¿Qué pasó con la L?', pasos: ['La figura azul es una L.', 'La roja quedó "al revés", con el pie hacia la izquierda, como en un espejo.', 'Es una <b>reflexión</b>.'] } },
      { t: 'Ángulos y transportador', p: 'Un ángulo se mide en <b>grados (°)</b> con el transportador. Pon el centro en el vértice, el 0 sobre un lado y lee el número por donde pasa el otro lado. Menos de 90° es <b>agudo</b>, 90° exacto es <b>recto</b> y entre 90° y 180° es <b>obtuso</b>.', v: transportador(50),
        ej: { t: 'Medir el ángulo del dibujo', pasos: ['El centro del transportador está en el vértice.', 'El lado azul pasa por el 0.', 'El lado rojo pasa por el <b>50</b>.', 'El ángulo mide <b>50°</b>: es agudo porque es menor que 90°.'] } }
    ],
    gen: [
      () => { const sim = ['A', 'H', 'M', 'T', 'U', 'V', 'W', 'X', 'Y', 'O', 'I'], no = ['F', 'G', 'J', 'L', 'N', 'P', 'R', 'S', 'Z'], ans = P(sim);
        return mc('¿Cuál de estas letras tiene <b>eje de simetría</b>?', ans, shuf(no).slice(0, 3), `Si doblas la <b>${ans}</b> por la mitad, ambos lados calzan. Las otras no se pueden doblar así.`); },
      () => { const f = P([['un cuadrado', '4'], ['un rectángulo', '2'], ['un triángulo equilátero', '3'], ['la letra H', '2'], ['la letra A', '1'], ['la letra F', '0']]);
        return mc(`¿Cuántos ejes de simetría tiene <b>${f[0]}</b>?`, f[1], ['0', '1', '2', '3', '4'].filter(x => x !== f[1]), `${cap(f[0])} tiene <b>${f[1]}</b> eje${f[1] === '1' ? '' : 's'} de simetría.`); },
      () => { const t = P(['Traslación', 'Reflexión', 'Rotación']);
        const ex = { 'Traslación': 'la figura solo se deslizó: quedó igual, sin girar ni darse vuelta', 'Reflexión': 'la figura quedó dada vuelta, como en un espejo', 'Rotación': 'la figura giró: ahora está acostada' }[t];
        return mc('La figura azul se movió y quedó como la roja. ¿Qué movimiento se hizo?', t, ['Traslación', 'Reflexión', 'Rotación'].filter(x => x !== t), `Fíjate que ${ex}. Es una <b>${t.toLowerCase()}</b>.`, movimiento(t)); },
      () => { const a = P([20, 30, 40, 60, 70, 110, 120, 130, 140, 150, 160]);
        return mc('¿Cuánto mide el ángulo marcado con el transportador?', a + '°', [(180 - a) + '°', (a + 10) + '°', (a - 10) + '°', (a + 20) + '°'], `El lado azul está en el 0 y el rojo pasa por el ${a}. Mide <b>${a}°</b>. Ojo: no leas desde el otro lado (${180 - a}°).`, transportador(a)); },
      () => { const a = P([25, 40, 60, 75, 90, 90, 110, 135, 150]), t = a < 90 ? 'Agudo' : a === 90 ? 'Recto' : 'Obtuso';
        return mc(`Este ángulo mide <b>${a}°</b>. ¿Qué tipo de ángulo es?`, t, ['Agudo', 'Recto', 'Obtuso', 'Extendido'].filter(x => x !== t), `${a}° es ${a < 90 ? 'menor que 90°' : a === 90 ? 'exactamente 90°' : 'mayor que 90° y menor que 180°'}: es un ángulo <b>${t.toLowerCase()}</b>.`, angulo(a)); }
    ]
  });

  /* 10. El tiempo (OA 20, 21) */
  const MESES = [['enero', 31], ['marzo', 31], ['abril', 30], ['mayo', 31], ['junio', 30], ['julio', 31], ['agosto', 31], ['septiembre', 30], ['octubre', 31], ['noviembre', 30], ['diciembre', 31]];
  const hh = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
  isla({
    id: 'tiempo', pistas: [["Primero mira la aguja corta (roja): marca la hora. Después mira la aguja larga (azul): multiplica por 5 el número al que apunta y tendrás los minutos.", 0], ["Las horas p. m. son de la tarde y la noche: en formato de 24 horas se les suma 12. Los minutos no cambian.", 1], ["Si la hora es mayor que 12, réstale 12 y obtienes la hora p. m. Los minutos no cambian.", 1], ["Recuerda: 1 hora = 60 minutos, 1 minuto = 60 segundos, 1 semana = 7 días y 1 año = 12 meses. Multiplica la cantidad por su equivalencia.", 2], ["Usa el truco de los nudillos: cierra el puño y cuenta los meses tocando nudillo, hueco, nudillo... Los que caen en un nudillo tienen 31 días y los del hueco 30, menos febrero.", 2], ["Suma la duración a la hora de inicio. Cada 60 minutos son 1 hora más.", 2]], eje: 'Medición', titulo: 'El tiempo', icono: '◷', color: '#2346d8', oa: 'OA 20 y OA 21',
    aprende: [
      { t: 'Leer el reloj', p: 'La aguja <b>corta</b> (roja) marca las <b>horas</b> y la <b>larga</b> (azul) los <b>minutos</b>. Cada número del reloj equivale a <b>5 minutos</b> para la aguja larga: el 1 son 5 minutos, el 2 son 10, el 3 son 15...', v: reloj(3, 25),
        ej: { t: '¿Qué hora marca este reloj?', pasos: ['La aguja corta pasó el 3 y no llega al 4: son las <b>3</b> y algo.', 'La aguja larga está en el 5: 5 · 5 = <b>25 minutos</b>.', 'Son las <b>3:25</b>.'] } },
      { t: 'a. m., p. m. y 24 horas', p: '<b>a. m.</b> es antes del mediodía y <b>p. m.</b> es después. En formato de <b>24 horas</b>, a las horas de la tarde y de la noche se les suma 12: las 4:00 p. m. son las 16:00.',
        ej: { t: 'Las 7:30 p. m. en 24 horas', pasos: ['Es p. m., o sea de tarde o noche.', 'Suma 12 a la hora: 7 + 12 = 19.', 'Son las <b>19:30</b>.'] } },
      { t: 'Convertir unidades de tiempo', p: '1 minuto = <b>60 segundos</b>. 1 hora = <b>60 minutos</b>. 1 día = <b>24 horas</b>. 1 semana = <b>7 días</b>. 1 año = <b>12 meses</b>. Los meses tienen 30 o 31 días, menos febrero, que tiene 28 (o 29 en año bisiesto).',
        ej: { t: '¿Cuántos minutos son 3 horas?', pasos: ['Cada hora tiene 60 minutos.', 'Son 3 horas: 3 · 60 = 180.', 'Respuesta: <b>180 minutos</b>.'] } }
    ],
    gen: [
      () => { const h = R(1, 12), m = R(0, 11) * 5; const h2 = Math.round(m / 5) || 12; if (h2 === h) return null;
        return mc('¿Qué hora marca el reloj?', hh(h, m), [hh(h2, ((h % 12) * 5) % 60), hh(h % 12 + 1, m), hh(h, (m + 30) % 60), hh(h, (m + 5) % 60)], `La aguja corta indica las ${h}. La larga apunta a${m ? 'l ' + (m / 5) : 'l 12'}: ${m / 5 || 0} · 5 = ${m} minutos. Son las <b>${hh(h, m)}</b>.`, reloj(h, m)); },
      () => { const h = R(1, 11), m = P([0, 15, 30, 45]);
        return mc(`¿Cómo se escribe <b>${hh(h, m)} p. m.</b> en formato de 24 horas?`, hh(h + 12, m), [hh(h, m), hh(h + 10, m), hh(h + 2, m), hh(h + 11, m)], `En la tarde se suma 12: ${h} + 12 = ${h + 12}. Son las <b>${hh(h + 12, m)}</b>.`); },
      () => { const h = R(13, 23), m = P([0, 10, 20, 30, 40, 50]);
        return mc(`¿Qué hora es <b>${hh(h, m)}</b>?`, `${hh(h - 12, m)} p. m.`, [`${hh(h - 12, m)} a. m.`, `${hh(h - 10, m)} p. m.`, `${hh(h - 2, m)} p. m.`, `${hh(h - 11, m)} p. m.`], `Si la hora es mayor que 12, se le resta 12 y es p. m.: ${h} − 12 = ${h - 12}. Son las <b>${hh(h - 12, m)} p. m.</b>`); },
      () => { const t = P(['hm', 'ms', 'msm', 'am', 'sd']);
        if (t === 'hm') { const k = R(2, 6); return mc(`¿Cuántos minutos hay en <b>${k} horas</b>?`, k * 60, [k * 100, k * 24, k * 60 + 60, k * 30], `Cada hora tiene 60 minutos: ${k} · 60 = <b>${k * 60}</b>.`); }
        if (t === 'ms') { const k = R(2, 5); return mc(`¿Cuántos segundos hay en <b>${k} minutos</b>?`, k * 60, [k * 100, k * 10, k * 60 + 60, k * 30], `Cada minuto tiene 60 segundos: ${k} · 60 = <b>${k * 60}</b>.`); }
        if (t === 'msm') { const k = R(1, 4), s = R(1, 5) * 10, tot = k * 60 + s; return mc(`¿Cuántos segundos son <b>${k} minuto${k > 1 ? 's' : ''} y ${s} segundos</b>?`, tot, [k * 100 + s, k + s, tot + 60, k * 10 + s], `${k} · 60 = ${k * 60} segundos, más ${s}: <b>${tot}</b>.`); }
        if (t === 'am') { const k = R(2, 5); return mc(`¿Cuántos meses hay en <b>${k} años</b>?`, k * 12, [k * 10, k * 7, k * 12 + 12, k * 30], `Cada año tiene 12 meses: ${k} · 12 = <b>${k * 12}</b>.`); }
        const k = R(2, 5); return mc(`¿Cuántos días hay en <b>${k} semanas</b>?`, k * 7, [k * 5, k * 10, k * 7 + 7, k * 12], `Cada semana tiene 7 días: ${k} · 7 = <b>${k * 7}</b>.`); },
      () => { const [m, d] = P(MESES); return mc(`¿Cuántos días tiene el mes de <b>${m}</b>?`, d, [d === 31 ? 30 : 31, 28, 29, 32].filter(x => x !== d), `${cap(m)} tiene <b>${d} días</b>. Un truco: cuenta los meses con los nudillos de la mano; los meses en un nudillo tienen 31 días.`); },
      () => { const h1 = R(8, 15), m1 = P([0, 15, 30]), dur = P([30, 45, 60, 90, 120]), fin = h1 * 60 + m1 + dur;
        return mc(`Una película empieza a las <b>${hh(h1, m1)}</b> y dura <b>${dur} minutos</b>. ¿A qué hora termina?`, hh(Math.floor(fin / 60), fin % 60), [hh(h1, (m1 + dur) % 60), hh(Math.floor(fin / 60) + 1, fin % 60), hh(h1 + 1, m1), hh(Math.floor((fin - 15) / 60), (fin - 15) % 60)], `${dur < 60 ? 'Suma ' + dur + ' minutos' : dur + ' minutos son ' + pl(Math.floor(dur / 60), 'hora', 'horas') + (dur % 60 ? ' y ' + dur % 60 + ' minutos' : '')}. Desde las ${hh(h1, m1)} llegamos a las <b>${hh(Math.floor(fin / 60), fin % 60)}</b>.`); }
    ]
  });

  /* 11. Longitud, área y volumen (OA 22, 23, 24) */
  isla({
    id: 'medidas', pistas: [["1 metro tiene 100 centímetros: multiplica los metros por 100.", 0], ["Para pasar a centímetros, multiplica los metros por 100 y suma los centímetros. Para pasar a metros y centímetros, cada 100 cm forman 1 m y lo que sobra son los centímetros.", 0], ["Cuenta los cuadritos de una fila y cuántas filas hay, y multiplica esos dos números. No confundas el área (los cuadritos de adentro) con el perímetro (el borde).", 1], ["El área de un rectángulo es largo · ancho. La respuesta va en unidades cuadradas (cm² o m²).", 1], ["Cuenta los cubos de la capa de abajo (largo · ancho). Después cuenta cuántas capas hay hacia arriba y multiplica. Recuerda que hay cubos escondidos atrás.", 2]], eje: 'Medición', titulo: 'Longitud, área y volumen', icono: 'cm', color: '#1bb5a5', oa: 'OA 22, OA 23 y OA 24',
    aprende: [
      { t: 'Metros y centímetros', p: '<b>1 metro = 100 centímetros</b>. Para pasar de metros a centímetros multiplicas por 100. Para pasar de centímetros a metros, cada 100 cm forman 1 m.',
        ej: { t: '¿Cuánto es 250 cm en metros?', pasos: ['Cada 100 cm forman 1 metro.', '250 cm = 200 cm + 50 cm.', '200 cm son 2 m. Quedan 50 cm.', '<b>250 cm = 2 m y 50 cm</b>.'] } },
      { t: 'Área', p: 'El <b>área</b> es cuánto espacio cubre una figura. Se mide en cuadrados: <b>cm²</b> (centímetros cuadrados) o <b>m²</b> (metros cuadrados). En un rectángulo, el área es <b>largo · ancho</b>. No la confundas con el <b>perímetro</b>, que es el largo del borde.', v: rectArea(5, 3),
        ej: { t: 'Área de un rectángulo de 5 cm por 3 cm', pasos: ['Cuenta los cuadrados de una fila: 5.', 'Hay 3 filas.', 'Área = 5 · 3 = <b>15 cm²</b>.'] } },
      { t: 'Volumen', p: 'El <b>volumen</b> es cuánto espacio ocupa un cuerpo. Podemos medirlo contando los <b>cubos</b> que lo forman. En una caja: cubos del largo · cubos del ancho · capas de alto.', v: cubos(3, 2, 2),
        ej: { t: '¿Cuántos cubos forman este cuerpo?', pasos: ['La capa de abajo tiene 3 cubos de largo y 2 de ancho: 3 · 2 = 6 cubos.', 'Hay 2 capas.', '6 · 2 = <b>12 cubos</b>.'] } }
    ],
    gen: [
      () => { const m = R(2, 9); return mc(`¿Cuántos centímetros son <b>${m} metros</b>?`, m * 100 + ' cm', [m * 10 + ' cm', N(m * 1000) + ' cm', m + ' cm', (m * 100 + 10) + ' cm'], `1 m = 100 cm. Entonces ${m} · 100 = <b>${m * 100} cm</b>.`); },
      () => { const m = R(1, 6), c = R(1, 9) * 10 + P([0, 5]), tot = m * 100 + c; if (c >= 100) return null;
        if (Math.random() < .5) return mc(`¿Cuántos centímetros son <b>${m} m y ${c} cm</b>?`, tot + ' cm', [(m * 10 + c) + ' cm', (m + c) + ' cm', (tot + 100) + ' cm', N(m * 1000 + c) + ' cm'], `${m} m = ${m * 100} cm. Más ${c} cm: <b>${tot} cm</b>.`);
        return mc(`¿Cuánto es <b>${tot} cm</b> en metros y centímetros?`, `${m} m y ${c} cm`, [`${m + 1} m y ${c} cm`, `${Math.floor(tot / 10)} m y ${tot % 10} cm`, `${m} m y ${c + 10} cm`, `${m * 10} m y ${c} cm`], `Cada 100 cm forman 1 m: ${tot} cm = ${m * 100} cm + ${c} cm = <b>${m} m y ${c} cm</b>.`); },
      () => { const a = R(3, 8), b = R(2, 5), ar = a * b, pe = 2 * (a + b); if (ar === pe) return null;
        return mc('Cada cuadrito mide 1 cm². ¿Cuál es el <b>área</b> del rectángulo?', ar + ' cm²', [pe + ' cm²', (a + b) + ' cm²', (ar + a) + ' cm²', (ar - b) + ' cm²'], `Hay ${b} filas de ${a} cuadritos: ${a} · ${b} = <b>${ar} cm²</b>. (${pe} sería el perímetro, el borde.)`, rectArea(a, b)); },
      () => { const a = R(3, 12), b = R(2, 9), u = P(['m', 'cm']), ar = a * b, pe = 2 * (a + b); if (ar === pe) return null; const lugar = u === 'm' ? P(['una pieza', 'un patio', 'una huerta']) : P(['un cuaderno', 'una tarjeta', 'una foto']);
        return mc(`${cap(lugar)} rectangular mide <b>${a} ${u}</b> de largo y <b>${b} ${u}</b> de ancho. ¿Cuál es su área?`, `${ar} ${u}²`, [`${pe} ${u}²`, `${a + b} ${u}²`, `${ar} ${u}`, `${ar + 10} ${u}²`], `Área = largo · ancho = ${a} · ${b} = <b>${ar} ${u}²</b>.`); },
      () => { const l = R(2, 4), w = R(1, 3), h = R(1, 3), v = l * w * h; if (v < 3) return null; const vis = l * w + w * h + l * h;
        return mc('¿Cuántos cubos forman este cuerpo? (Recuerda los que no se ven atrás.)', v, [vis, l * w, l + w + h, v + l * w, v - 1], `Capa de abajo: ${l} · ${w} = ${l * w} cubos. Hay ${h} capa${h > 1 ? 's' : ''}: ${l * w} · ${h} = <b>${v} cubos</b>.`, cubos(l, w, h)); }
    ]
  });

  /* 12. Datos y probabilidades (OA 25, 26, 27) */
  const FRUTAS = ['Manzana', 'Plátano', 'Frutilla', 'Uva', 'Pera', 'Durazno'];
  isla({
    id: 'datos', pistas: [["Cada grupo cruzado tiene 5 palitos. Cuenta de 5 en 5 los grupos y después suma los palitos sueltos.", 0], ["Para saber cuántos hay, sigue con el dedo el techo de la barra hasta los números de la izquierda. Para «en total», suma todas las barras; para «cuántos más», resta las dos barras.", 1], ["Mira la clave: dice cuánto vale cada estrella. Cuenta las estrellas de la fila y multiplica por ese valor.", 1], ["Compara cuántas bolitas hay de cada color. Es más probable sacar el color que tiene más bolitas.", 2], ["Piensa: ¿pasa siempre (seguro), puede pasar (posible) o no pasa nunca (imposible)? Recuerda que un dado común tiene los números del 1 al 6.", 2], ["Cada lanzamiento da cara o sello. Las veces que no salió cara, salió sello: resta las caras al total de lanzamientos.", 2]], eje: 'Datos y probabilidades', titulo: 'Gráficos y azar', icono: '▮▮', color: '#e0457b', oa: 'OA 25, OA 26 y OA 27',
    aprende: [
      { t: 'Encuestas y tablas de conteo', p: 'En una encuesta le hacemos la misma pregunta a varias personas y anotamos cada respuesta con un <b>palito</b>. Los palitos se agrupan de 5 en 5: cuatro paraditos y el quinto los cruza. Así se cuentan rápido.', v: palitos(13),
        ej: { t: '¿Cuántos palitos hay?', pasos: ['Hay 2 grupos completos de 5: 5 + 5 = 10.', 'Sobran 3 palitos sueltos.', '10 + 3 = <b>13</b>.'] } },
      { t: 'Gráficos de barra y pictogramas', p: 'En un <b>gráfico de barras</b>, la altura de cada barra muestra cuántos hay: lee el número del eje a la altura del techo de la barra. En un <b>pictograma</b>, cada dibujo vale una cantidad que dice la clave. ¡Mira siempre la escala!', v: picto(['Cuentos', 'Cómics', 'Revistas'], [3, 5, 2], 2, 'libros'),
        ej: { t: '¿Cuántos cómics hay?', pasos: ['La clave dice que cada estrella vale 2 libros.', 'Los cómics tienen 5 estrellas.', '5 · 2 = <b>10 cómics</b>.'] } },
      { t: 'El azar', p: 'En un experimento al azar no sabemos qué va a salir. Un resultado puede ser <b>seguro</b> (pasa siempre), <b>posible</b> (puede pasar) o <b>imposible</b> (nunca pasa). Si hay más de un color en una bolsa, es <b>más probable</b> sacar el color que hay en mayor cantidad.', v: bolsa([[COLS.roja, 5], [COLS.azul, 2]]),
        ej: { t: 'Sacar una bolita sin mirar', pasos: ['Hay 5 rojas y 2 azules.', 'Hay más rojas, así que es <b>más probable sacar roja</b>.', 'No hay verdes: sacar verde es <b>imposible</b>.'] } }
    ],
    gen: [
      () => { const n = R(6, 23); return mc('¿Cuántas respuestas muestra esta tabla de conteo?', n, [n + 1, n - 1, Math.ceil(n / 5) * 4 + (n % 5), n + 5].filter(x => x !== n), `Cuenta de 5 en 5 los grupos cruzados: ${Math.floor(n / 5)} grupos son ${Math.floor(n / 5) * 5}${n % 5 ? `, más ${pl(n % 5, 'suelto', 'sueltos')}` : ''}. Total: <b>${n}</b>.`, palitos(n)); },
      () => { const cats = shuf(FRUTAS).slice(0, 4), set = new Set(); while (set.size < 4) set.add(R(1, 8) * 2); const vals = [...set], tipo = R(0, 3);
        const g = barras(cats, vals, 'Fruta favorita del curso', 2), i = R(0, 3), j = (i + R(1, 3)) % 4, mx = vals.indexOf(Math.max(...vals)), tot = vals.reduce((a, b) => a + b, 0);
        if (tipo === 0) return mc(`¿Cuántos niños eligieron <b>${cats[i]}</b>?`, vals[i], [vals[i] + 1, vals[i] - 1, vals[i] / 2, vals[i] + 2, ...vals.filter((_, k) => k !== i)], `La barra de ${cats[i]} llega hasta el <b>${vals[i]}</b>.`, g);
        if (tipo === 1) return mc('¿Cuál fruta fue la <b>más elegida</b>?', cats[mx], cats.filter((_, k) => k !== mx), `La barra más alta es la de <b>${cats[mx]}</b>, con ${vals[mx]} votos.`, g);
        if (tipo === 2) { const [a, b] = vals[i] > vals[j] ? [i, j] : [j, i]; return mc(`¿Cuántos niños más eligieron <b>${cats[a]}</b> que <b>${cats[b]}</b>?`, vals[a] - vals[b], [vals[a] + vals[b], vals[a], vals[a] - vals[b] + 2, vals[a] - vals[b] + 1], `${cats[a]}: ${vals[a]}. ${cats[b]}: ${vals[b]}. Diferencia: ${vals[a]} − ${vals[b]} = <b>${vals[a] - vals[b]}</b>.`, g); }
        return mc('¿Cuántos niños respondieron la encuesta <b>en total</b>?', tot, [tot + 2, tot - 2, Math.max(...vals), tot + 10], `Suma todas las barras: ${vals.join(' + ')} = <b>${tot}</b>.`, g); },
      () => { const cats = ['Cuentos', 'Cómics', 'Revistas'], val = P([2, 3, 5, 10]), cu = [R(1, 6), R(1, 6), R(1, 6)], i = R(0, 2), res = cu[i] * val;
        return mc(`En el pictograma, ¿cuánt${i === 2 ? 'as' : 'os'} <b>${cats[i].toLowerCase()}</b> hay?`, res, [cu[i], res + val, res - val, cu[i] + val], `Hay ${cu[i]} estrella${cu[i] > 1 ? 's' : ''} y cada una vale ${val}: ${cu[i]} · ${val} = <b>${res}</b>.`, picto(cats, cu, val, 'libros')); },
      () => { const r = R(4, 8), a = R(1, 3), col = P([['roja', 'rojas', 'azul', 'azules', COLS.roja, COLS.azul], ['verde', 'verdes', 'amarilla', 'amarillas', COLS.verde, COLS.amarilla]]);
        return mc(`Una bolsa tiene <b>${r} bolitas ${col[1]}</b> y <b>${a === 1 ? '1 ' + col[2] : a + ' ' + col[3]}</b>. Si sacas una sin mirar, ¿qué es <b>más probable</b>?`, `Sacar una ${col[0]}`, [`Sacar una ${col[2]}`, 'Las dos son igual de probables', 'No se puede sacar ninguna'], `Hay más ${col[1]} (${r}) que ${col[3]} (${a}). Es más probable <b>sacar una ${col[0]}</b>.`, bolsa([[col[4], r], [col[5], a]])); },
      () => { const c = P([
          ['Al lanzar un dado común, ¿cómo es sacar un número menor que 7?', 'Seguro', 'Todas las caras del dado (1 al 6) son menores que 7: es <b>seguro</b>.'],
          ['Al lanzar un dado común, ¿cómo es sacar un 8?', 'Imposible', 'El dado solo tiene números del 1 al 6: sacar 8 es <b>imposible</b>.'],
          ['Al lanzar un dado común, ¿cómo es sacar un 5?', 'Posible', 'El 5 es una de las 6 caras: puede salir, es <b>posible</b>.'],
          ['Una bolsa tiene solo bolitas rojas. ¿Cómo es sacar una bolita roja?', 'Seguro', 'Todas son rojas: es <b>seguro</b>.'],
          ['Una bolsa tiene solo bolitas rojas. ¿Cómo es sacar una azul?', 'Imposible', 'No hay ninguna azul: es <b>imposible</b>.'],
          ['Al lanzar una moneda, ¿cómo es que salga cara?', 'Posible', 'Puede salir cara o sello: es <b>posible</b>.'],
          ['Al lanzar un dado común, ¿cómo es sacar un número par?', 'Posible', 'Puede salir 2, 4 o 6, pero también un impar: es <b>posible</b>.']]);
        return mc(c[0], c[1], ['Seguro', 'Posible', 'Imposible'].filter(x => x !== c[1]), c[2]); },
      () => { const lanz = 20, car = R(6, 14), sel = lanz - car;
        return mc(`Lanzaron una moneda <b>${lanz} veces</b> y salió cara <b>${car} veces</b>. ¿Cuántas veces salió sello?`, sel, [car, lanz, sel + 1, sel - 1], `Todas las veces que no salió cara, salió sello: ${lanz} − ${car} = <b>${sel}</b>.`); }
    ]
  });

  /* ---------- generar preguntas ---------- */
  function pregunta(isla, gi) {
    for (let t = 0; t < 60; t++) {
      const k = gi === undefined ? Math.floor(Math.random() * isla.gen.length) : gi;
      const q = isla.gen[k]();
      if (q && q.a >= 0 && q.o.length >= 3) { q.isla = isla.id; q.h = isla.pistas[k][0]; q.l = isla.pistas[k][1]; return q; }
    }
    throw new Error('No se pudo generar en ' + isla.id);
  }
  function prueba(islaId, n) {
    const I = T_.find(x => x.id === islaId), orden = shuf(I.gen.map((_, i) => i)), out = [], vistos = new Set();
    let k = 0, guard = 0;
    while (out.length < n && guard++ < 200) { const q = pregunta(I, orden[k++ % orden.length]); if (vistos.has(q.q + q.v)) continue; vistos.add(q.q + q.v); out.push(q); }
    return out;
  }
  function pruebaFinal(porIsla) {
    let out = [];
    for (const I of T_) { const gs = shuf(I.gen.map((_, i) => i)).slice(0, porIsla); for (const g of gs) out.push(pregunta(I, g)); }
    return out;
  }

  /* ---------- nota chilena 1,0 a 7,0 con 65% de exigencia ---------- */
  const EXIGENCIA = 0.65;
  function nota(buenas, total) {
    if (!total) return 1;
    const p = buenas / total;
    const n = p < EXIGENCIA ? 1 + 3 * p / EXIGENCIA : 4 + 3 * (p - EXIGENCIA) / (1 - EXIGENCIA);
    return Math.round(n * 10 + 1e-9) / 10;
  }
  const notaTxt = n => n.toFixed(1).replace('.', ',');

  const API = { islas: T_, pregunta, prueba, pruebaFinal, nota, notaTxt, EXIGENCIA, palabras, N, D };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Banco = API;
})(typeof window !== 'undefined' ? window : this);
