/* Aventura matemática 4° básico: interfaz, sonidos y animaciones */
{
  const B = window.Banco;
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POR_ISLA = 8, FINAL_POR_ISLA = 2;

  /* ---------- estado ---------- */
  let prog = {}, mute = false, quiz = null, vista = 'inicio', islaAct = null;
  function guardar() { try { localStorage.setItem('mate4-prog', JSON.stringify({ prog, mute, vozAuto })); } catch (e) { } }
  function cargar(d) {
    let s = d && d.prog ? d : null;
    if (!s) try { s = JSON.parse(localStorage.getItem('mate4-prog') || 'null'); } catch (e) { s = null; }
    if (s) { prog = s.prog || {}; mute = !!s.mute; if (s.vozAuto === false) vozAuto = false; }
  }

  /* ---------- sonidos (Web Audio, generados en el navegador) ---------- */
  let ac = null;
  function A() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume().catch(() => { }); return ac; }
  function tono(f, t0, dur, tipo, vol) {
    if (mute) return; const a = A(); if (!a) return;
    const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .18, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  const S = {
    click: () => tono(700, 0, .07, 'triangle', .1),
    paso: () => { tono(880, 0, .08, 'sine', .14); tono(1175, .06, .1, 'sine', .1); },
    bien: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, i * .07, .22, 'triangle', .16)),
    mal: () => { tono(311, 0, .18, 'square', .06); tono(233, .15, .3, 'square', .06); },
    fin: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tono(f, i * .11, i === 6 ? .6 : .18, 'triangle', .16)),
    estrella: () => [1319, 1568, 2093].forEach((f, i) => tono(f, i * .06, .25, 'sine', .08))
  };

  /* ---------- voz (Web Speech API del propio equipo, gratis) ---------- */
  const VOZ_OK = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let vozAuto = true, vozSel = null, vozBtn = null;
  function elegirVoz() {
    if (!VOZ_OK) return null;
    const vs = speechSynthesis.getVoices() || [], norm = l => String(l || '').replace('_', '-').toLowerCase();
    for (const p of ['es-cl', 'es-419', 'es-us', 'es-mx', 'es-ar', 'es-co', 'es-es']) { const v = vs.find(x => norm(x.lang) === p); if (v) return v; }
    return vs.find(x => norm(x.lang).startsWith('es')) || null;
  }
  if (VOZ_OK) { vozSel = elegirVoz(); try { speechSynthesis.addEventListener('voiceschanged', () => { vozSel = elegirVoz(); }); } catch (e) { } }
  const DEN = { 2: 'medio', 3: 'tercio', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo', 11: 'onceavo', 12: 'doceavo', 100: 'centésimo' };
  const fracVoz = (a, b) => { a = +a; b = +b; const d = DEN[b] || ('sobre ' + b); return DEN[b] ? `${a === 1 ? 'un' : a} ${d}${a === 1 ? '' : 's'}` : `${a} ${d}`; };
  function aVoz(html) {
    let t = String(html)
      .replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<div class="colop">[\s\S]*?<\/div>/g, ' ')
      .replace(/(\d+)(?:&#8239;|\u202f)<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g, (m, w, a, b) => `${w} ${+w === 1 ? 'entero' : 'enteros'} y ${fracVoz(a, b)}`)
      .replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g, (m, a, b) => fracVoz(a, b))
      .replace(/<\/(p|li|h1|h2|h3|div)>/g, '. ').replace(/<[^>]+>/g, ' ')
      .replace(/&gt;/g, ' mayor que ').replace(/&lt;/g, ' menor que ').replace(/&amp;/g, ' y ').replace(/&#8239;|&nbsp;|\u202f/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
    t = t.replace(/\b(\d+) (\d+)\/(\d+)\b/g, (m, w, a, b) => `${w} ${+w === 1 ? 'entero' : 'enteros'} y ${fracVoz(a, b)}`)
      .replace(/\b(\d+)\/(\d+)\b/g, (m, a, b) => fracVoz(a, b))
      .replace(/(\d)\.(\d{3})\b/g, '$1$2')
      .replace(/\$\s?(\d+)/g, '$1 pesos')
      .replace(/(\d+) : (\d+)/g, '$1 dividido por $2')
      .replace(/ · |·/g, ' por ').replace(/ ?× ?/g, ' por ').replace(/ − | - /g, ' menos ').replace(/−/g, ' menos ').replace(/ \+ /g, ' más ').replace(/\+/g, ' más ')
      .replace(/ = /g, ' es igual a ').replace(/≈/g, ' aproximadamente ').replace(/→/g, ', ')
      .replace(/(\d+)\s?cm²/g, (m, n) => n + (n === '1' ? ' centímetro cuadrado' : ' centímetros cuadrados')).replace(/(\d+)\s?m²/g, (m, n) => n + (n === '1' ? ' metro cuadrado' : ' metros cuadrados')).replace(/\bcm²/g, 'centímetros cuadrados').replace(/\bm²/g, 'metros cuadrados')
      .replace(/(\d+) cm(?=[\s.,;:)]|$)/g, (m, n) => n + (n === '1' ? ' centímetro' : ' centímetros')).replace(/(\d+) m(?=[\s.,;:)]|$)/g, (m, n) => n + (n === '1' ? ' metro' : ' metros')).replace(/(\d+)°/g, '$1 grados').replace(/(\d+)%/g, '$1 por ciento')
      .replace(/\bUM\b/g, 'unidades de mil').replace(/\ba\. m\./g, 'a eme').replace(/\bp\. m\./g, 'pe eme')
      .replace(/[«»"“”]/g, '').replace(/\?/g, '?').replace(/✕|★|←/g, ' ')
      .replace(/([?!:;])\s*\./g, '$1').replace(/\s*\.\s*(\.\s*)+/g, '. ').replace(/\s+([.,;:?!])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    return t;
  }
  function callar() { if (VOZ_OK) { try { speechSynthesis.cancel(); } catch (e) { } } if (vozBtn) { vozBtn.classList.remove('hablando'); vozBtn.querySelector('.vt').textContent = 'Escuchar'; vozBtn = null; } }
  let vozDesbloq = false, vozFunciona = false, avisoVisto = false;
  function desbloquearVoz() { // Android exige que la primera lectura nazca de un toque
    if (!VOZ_OK || vozDesbloq) return; vozDesbloq = true;
    try { if (!vozSel) vozSel = elegirVoz(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = vozSel ? vozSel.lang : 'es-CL'; if (vozSel) u.voice = vozSel; speechSynthesis.speak(u); } catch (e) { }
  }
  addEventListener('pointerdown', desbloquearVoz, { capture: true }); addEventListener('click', desbloquearVoz, { capture: true });
  function avisoVoz() {
    if (avisoVisto || document.querySelector('.avisovoz')) return; avisoVisto = true;
    const d = document.createElement('div'); d.className = 'avisovoz'; d.setAttribute('role', 'alert');
    d.innerHTML = `<p><b>No se escucha la voz aquí.</b> Algunas apps no dejan que las páginas lean en voz alta. Abre el juego en <b>Chrome</b> u otro navegador, sube el volumen y revisa que el teléfono no esté en silencio.</p><button class="big amarillo">Entendido</button>`;
    d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
  }
  function hablar(texto, btn) {
    if (!texto) return;
    if (!VOZ_OK) { if (btn) avisoVoz(); return; }
    callar();
    if (!vozSel) vozSel = elegirVoz();
    try { speechSynthesis.resume(); } catch (e) { }
    const partes = texto.match(/[^.!?]+[.!?]*/g) || [texto];
    if (btn) { vozBtn = btn; btn.classList.add('hablando'); btn.querySelector('.vt').textContent = 'Detener'; }
    partes.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim());
      if (vozSel) u.voice = vozSel; u.lang = vozSel ? vozSel.lang : 'es-CL'; u.rate = 0.95; u.pitch = 1.05; u.volume = 1;
      if (i === 0) u.onstart = () => { vozFunciona = true; const a = document.querySelector('.avisovoz'); if (a) a.remove(); };
      if (i === partes.length - 1) u.onend = u.onerror = () => { if (vozBtn === btn && btn) { btn.classList.remove('hablando'); btn.querySelector('.vt').textContent = 'Escuchar'; vozBtn = null; } };
      speechSynthesis.speak(u);
    });
    if (btn && !vozFunciona) setTimeout(() => { if (!vozFunciona && !speechSynthesis.speaking) { if (vozBtn === btn) callar(); avisoVoz(); } }, 3500);
  }
  const ICO_VOZ = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const bVoz = (de, extra) => true ? `<button class="voz ${extra || ''}" data-de="${de}" aria-label="Escuchar en voz alta">${ICO_VOZ}<span class="vt">Escuchar</span></button>` : '';
  function textoDe(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll('button, .voz, .pizarra, svg, table, .fila, .opts, .ayuda, details').forEach(x => x.remove());
    return aVoz(c.innerHTML);
  }
  function enlazarVoz(raiz) {
    (raiz || document).querySelectorAll('.voz').forEach(b => b.onclick = ev => {
      ev.stopPropagation(); A(); desbloquearVoz();
      if (vozBtn === b) { callar(); return; }
      const de = b.dataset.de;
      let txt = '';
      if (de === 'pregunta') txt = textoPregunta();
      else if (de === 'inicio') txt = textoInicio();
      else { const el = de === 'card' ? b.closest('.card, .apanel, .fb, header') : document.querySelector(de); if (el) txt = textoDe(el); }
      hablar(txt, b);
    });
  }
  function textoPregunta() {
    if (!quiz) return '';
    const q = quiz.preguntas[quiz.i];
    const t = aVoz(q.q).replace(/\.\s*\)/g, ')');
    return t + (/[?.!]$/.test(t) ? ' ' : '. ') + 'Las opciones son: ' + q.o.map((o, k) => `${'ABCD'[k]}: ${aVoz(opcion(o))}.`).join(' ');
  }
  function textoInicio() {
    const ejes = [...new Set(B.islas.map(i => i.eje))];
    return 'Aventura matemática. Matemática de cuarto básico, isla por isla. Aprende con ejemplos, practica y gana estrellas. ¡Hola! Soy Lula. Elige una isla para empezar. ' +
      ejes.map(e => `En ${e}: ${B.islas.filter(i => i.eje === e).map(i => i.titulo).join(', ')}.`).join(' ') + ' También puedes hacer la prueba final, con preguntas de todas las islas.';
  }
  const botonVozAuto = () => VOZ_OK ? `<button class="snd" id="vauto" aria-label="Lectura automática">${vozAuto ? 'Voz: sí' : 'Voz: no'}</button>` : '';

  /* ---------- animaciones ---------- */
  const COL = ['#ffc928', '#ff6b57', '#1bb5a5', '#8a5cf6', '#5fb0f0', '#ffffff'];
  function confeti(n, origen) {
    if (reducido) return;
    const r = origen ? origen.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'conf';
      d.style.background = COL[i % COL.length]; d.style.left = x0 + 'px'; d.style.top = y0 + 'px';
      if (i % 3 === 0) d.style.borderRadius = '50%';
      document.body.appendChild(d);
      const ang = Math.random() * Math.PI * 2, v = 80 + Math.random() * 220, dx = Math.cos(ang) * v, dy = Math.sin(ang) * v - 120;
      const an = d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy + 260}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' });
      an.onfinish = () => d.remove();
    }
  }
  function sacudir(el) { if (!reducido && el.animate) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 380 }); }

  /* ---------- mascota (Lula, personaje original) ---------- */
  function lula(mood) {
    const boca = mood === 'triste' ? 'M38 66 Q50 58 62 66' : mood === 'wow' ? 'M44 62 Q50 74 56 62 Z' : 'M36 60 Q50 76 64 60';
    return `<svg class="lula ${mood || ''}" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 4 L58 22 L50 18 L42 22Z" fill="#1bb5a5"/>
      <circle cx="50" cy="56" r="38" fill="#ffc928" stroke="#e08a00" stroke-width="3"/>
      <ellipse cx="22" cy="62" rx="7" ry="5" fill="#ff8fa3" opacity=".8"/><ellipse cx="78" cy="62" rx="7" ry="5" fill="#ff8fa3" opacity=".8"/>
      <circle cx="37" cy="47" r="9" fill="#fff"/><circle cx="63" cy="47" r="9" fill="#fff"/>
      <circle class="ojo" cx="39" cy="48" r="4.5" fill="#1c2340"/><circle class="ojo" cx="65" cy="48" r="4.5" fill="#1c2340"/>
      <path d="${boca}" fill="${mood === 'wow' ? '#c2410c' : 'none'}" stroke="#1c2340" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M13 70 Q2 60 8 50" stroke="#e08a00" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M87 70 Q98 60 92 50" stroke="#e08a00" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- helpers de presentación ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const F = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
  function opcion(s) {
    let m = s.match(/^(\d+) (\d+)\/(\d+)$/); if (m) return `${m[1]}&#8239;${F(m[2], m[3])}`;
    m = s.match(/^(\d+)\/(\d+)$/); if (m) return F(m[1], m[2]);
    return esc(s);
  }
  const estrellas = n => [1, 2, 3].map(i => `<span class="st ${i <= n ? 'on' : ''}">★</span>`).join('');
  const nEstrellas = nota => nota >= 6.5 ? 3 : nota >= 5.5 ? 2 : nota >= 4 ? 1 : 0;
  const nt = B.notaTxt;
  const botonSonido = () => botonVozAuto() + `<button class="snd" id="snd" aria-label="${mute ? 'Activar sonido' : 'Silenciar'}">${mute ? 'Sonido: no' : 'Sonido: sí'}</button>`;

  function pintar(html, foco) {
    callar(); app.innerHTML = html; window.scrollTo(0, 0);
    const s = $('#snd'); if (s) s.onclick = () => { mute = !mute; guardar(); s.textContent = mute ? 'Sonido: no' : 'Sonido: sí'; S.click(); };
    const va = $('#vauto'); if (va) va.onclick = () => { vozAuto = !vozAuto; guardar(); va.textContent = vozAuto ? 'Voz: sí' : 'Voz: no'; S.click(); if (vozAuto) hablar('La lectura en voz alta está activada.'); else callar(); };
    enlazarVoz(app);
    if (foco) { const f = $(foco); if (f) f.focus({ preventScroll: true }); }
  }

  /* ---------- pantalla de inicio ---------- */
  function inicio() {
    vista = 'inicio'; quiz = null; islaAct = null;
    const ejes = [...new Set(B.islas.map(i => i.eje))];
    const total = B.islas.reduce((a, i) => a + (prog[i.id] ? prog[i.id].st : 0), 0);
    const fb = prog.final;
    pintar(`
      <header class="hero">
        <div class="top">${botonSonido()}<button class="lnk" id="papas">Para papás</button></div>
        <div class="heroin">
          <div class="htxt">
            <h1>Aventura matemática</h1>
            <p class="sub">Matemática de 4° básico, isla por isla. Aprende con ejemplos, practica y gana estrellas.</p>
            ${bVoz('inicio', 'claro')}
            <div class="cta"><button class="big amarillo" id="final">Prueba final · ${B.islas.length * FINAL_POR_ISLA} preguntas</button>
            ${fb ? `<span class="chip">Mejor nota: <b>${nt(fb.best)}</b></span>` : ''}</div>
            <p class="cont"><b>${total}</b> de ${B.islas.length * 3} estrellas</p>
          </div>
          <div class="hmasc">${lula('feliz')}<div class="globo">¡Hola! Soy Lula. Elige una isla para empezar.</div></div>
        </div>
      </header>
      <main class="mapa">
        ${ejes.map(e => `<section><h2>${e}</h2><div class="islas">${B.islas.filter(i => i.eje === e).map(i => {
          const p = prog[i.id];
          return `<button class="isla" data-id="${i.id}" style="--c:${i.color}"><span class="ico">${i.icono}</span><span class="it"><b>${i.titulo}</b><small>${i.oa}</small></span><span class="ip">${estrellas(p ? p.st : 0)}${p ? `<small>Nota ${nt(p.best)}</small>` : ''}</span></button>`;
        }).join('')}</div></section>`).join('')}
      </main>`);
    app.querySelectorAll('.isla').forEach(b => b.onclick = () => { S.click(); abrirIsla(b.dataset.id); });
    $('#final').onclick = () => { S.click(); empezar(null); };
    $('#papas').onclick = () => { S.click(); papas(); };
  }

  /* ---------- isla: aprende ---------- */
  function abrirIsla(id, tab) {
    vista = 'isla'; islaAct = id; quiz = null;
    const I = B.islas.find(x => x.id === id);
    pintar(`
      <header class="ibar" style="--c:${I.color}">
        <div class="top"><button class="lnk" id="volver">← Mapa</button>${botonSonido()}</div>
        <div class="ihead"><span class="ico grande">${I.icono}</span><div><p class="eje">${I.eje} · ${I.oa}</p><h1>${I.titulo}</h1>${bVoz('#todo-isla', 'claro')}</div></div>
      </header>
      <main class="lecc" id="todo-isla">
        ${I.aprende.map((L, k) => `
          <article class="card pop" style="animation-delay:${k * 80}ms">
            <div class="ch"><h2>${L.t}</h2>${bVoz('card')}</div><p>${L.p}</p>${L.v ? `<div class="pizarra">${L.v}</div>` : ''}
            ${L.ej ? `<div class="ej" data-k="${k}"><h3>Ejemplo: ${L.ej.t}</h3><ol>${L.ej.pasos.map(p => `<li>${p}</li>`).join('')}</ol>
              <button class="paso" data-k="${k}">Ver paso 1 de ${L.ej.pasos.length}</button></div>` : ''}
          </article>`).join('')}
        <div class="fin"><div class="hmasc chica">${lula('wow')}<div class="globo">¿Lista? ¡Responde ${POR_ISLA} preguntas y saca tu nota!</div></div>
        <button class="big coral" id="practicar">¡A practicar!</button></div>
      </main>`);
    $('#volver').onclick = () => { S.click(); inicio(); };
    $('#practicar').onclick = () => { S.click(); empezar(id); };
    app.querySelectorAll('.paso').forEach(b => b.onclick = () => {
      const lis = [...b.previousElementSibling.children], n = lis.length;
      let vis = lis.filter(l => l.classList.contains('ver')).length;
      if (vis >= n) { lis.forEach(l => l.classList.remove('ver')); b.classList.remove('ok'); b.textContent = `Ver paso 1 de ${n}`; S.click(); return; }
      lis[vis].classList.add('ver'); if (vozAuto) hablar(aVoz(lis[vis].innerHTML)); vis++;
      if (vis === n) { S.estrella(); b.classList.add('ok'); b.textContent = '¡Listo! Ver de nuevo'; }
      else { S.paso(); b.textContent = `Ver paso ${vis + 1} de ${n}`; }
    });
  }

  /* ---------- práctica y prueba ---------- */
  function empezar(id) {
    const preguntas = id ? B.prueba(id, POR_ISLA) : B.pruebaFinal(FINAL_POR_ISLA);
    quiz = { id, preguntas, i: 0, buenas: 0, resp: [], racha: 0 };
    pregunta();
  }
  function pregunta() {
    vista = 'quiz';
    const Q = quiz, q = Q.preguntas[Q.i], n = Q.preguntas.length;
    const I = Q.id ? B.islas.find(x => x.id === Q.id) : B.islas.find(x => x.id === q.isla);
    const pct = Math.round(Q.i / n * 100);
    pintar(`
      <header class="qbar" style="--c:${Q.id ? I.color : '#2346d8'}">
        <div class="top"><button class="lnk" id="salir">✕ Salir</button><span class="qn">${Q.id ? I.titulo : 'Prueba final · ' + I.titulo}</span>${botonSonido()}</div>
        <div class="prog"><div style="width:${pct}%"></div></div>
        <p class="qc">Pregunta ${Q.i + 1} de ${n} · <b>${Q.buenas}</b> correctas${Q.racha >= 3 ? ` · racha de ${Q.racha}` : ''}</p>
      </header>
      <main class="qmain">
        <section class="card qcard pop" id="qcard">
          <div class="qrow"><div class="qmasc">${lula('feliz')}</div><h2 class="qtxt">${q.q}</h2></div>
          ${bVoz('pregunta')}
          ${q.v ? `<div class="pizarra">${q.v}</div>` : ''}
          <div class="opts ${q.o.length === 3 ? 'tres' : ''}">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><span class="let">${'ABCD'[k]}</span><span>${opcion(o)}</span></button>`).join('')}</div>
          <div class="ayuda" id="ayuda"><span class="atit">¿Tienes dudas?</span>
            <button class="ab" id="bPista">Pista</button><button class="ab" id="bTema">Repasar el tema</button><button class="ab" id="bSol">Ver cómo se resuelve</button></div>
          <div class="apanel" id="apanel" hidden></div>
          <div class="fb" id="fb" hidden></div>
        </section>
      </main>`, '.opt');
    $('#salir').onclick = () => { S.click(); salirConfirmar(); };
    if (vozAuto) setTimeout(() => { if (quiz && quiz.preguntas[quiz.i] === q) hablar(textoPregunta(), app.querySelector('.voz[data-de="pregunta"]')); }, 350);
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => responder(+b.dataset.k, b));
    const panel = $('#apanel'), mostrar = (cls, html) => { panel.hidden = false; panel.className = 'apanel ' + cls; panel.innerHTML = html + bVoz('card', 'abajo'); enlazarVoz(panel); panel.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' }); if (vozAuto) hablar(textoDe(panel), panel.querySelector('.voz')); else callar(); };
    $('#bPista').onclick = () => { S.estrella(); q.pista = true; mostrar('pista', `<div class="amasc">${lula('feliz')}</div><div><p class="apt">Pista de Lula</p><p>${q.h}</p></div>`); };
    $('#bTema').onclick = () => { S.click(); repaso(q); };
    $('#bSol').onclick = () => {
      S.click();
      if (Q.resp[Q.i] !== undefined || q.sol) return mostrar('sol', `<p class="apt">Así se resuelve</p><p>${q.e}</p>`);
      mostrar('aviso', `<p class="apt">¿Seguro?</p><p>Si ves la solución, esta pregunta <b>no suma para la nota</b>. Primero puedes probar con la <b>pista</b> o <b>repasar el tema</b>.</p><div class="fila izq"><button class="big coral" id="siSol">Ver la solución</button><button class="big" id="noSol">Mejor lo intento</button></div>`);
      $('#siSol').onclick = () => { S.paso(); q.sol = true; mostrar('sol', `<p class="apt">Así se resuelve</p><p>${q.e}</p><p class="anota">Ahora elige la respuesta correcta para seguir.</p>`); };
      $('#noSol').onclick = () => { S.click(); panel.hidden = true; };
    };
  }
  function repaso(q) {
    const I = B.islas.find(x => x.id === q.isla), L = I.aprende[q.l];
    const d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = `<div class="card rep" role="dialog" aria-label="Repaso del tema"><p class="eje">${I.titulo}</p><div class="ch"><h2>${L.t}</h2>${bVoz('card')}</div><p>${L.p}</p>${L.v ? `<div class="pizarra">${L.v}</div>` : ''}
      ${L.ej ? `<div class="ej todo"><h3>Ejemplo: ${L.ej.t}</h3><ol>${L.ej.pasos.map(p => `<li>${p}</li>`).join('')}</ol></div>` : ''}
      <button class="big coral" id="volverQ">Volver a la pregunta</button></div>`;
    document.body.appendChild(d); enlazarVoz(d);
    if (vozAuto) hablar(textoDe(d.querySelector('.card')), d.querySelector('.voz'));
    const cerrar = () => { S.click(); callar(); d.remove(); };
    d.querySelector('#volverQ').onclick = cerrar; d.onclick = e => { if (e.target === d) cerrar(); };
    d.querySelector('#volverQ').focus({ preventScroll: true });
  }
  function responder(k, btn) {
    const Q = quiz, q = Q.preguntas[Q.i];
    if (Q.resp[Q.i] !== undefined) return;
    const ok = k === q.a, cuenta = ok && !q.sol; Q.resp[Q.i] = k;
    if (cuenta) { Q.buenas++; Q.racha++; } else Q.racha = 0;
    $('#ayuda').hidden = true; $('#apanel').hidden = true;
    app.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('bien'); else if (j === k) b.classList.add('mal'); });
    const m = app.querySelector('.qmasc'); m.innerHTML = lula(ok ? 'wow' : 'triste'); m.classList.add(ok ? 'salta' : 'baja');
    const frases = ok ? ['¡Correcto!', '¡Muy bien!', '¡Excelente!', '¡Bacán!', '¡Así se hace!'] : ['Casi. Mira cómo se hace:', 'No te preocupes, revisemos:', 'Ups. Así se calcula:'];
    const fb = $('#fb'); fb.hidden = false; fb.className = 'fb ' + (ok ? 'si' : 'no');
    const ult = Q.i === Q.preguntas.length - 1;
    fb.innerHTML = `<p class="fbt">${frases[Math.floor(Math.random() * frases.length)]}${cuenta && Q.racha >= 3 ? ` Racha de ${Q.racha}.` : ''}</p>${ok && q.sol ? '<p>Como miraste la solución, esta no suma para la nota. ¡En la próxima intenta primero con la pista!</p>' : ''}<p>${q.e}</p>${bVoz('card', 'abajo')}<button class="big ${ok ? 'verde' : 'coral'}" id="sig">${ult ? 'Ver mi nota' : 'Siguiente'}</button>`;
    if (ok) { S.bien(); if (!q.sol) confeti(Q.racha >= 3 ? 40 : 22, btn); } else { S.mal(); sacudir($('#qcard')); }
    enlazarVoz(fb); if (vozAuto) setTimeout(() => { if (fb.isConnected) hablar(textoDe(fb), fb.querySelector('.voz')); }, ok ? 700 : 600);
    $('#sig').onclick = () => { S.click(); Q.i++; if (Q.i < Q.preguntas.length) pregunta(); else resultado(); };
    $('#sig').focus({ preventScroll: true });
    fb.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' });
  }
  function salirConfirmar() {
    const d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = `<div class="card"><h2>¿Salir de la prueba?</h2><p>Se perderán las respuestas de esta ronda.</p><div class="fila"><button class="big" id="seguir">Seguir jugando</button><button class="big coral" id="si">Salir</button></div></div>`;
    document.body.appendChild(d);
    d.querySelector('#seguir').onclick = () => { S.click(); d.remove(); };
    d.querySelector('#si').onclick = () => { S.click(); callar(); d.remove(); const id = quiz.id; quiz = null; id ? abrirIsla(id) : inicio(); };
  }

  /* ---------- resultado y nota ---------- */
  function resultado() {
    vista = 'resultado';
    const Q = quiz, n = Q.preguntas.length, b = Q.buenas, nota = B.nota(b, n), st = nEstrellas(nota), pct = Math.round(b / n * 100);
    const key = Q.id || 'final', prev = prog[key];
    prog[key] = { best: Math.max(prev ? prev.best : 1, nota), st: Math.max(prev ? prev.st : 0, st) };
    guardar();
    const msg = nota >= 6.5 ? '¡Increíble! Dominas este tema.' : nota >= 5.5 ? '¡Muy bien! Vas excelente.' : nota >= 4 ? '¡Aprobaste! Con un poco más de práctica llegas al 7.' : 'Repasa los ejemplos de la isla y vuelve a intentarlo. ¡Tú puedes!';
    const minimo = Math.ceil(n * B.EXIGENCIA - 1e-9);
    const escala = []; for (let k = n; k >= 0; k--) escala.push([k, B.nota(k, n)]);
    const malas = Q.preguntas.map((q, i) => [q, Q.resp[i]]).filter(([q, r]) => r !== q.a || q.sol);
    const conSol = Q.preguntas.filter(q => q.sol).length;
    pintar(`
      <header class="rbar ${nota >= 4 ? 'aprob' : 'reprob'}">
        <div class="top"><button class="lnk" id="mapa">← Mapa</button>${botonSonido()}</div>
        <div class="rin">
          <div class="rmasc">${lula(nota >= 4 ? 'wow' : 'triste')}</div>
          <div><p class="eje">${Q.id ? B.islas.find(x => x.id === Q.id).titulo : 'Prueba final'}</p>
          <p class="nota"><span id="nnum">1,0</span></p>
          <p class="rst">${estrellas(st)}</p>
          <p class="rmsg">${msg}</p>${bVoz('#resumen-voz', 'claro')}</div>
        </div>
      </header>
      <main class="lecc">
        <article class="card" id="resumen-voz"><span hidden>Tu nota es ${nt(nota)}. ${msg}</span><h2>Respondiste ${b} de ${n} correctas (${pct}%)</h2>${conSol ? `<p>${conSol === 1 ? 'En 1 pregunta miraste la solución, así que no sumó' : `En ${conSol} preguntas miraste la solución, así que no sumaron`} para la nota.</p>` : ''}
          <p>Con <b>65% de exigencia</b>, necesitas <b>${minimo} correctas</b> (el 65% de ${n}) para sacar un <b>4,0</b>. ${pct >= 65 ? `Pasaste el 65%, así que tu nota va de 4,0 a 7,0: 4 + 3 · (${pct}% − 65%) : 35% = <b>${nt(nota)}</b>.` : `No llegaste al 65%, así que tu nota va de 1,0 a 4,0: 1 + 3 · ${pct}% : 65% = <b>${nt(nota)}</b>.`}</p>
          <details><summary>Ver la escala de notas de esta prueba</summary><div class="escala">${escala.map(([k, v]) => `<span class="${k === b ? 'yo' : ''} ${v >= 4 ? 'ap' : ''}"><b>${k}</b> correctas → ${nt(v)}</span>`).join('')}</div></details>
        </article>
        ${malas.length ? `<article class="card"><h2>Revisa estas preguntas</h2>${malas.map(([q, r]) => `<div class="rev"><p class="rq">${q.q}</p>${q.v ? `<div class="pizarra mini">${q.v}</div>` : ''}<p>${r === q.a ? 'Respondiste bien, con la solución a la vista' : `Tu respuesta: <span class="tag no">${opcion(q.o[r])}</span>`} · Correcta: <span class="tag si">${opcion(q.o[q.a])}</span></p><p class="re">${q.e}</p><p class="re"><b>Para la próxima:</b> ${q.h}</p></div>`).join('')}</article>` : ''}
        <div class="fila"><button class="big coral" id="otra">Jugar otra vez</button>${Q.id ? '<button class="big" id="repasar">Repasar la isla</button>' : ''}<button class="big amarillo" id="mapa2">Volver al mapa</button></div>
      </main>`, '#otra');
    const id = Q.id;
    $('#mapa').onclick = $('#mapa2').onclick = () => { S.click(); inicio(); };
    $('#otra').onclick = () => { S.click(); empezar(id); };
    if ($('#repasar')) $('#repasar').onclick = () => { S.click(); abrirIsla(id); };
    // nota que sube de 1,0 a la final
    const el = $('#nnum'), dur = reducido ? 0 : 1400, t0 = performance.now();
    const tick = t => { const p = dur ? Math.min(1, (t - t0) / dur) : 1, v = 1 + (nota - 1) * (1 - Math.pow(1 - p, 3)); el.textContent = nt(Math.round(v * 10) / 10); if (p < 1) requestAnimationFrame(tick); else { el.textContent = nt(nota); if (nota >= 4) { S.fin(); confeti(90); } else S.mal(); if (vozAuto) setTimeout(() => hablar(`Tu nota es ${nt(nota)}. ${msg}`), 900); } };
    requestAnimationFrame(tick);
    quiz = null;
  }

  /* ---------- para papás ---------- */
  function papas() {
    vista = 'papas';
    pintar(`
      <header class="ibar" style="--c:#2346d8"><div class="top"><button class="lnk" id="volver">← Mapa</button>${botonSonido()}</div>
        <div class="ihead"><div><p class="eje">Información para la familia</p><h1>Cómo funciona el juego</h1></div></div></header>
      <main class="lecc">
        <article class="card"><div class="ch"><h2>La nota: escala de 1,0 a 7,0 con 65% de exigencia</h2>${bVoz('card')}</div>
          <p>Cada práctica de isla tiene ${POR_ISLA} preguntas y la prueba final tiene ${B.islas.length * FINAL_POR_ISLA} (${FINAL_POR_ISLA} de cada isla). Las preguntas cambian en cada intento.</p>
          <ul><li>Con el <b>65%</b> de respuestas correctas la nota es <b>4,0</b>.</li>
          <li>Bajo el 65%: nota = 1 + 3 · (porcentaje ÷ 65%). Así, 0% es un 1,0.</li>
          <li>Desde el 65%: nota = 4 + 3 · (porcentaje − 65%) ÷ 35%. Así, 100% es un 7,0.</li>
          <li>La nota se redondea a un decimal.</li></ul>
          <div class="escala">${[[0, 20], [5, 20], [10, 20], [13, 20], [15, 20], [17, 20], [19, 20], [20, 20]].map(([k, n]) => `<span class="${B.nota(k, n) >= 4 ? 'ap' : ''}"><b>${k * 5}%</b> → ${nt(B.nota(k, n))}</span>`).join('')}</div>
          <p>En cada pregunta hay tres ayudas: una <b>pista</b> sobre cómo resolver ese ejercicio, <b>repasar el tema</b> (abre la explicación con su ejemplo resuelto) y <b>ver cómo se resuelve</b>. La pista y el repaso no afectan la nota; si se mira la solución completa, esa pregunta no suma.</p>
          <p>La voz usa la voz en español que ya viene en el teléfono o computador, sin costo. Con el botón «Voz» se activa o se apaga la lectura automática de preguntas, pistas y respuestas; los botones «Escuchar» leen cualquier explicación.</p>
          <p>Las estrellas de cada isla: 1 con nota 4,0 o más, 2 con 5,5 o más y 3 con 6,5 o más. El progreso se guarda en este navegador.</p></article>
        <article class="card"><div class="ch"><h2>Contenidos del programa de Matemática de 4° básico (Mineduc)</h2>${bVoz('card')}</div>
          <p>Cada isla corresponde a los Objetivos de Aprendizaje (OA) de las Bases Curriculares:</p>
          <div class="tabla">${B.islas.map(i => `<p><b>${i.titulo}</b> <span>${i.eje} · ${i.oa}</span></p>`).join('')}</div>
          <p class="nota-p">El OA 7 (resolver problemas con dinero) aparece dentro de las islas de suma y resta y de multiplicación.</p></article>
      </main>`);
    $('#volver').onclick = () => { S.click(); inicio(); };
  }

  /* ---------- arranque ---------- */
  function start(d) {
    cargar(d);
    window.claude?.hot?.snapshot?.(() => ({ prog, mute, vozAuto }));
    inicio();
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
