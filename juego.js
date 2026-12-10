// Grand Theft Raúl — demo vista cenital, vertical, para móvil.
'use strict';

// ---------- Mapa ----------
const T = 64, COLS = 34, ROWS = 42;
const ACERA = 0, CALLE = 1, EDIF = 2, ARENA = 3, MAR = 4, PASEO = 5;
const VR = [2, 10, 18, 26];          // primera columna de cada calle vertical (2 de ancho)
const HR = [2, 11, 20, 29, 38];      // primera fila de cada calle horizontal
const BX = [[4, 9], [12, 17], [20, 25]];
const BY = [[4, 10], [13, 19], [22, 28], [31, 37]];

const mapa = [];
for (let y = 0; y < ROWS; y++) {
  mapa.push([]);
  for (let x = 0; x < COLS; x++) {
    let t = ACERA;
    if (x === 28) t = PASEO;
    else if (x >= 29 && x <= 30) t = ARENA;
    else if (x >= 31) t = MAR;
    if (x <= 27 && VR.some(c => x === c || x === c + 1) && y >= 2 && y <= 39) t = CALLE;
    if (x >= 2 && x <= 27 && HR.some(r => y === r || y === r + 1)) t = CALLE;
    mapa[y].push(t);
  }
}
const LUGARES = {};
const NOMBRES = { '0,0': 'casa', '2,0': 'compro', '2,2': 'hangar', '0,3': 'carcel', '1,3': 'tacos' };
const edificios = [];
BX.forEach(([x0, x1], i) => BY.forEach(([y0, y1], j) => {
  const id = NOMBRES[i + ',' + j] || ((i + j) % 2 ? 'techo-a' : 'techo-b');
  for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) mapa[y][x] = EDIF;
  edificios.push({ id, x: (x0 + 1) * T, y: (y0 + 1) * T, w: (x1 - x0 - 1) * T, h: (y1 - y0 - 1) * T });
  LUGARES[id] = { x: (x0 + x1 + 1) * T / 2, y: (y1 + 0.5) * T };
}));

const tile = (px, py) => {
  const x = Math.floor(px / T), y = Math.floor(py / T);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return EDIF;
  return mapa[y][x];
};
const solido = (px, py) => { const t = tile(px, py); return t === EDIF || t === MAR; };

const nodos = [];
VR.forEach((c, i) => HR.forEach((r, j) => nodos.push({ i, j, x: (c + 1) * T, y: (r + 1) * T })));
const nodo = (i, j) => nodos.find(n => n.i === i && n.j === j);
nodos.forEach(n => { n.vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([di, dj]) => nodo(n.i + di, n.j + dj)).filter(Boolean); });

const palmeras = [];
BX.forEach(([x0, x1]) => BY.forEach(([y0, y1]) => {
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => palmeras.push({ x: (x + .5) * T, y: (y + .5) * T }));
}));
for (let y = 1; y < ROWS - 1; y += 3) palmeras.push({ x: 29.6 * T, y: (y + .5) * T });

// ---------- Recursos ----------
const IMG = {};
['coche-saxo', 'coche-poli', 'coche-rojo', 'coche-azul', 'palmera', 'techo-carcel', 'techo-hangar', 'techo-compro',
 'techo-tacos', 'techo-casa', 'techo-a', 'techo-b'].forEach(n => { const im = new Image(); im.src = 'img/' + n + '.png'; IMG[n] = im; });
['pj-raul.webp', 'pj-max.webp', 'pj-adri.webp', 'fondo-raul.jpg', 'fondo-max.jpg', 'fondo-adri.jpg'].forEach(f => { new Image().src = 'img/' + f; });
const lista = im => im && im.complete && im.naturalWidth > 0;
const TECHO = { casa: 'techo-casa', compro: 'techo-compro', hangar: 'techo-hangar', carcel: 'techo-carcel', tacos: 'techo-tacos' };

// ---------- Lienzo ----------
const lienzo = document.getElementById('lienzo');
const ctx = lienzo.getContext('2d');
let W = 0, H = 0, DPR = 1;
function ajustar() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  lienzo.width = Math.round(W * DPR); lienzo.height = Math.round(H * DPR);
}
window.addEventListener('resize', ajustar);

const suelo = document.createElement('canvas');
function pintarSuelo() {
  suelo.width = COLS * T; suelo.height = ROWS * T;
  const g = suelo.getContext('2d');
  const color = { [ACERA]: '#cfc3b4', [CALLE]: '#3b3b45', [EDIF]: '#9a8f86', [ARENA]: '#ecd3a5', [MAR]: '#4fa3c7', [PASEO]: '#e3a9b8' };
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = mapa[y][x];
    g.fillStyle = color[t]; g.fillRect(x * T, y * T, T, T);
    if (t === ACERA || t === PASEO) { g.strokeStyle = 'rgba(0,0,0,.07)'; g.strokeRect(x * T + .5, y * T + .5, T - 1, T - 1); }
    if (t === MAR) {
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x * T + 8, y * T + 20 + (x % 2) * 18); g.quadraticCurveTo(x * T + 32, y * T + 10 + (x % 2) * 18, x * T + 56, y * T + 20 + (x % 2) * 18); g.stroke();
    }
  }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(31 * T - 4, 0, 6, ROWS * T);
  g.strokeStyle = '#e8d27a'; g.lineWidth = 3; g.setLineDash([22, 18]);
  VR.forEach(c => HR.forEach((r, j) => {
    if (j === HR.length - 1) return;
    g.beginPath(); g.moveTo((c + 1) * T, (r + 2) * T + 6); g.lineTo((c + 1) * T, HR[j + 1] * T - 6); g.stroke();
  }));
  HR.forEach(r => VR.forEach((c, i) => {
    if (i === VR.length - 1) return;
    g.beginPath(); g.moveTo((c + 2) * T + 6, (r + 1) * T); g.lineTo(VR[i + 1] * T - 6, (r + 1) * T); g.stroke();
  }));
  g.setLineDash([]);
  g.fillStyle = 'rgba(255,255,255,.6)';
  VR.forEach(c => HR.forEach(r => {
    for (let k = 0; k < 5; k++) {
      if (r > 2) g.fillRect(c * T + 6 + k * 25, r * T - 20, 14, 16);
      if (r < HR[HR.length - 1]) g.fillRect(c * T + 6 + k * 25, (r + 2) * T + 4, 14, 16);
    }
  }));
  edificios.forEach(e => {
    const im = IMG[TECHO[e.id] || e.id];
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(e.x + 8, e.y + 10, e.w, e.h);
    if (lista(im)) {
      const s = Math.max(e.w / im.naturalWidth, e.h / im.naturalHeight);
      const sw = e.w / s, sh = e.h / s;
      g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, e.x, e.y, e.w, e.h);
    } else { g.fillStyle = '#b39b8e'; g.fillRect(e.x, e.y, e.w, e.h); }
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(e.x, e.y, e.w, e.h);
  });
}

// ---------- Entidades ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angA = (dx, dy) => Math.atan2(dx, -dy);
function difAng(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
const CAR_L = 60, CAR_A = 32;

function nuevoCoche(tipo, x, y, ang, ia) {
  return { tipo, x, y, ang, vel: 0, ia, destino: null, atasco: 0, vida: tipo === 'poli' ? 140 : 100, agentes: 0 };
}
const jugador = { x: 0, y: 0, ang: Math.PI, coche: null, paso: 0, vida: 100, golpe: 0, fogonazo: 0, cadencia: 0 };
let coches = [], peatones = [], balas = [], explosiones = [], manchas = [];
let estrellas = 0, perdido = 0, dinero = 0, calor = 0;
const UMBRAL = [0, 30, 90, 180, 300, 440];   // calor necesario para cada estrella

function nuevoPeaton(x, y, extra) {
  return Object.assign({ x, y, ang: rnd(0, 6.28), t: rnd(0, 3), caido: 0, muerto: false, vida: 30, huye: 0,
    color: ['#e85d75', '#5db7e8', '#f0c04a', '#7bd37b', '#b27be0'][Math.floor(rnd(0, 5))], pelo: '#3a2a1e', paso: 0 }, extra || {});
}
function sitioAcera(lejosDe) {
  for (let k = 0; k < 60; k++) {
    const x = rnd(1, COLS - 4) * T, y = rnd(1, ROWS - 1) * T;
    const t = tile(x, y);
    if ((t === ACERA || t === PASEO) && (!lejosDe || dist({ x, y }, lejosDe) > 500)) return { x, y };
  }
  return { x: LUGARES.casa.x, y: LUGARES.casa.y };
}
function colocarInicio() {
  const c = LUGARES.casa;
  jugador.x = c.x; jugador.y = c.y + 4; jugador.coche = null; jugador.ang = Math.PI; jugador.vida = 100;
  coches = coches.filter(k => k.tipo !== 'poli' && k.vida > 0);
  peatones = peatones.filter(h => !h.enemigo);
  balas = [];
  if (!coches.some(k => k.tipo === 'saxo')) coches.push(nuevoCoche('saxo', c.x + 70, c.y + 86, Math.PI / 2, null));
}
function crearMundo() {
  coches = []; peatones = [];
  colocarInicio();
  ['rojo', 'azul', 'rojo', 'azul', 'rojo', 'azul', 'rojo'].forEach((t, k) => {
    const n = nodos[(k * 7 + 3) % nodos.length];
    const c = nuevoCoche(t, n.x, n.y, 0, 'trafico');
    c.desde = n; c.destino = n.vec[Math.floor(Math.random() * n.vec.length)];
    coches.push(c);
  });
  for (let k = 0; k < 16; k++) { const s = sitioAcera(); peatones.push(nuevoPeaton(s.x, s.y)); }
}

// ---------- Controles ----------
const tecla = { u: false, d: false, l: false, r: false, a: false, b: false };
const pulso = { a: false, b: false };
function pulsar(k, v) { if (v && !tecla[k]) pulso[k] = true; tecla[k] = v; }

const cruceta = document.getElementById('cruceta'), pomo = document.getElementById('pomo');
let dedoCruceta = null;
function leerCruceta(e) {
  const r = cruceta.getBoundingClientRect();
  const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const m = Math.min(1, Math.hypot(dx, dy)), an = Math.atan2(dy, dx);
  pomo.style.transform = `translate(${Math.cos(an) * m * 60}%, ${Math.sin(an) * m * 60}%)`;
  tecla.u = dy < -.3; tecla.d = dy > .3; tecla.l = dx < -.3; tecla.r = dx > .3;
}
function soltarCruceta() { dedoCruceta = null; tecla.u = tecla.d = tecla.l = tecla.r = false; pomo.style.transform = ''; }
cruceta.addEventListener('pointerdown', e => { e.preventDefault(); dedoCruceta = e.pointerId; cruceta.setPointerCapture(e.pointerId); leerCruceta(e); audioOn(); });
cruceta.addEventListener('pointermove', e => { if (e.pointerId === dedoCruceta) leerCruceta(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => cruceta.addEventListener(ev, e => { if (e.pointerId === dedoCruceta) soltarCruceta(); }));
[['btn-a', 'a'], ['btn-b', 'b']].forEach(([id, k]) => {
  const b = document.getElementById(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); pulsar(k, true); audioOn(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => { b.classList.remove('on'); pulsar(k, false); }));
});
const TECLAS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', z: 'a', Enter: 'a', x: 'b', ' ': 'b' };
addEventListener('keydown', e => { const k = TECLAS[e.key]; if (k) { pulsar(k, true); audioOn(); e.preventDefault(); } });
addEventListener('keyup', e => { const k = TECLAS[e.key]; if (k) pulsar(k, false); });
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- Sonido ----------
let AC = null, motor = null, sirena = null, ruido = null;
const musica = document.getElementById('musica');
musica.volume = .16;
function audioOn() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  // Motor: dos osciladores graves por un paso bajo que se abre con las vueltas
  const g = AC.createGain(); g.gain.value = 0;
  const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 220; fl.Q.value = 2;
  const o1 = AC.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 38;
  const o2 = AC.createOscillator(); o2.type = 'square'; o2.frequency.value = 19; const g2 = AC.createGain(); g2.gain.value = .5;
  o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(AC.destination); o1.start(); o2.start();
  motor = { g, fl, o1, o2 };
  const so = AC.createOscillator(), sg = AC.createGain(); so.type = 'triangle'; so.frequency.value = 700; sg.gain.value = 0;
  so.connect(sg); sg.connect(AC.destination); so.start(); sirena = { o: so, g: sg };
  ruido = AC.createBuffer(1, AC.sampleRate * .6, AC.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function tono(frecs, dur = .12, tipo = 'square', vol = .08) {
  if (!AC) return;
  frecs.forEach((f, i) => {
    const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + i * dur;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur * .95);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur);
  });
}
function estallido(dur, frec, vol) {
  if (!AC) return;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t0 = AC.currentTime;
  s.buffer = ruido; f.type = 'lowpass'; f.frequency.value = frec;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t0); s.stop(t0 + dur);
}
const sonDisparo = (lejos) => estallido(.14, 2400, lejos ? .05 : .2);

// ---------- HUD ----------
const $ = id => document.getElementById(id);
let avisoT = 0;
function avisar(txt, s = 2.2) { $('aviso').textContent = txt; $('aviso').classList.add('ver'); avisoT = s; }
function pintarHud() {
  $('dinero').textContent = '$' + dinero.toLocaleString('es-ES');
  $('estrellas').innerHTML = '<b>' + '★'.repeat(estrellas) + '</b>' + '★'.repeat(5 - estrellas);
  $('estrellas').classList.toggle('parpadeo', estrellas > 0 && perdido > 3);
  $('vida').style.width = Math.max(0, jugador.vida) + '%';
  $('vida').classList.toggle('baja', jugador.vida < 35);
  $('objetivo').textContent = mision ? mision.texto : objetivoLibre();
  $('crono').textContent = mision && mision.tiempo != null ? Math.max(0, Math.ceil(mision.tiempo)) : '';
}

// ---------- Escenas de diálogo (pantalla completa, estilo pantalla de carga) ----------
const NOMBRE = { raul: 'Raúl', max: 'Max', adri: 'Adri' };
let dialogo = [], alAcabar = null;
function hablar(escena, lineas, fin) {
  dialogo = lineas.slice(); alAcabar = fin || null;
  const e = $('escena');
  $('esc-fondo').src = 'img/fondo-' + escena.fondo + '.jpg';
  $('esc-izq').src = 'img/pj-raul.webp';
  $('esc-der').classList.toggle('oculto', !escena.otro);
  if (escena.otro) $('esc-der').src = 'img/pj-' + escena.otro + '.webp';
  e.classList.remove('oculto'); e.classList.remove('entra'); void e.offsetWidth; e.classList.add('entra');
  siguienteLinea();
}
function siguienteLinea() {
  const l = dialogo.shift();
  if (!l) { $('escena').classList.add('oculto'); const f = alAcabar; alAcabar = null; if (f) f(); return; }
  const habla = l[0], g = $('globo');
  g.className = habla === 'raul' ? 'izq' : 'der';
  $('globo-nombre').textContent = NOMBRE[habla];
  $('globo-texto').textContent = l[1];
  void g.offsetWidth; g.classList.add('pop');
  $('esc-izq').classList.toggle('apagado', habla !== 'raul');
  $('esc-der').classList.toggle('apagado', habla === 'raul');
}
const enDialogo = () => !$('escena').classList.contains('oculto');
$('escena').addEventListener('pointerdown', e => { e.preventDefault(); pulso.a = true; audioOn(); });

// ---------- Misiones ----------
const hechas = { max: false, adri: false };
let mision = null;
let estado = 'logo';

function objetivoLibre() {
  if (hechas.max && hechas.adri) return 'Ve a casa de Raúl';
  const q = [];
  if (!hechas.max) q.push('Max te espera en el hangar');
  if (!hechas.adri) q.push('Adri, en la cárcel');
  return q.join(' · ');
}
function marcadores() {
  if (mision) return mision.destino ? [mision.destino] : [];
  if (hechas.max && hechas.adri) return [{ ...LUGARES.casa, quien: 'raul' }];
  const m = [];
  if (!hechas.max) m.push({ ...LUGARES.hangar, quien: 'max' });
  if (!hechas.adri) m.push({ ...LUGARES.carcel, quien: 'adri' });
  return m;
}
function ponerMatones(lugar, n) {
  for (let k = 0; k < n; k++) {
    const x = lugar.x + (k - (n - 1) / 2) * 70, y = lugar.y + 40 + (k % 2) * 30;
    peatones.push(nuevoPeaton(x, y, { enemigo: true, vida: 30, color: '#1c1c22', pelo: '#111', cadencia: rnd(.5, 1.5), ang: 0 }));
  }
}
function empezarMax() {
  hablar({ fondo: 'max', otro: 'max' }, [
    ['max', 'Llegas tarde. En el Compro Oro hay un sobre a mi nombre.'],
    ['max', 'El dueño no lo quiere soltar. Tiene a tres tíos en la puerta.'],
    ['raul', '¿Armados?'],
    ['max', 'Más que tú. Tienes 75 segundos. Ni uno más.'],
  ], () => {
    mision = { id: 'max', paso: 1, texto: 'Recoge el sobre en el Compro Oro', tiempo: 75, destino: { ...LUGARES.compro } };
    ponerMatones(LUGARES.compro, 3);
    avisar('¡Al Compro Oro!');
  });
}
function empezarAdri() {
  if (!jugador.coche) { avisar('Necesitas un coche'); return; }
  hablar({ fondo: 'adri', otro: 'adri' }, [
    ['adri', 'Has tardado. Arranca, que ya han visto el agujero.'],
    ['raul', 'Agárrate.'],
    ['adri', 'Quítate a la poli de encima y déjame en el Tacos Bili.'],
  ], () => {
    mision = { id: 'adri', paso: 1, texto: 'Despista a la policía', tiempo: null, destino: null };
    fijarEstrellas(2);
    tono([880, 660, 880, 660], .18);
  });
}
function fallarMision(motivo) {
  if (!mision) return;
  mision = null; peatones = peatones.filter(h => !h.enemigo || h.muerto);
  if (motivo) avisar(motivo, 2.5); tono([300, 220, 160], .2, 'sawtooth');
}
function completar(id, pasta, escena, lineas) {
  mision = null; hechas[id] = true; dinero += pasta; guardar();
  hablar(escena, lineas, () => { avisar('Misión completada  +$' + pasta.toLocaleString('es-ES'), 3); tono([523, 659, 784, 1046], .13); });
}
function revisarMision(dt) {
  if (estado !== 'juego' || enDialogo()) return;
  const p = jugador.coche || jugador;
  if (!mision) {
    for (const m of marcadores()) if (dist(p, m) < 70) {
      if (m.quien === 'max') empezarMax();
      else if (m.quien === 'adri') { if (estrellas === 0) empezarAdri(); }
      else if (m.quien === 'raul') terminarJuego();
      return;
    }
    return;
  }
  if (mision.tiempo != null) { mision.tiempo -= dt; if (mision.tiempo <= 0) return fallarMision('Se acabó el tiempo'); }
  if (mision.id === 'max') {
    if (mision.paso === 1 && dist(p, mision.destino) < 70) {
      mision.paso = 2; mision.texto = 'Lleva el sobre al hangar'; mision.destino = { ...LUGARES.hangar };
      avisar('Sobre recogido'); tono([660, 880], .1); fijarEstrellas(1);
    } else if (mision.paso === 2 && dist(p, mision.destino) < 70) {
      completar('max', 5000, { fondo: 'max', otro: 'max' }, [
        ['max', 'Justo a tiempo. Está todo, lo he contado dos veces.'],
        ['max', 'La segunda delante de ti, para que lo veas.'],
        ['raul', 'Siempre igual contigo.'],
      ]);
    }
  } else if (mision.id === 'adri') {
    if (!jugador.coche) return fallarMision('Has dejado tirado a Adri');
    if (mision.paso === 1 && estrellas === 0) {
      mision.paso = 2; mision.texto = 'Deja a Adri en el Tacos Bili'; mision.destino = { ...LUGARES.tacos };
      avisar('Policía despistada');
    } else if (mision.paso === 2 && dist(p, mision.destino) < 80) {
      completar('adri', 10000, { fondo: 'adri', otro: 'adri' }, [
        ['adri', 'Libre. Y con hambre.'],
        ['adri', 'Te debo una, Raúl. Y hoy es tu día.'],
      ]);
    }
  }
}
function terminarJuego() {
  hablar({ fondo: 'raul' }, [['raul', 'Ya estamos todos. Hoy no se trabaja más.']], () => {
    estado = 'final';
    $('final-resumen').textContent = 'Misiones 2/2 · $' + dinero.toLocaleString('es-ES');
    $('final').classList.remove('oculto');
    tono([523, 659, 784, 1046, 784, 1046], .16, 'triangle', .1);
  });
}

// ---------- Policía ----------
// Cada delito suma calor; las estrellas suben al pasar cada umbral
function crimen(puntos) {
  calor += puntos;
  const antes = estrellas;
  while (estrellas < 5 && calor >= UMBRAL[estrellas + 1]) estrellas++;
  if (estrellas > antes) { perdido = 0; avisarPoli(); }
}
function fijarEstrellas(n) { if (estrellas < n) { calor = Math.max(calor, UMBRAL[n]); estrellas = n; perdido = 0; avisarPoli(); } }
// La central da una zona aproximada, no tu posición exacta
function avisarPoli() {
  const p = jugador.coche || jugador;
  coches.forEach(c => { if (c.ia === 'poli') c.ultima = { x: p.x + rnd(-250, 250), y: p.y + rnd(-250, 250) }; });
}
const VISTA = 380;
function teVen() {
  const p = jugador.coche || jugador;
  return coches.some(c => c.ia === 'poli' && dist(c, p) < VISTA) || peatones.some(h => h.agente && !h.muerto && dist(h, p) < VISTA);
}
function ajustarPolicia(dt) {
  const p = jugador.coche || jugador;
  const polis = coches.filter(c => c.tipo === 'poli' && c.ia === 'poli');
  const quiero = Math.min(3, estrellas);
  if (polis.length < quiero && Math.random() < dt * .8) {
    const lejos = nodos.filter(n => { const d = dist(n, p); return d > 650 && d < 1500; });
    if (lejos.length) {
      const n = lejos[Math.floor(Math.random() * lejos.length)];
      const c = nuevoCoche('poli', n.x, n.y, 0, 'poli'); c.desde = n; c.destino = n;
      c.ultima = { x: p.x + rnd(-300, 300), y: p.y + rnd(-300, 300) };
      coches.push(c);
    }
  }
  if (estrellas === 0) {
    coches = coches.filter(c => c.tipo !== 'poli' || c.ia !== 'poli' || dist(c, p) < 700);
    peatones = peatones.filter(h => !h.agente || dist(h, p) < 700 || h.muerto);
    peatones.forEach(h => { if (h.agente) h.enemigo = false; });
  }
  if (estrellas > 0) {
    if (teVen()) perdido = 0; else perdido += dt;
    if (perdido > 6) { estrellas--; calor = UMBRAL[estrellas]; perdido = 0; if (estrellas === 0) { calor = 0; tono([660, 880], .1); avisar('Despistados'); } }
  } else calor = Math.max(0, calor - 3 * dt);
  // Con 3 estrellas o más, los agentes bajan del coche y disparan
  if (estrellas >= 3) polis.forEach(c => {
    if (c.agentes < 2 && Math.abs(c.vel) < 60 && dist(c, p) < 260) {
      c.agentes++;
      peatones.push(nuevoPeaton(c.x + 30, c.y, { enemigo: true, agente: true, vida: 40, color: '#1f3f8a', pelo: '#0d1a33', cadencia: rnd(.6, 1.2) }));
    }
  });
}
let detencion = 0;
function revisarDetencion(dt) {
  if (estrellas === 0) { detencion = 0; return; }
  const p = jugador.coche || jugador;
  const polis = coches.filter(c => c.tipo === 'poli' && c.ia === 'poli');
  const pegado = polis.some(c => dist(c, p) < (jugador.coche ? 72 : 44));
  if (pegado && (!jugador.coche || Math.abs(jugador.coche.vel) < 45)) detencion += dt; else detencion = Math.max(0, detencion - dt);
  if (detencion > (jugador.coche ? 2.4 : .9)) { detencion = 0; caer('detenido'); }
}
function caer(como) {
  estado = como; $(como).classList.remove('oculto');
  tono([200, 150, 100], .25, 'sawtooth'); fallarMision('');
}

// ---------- Física de coches ----------
function esquinas(x, y, ang) {
  const s = Math.sin(ang), co = Math.cos(ang), hl = CAR_L / 2 - 4, ha = CAR_A / 2 - 3;
  return [[-ha, -hl], [ha, -hl], [-ha, hl], [ha, hl], [0, -hl]].map(([a, b]) => [x + a * co - b * s, y + a * s + b * co]);
}
const choca = (x, y, ang) => esquinas(x, y, ang).some(([a, b]) => solido(a, b));
function avanzar(c, nang, dt) {
  const nx = c.x + Math.sin(nang) * c.vel * dt, ny = c.y - Math.cos(nang) * c.vel * dt;
  if (choca(nx, ny, nang)) {
    if (Math.abs(c.vel) > 220 && c === jugador.coche) { estallido(.18, 500, .2); danarCoche(c, Math.abs(c.vel) / 40); }
    c.vel *= -.3;
    if (!choca(c.x, c.y, nang)) c.ang = nang;
  } else { c.x = nx; c.y = ny; c.ang = nang; }
}
// IA: acelerador y volante
function moverCoche(c, acel, giro, dt) {
  const MAX = c.tipo === 'poli' ? 400 : 430;
  if (acel > 0) c.vel += (c.vel < 0 ? 900 : 520) * dt;
  else if (acel < 0) c.vel -= (c.vel > 0 ? 900 : 300) * dt;
  else c.vel -= c.vel * Math.min(1, 1.6 * dt);
  c.vel = Math.max(-170, Math.min(MAX, c.vel));
  const f = Math.min(1, Math.abs(c.vel) / 160) * Math.sign(c.vel);
  avanzar(c, c.ang + giro * 2.9 * f * dt, dt);
}
// Jugador: el coche va hacia donde apunta la cruceta, como al andar
function conducirDireccional(c, ex, ey, dt) {
  if (ex || ey) {
    const objetivo = angA(ex, ey), d = difAng(c.ang, objetivo);
    if (Math.abs(d) > 2.5 && c.vel < 60) {          // hacia atrás: marcha atrás
      c.vel = Math.max(-150, c.vel - 400 * dt);
      avanzar(c, c.ang, dt); return;
    }
    const giro = 3.4 * Math.min(1, .45 + Math.abs(c.vel) / 220);
    const nang = c.ang + Math.max(-giro * dt, Math.min(giro * dt, d));
    const alineado = Math.abs(d) < 1.1;
    if (alineado) c.vel = Math.min(440, c.vel + (c.vel < 0 ? 900 : 560) * dt);
    else c.vel -= c.vel * Math.min(1, 2.2 * dt);
    avanzar(c, nang, dt);
  } else {
    c.vel -= c.vel * Math.min(1, 2.4 * dt);
    if (Math.abs(c.vel) < 4) c.vel = 0;
    avanzar(c, c.ang, dt);
  }
}

function conducirIA(c, dt) {
  const p = jugador.coche || jugador;
  if (c.tipo === 'poli') {
    let objetivo;
    const veo = dist(c, p) < VISTA;
    if (veo) c.ultima = { x: p.x, y: p.y };
    if (veo && dist(c, p) < 260) objetivo = p;
    else {
      const meta = c.ultima || p;
      if (!c.destino || dist(c, c.destino) < 60) {
        const base = c.destino || nodos[0];
        if (!veo && c.ultima && dist(base, c.ultima) < 300) { c.ultima = null; }   // llegó a la zona: patrulla
        c.destino = c.ultima || veo
          ? base.vec.reduce((m, n) => dist(n, meta) < dist(m, meta) ? n : m, base.vec[0])
          : base.vec[Math.floor(Math.random() * base.vec.length)];
      }
      objetivo = c.destino;
    }
    const d = difAng(c.ang, angA(objetivo.x - c.x, objetivo.y - c.y));
    if (c.atasco > 0) { c.atasco -= dt; moverCoche(c, -1, -Math.sign(d), dt); return; }
    const antes = { x: c.x, y: c.y };
    const frenar = estrellas >= 3 && veo && dist(c, p) < 150;
    moverCoche(c, frenar ? -1 : Math.abs(d) > 1.6 && Math.abs(c.vel) > 150 ? 0 : 1, Math.max(-1, Math.min(1, d * 2)), dt);
    if (!frenar && Math.hypot(c.x - antes.x, c.y - antes.y) < 20 * dt) { c.quieto = (c.quieto || 0) + dt; if (c.quieto > .7) { c.atasco = .8; c.quieto = 0; } }
    else c.quieto = 0;
    return;
  }
  if (!c.destino) return moverCoche(c, -1, 0, dt);
  const dx = c.destino.x - c.desde.x, dy = c.destino.y - c.desde.y, l = Math.hypot(dx, dy) || 1;
  const tx = c.destino.x - dy / l * 32, ty = c.destino.y + dx / l * 32;
  if (Math.hypot(tx - c.x, ty - c.y) < 40) {
    const op = c.destino.vec.filter(n => n !== c.desde);
    c.desde = c.destino; c.destino = op[Math.floor(Math.random() * op.length)] || c.desde.vec[0];
    return;
  }
  const d = difAng(c.ang, angA(tx - c.x, ty - c.y));
  const delante = (o) => dist(o, c) < 90 && Math.abs(difAng(c.ang, angA(o.x - c.x, o.y - c.y))) < .5;
  const bloqueo = coches.some(o => o !== c && delante(o)) || (!jugador.coche && delante(jugador));
  if (bloqueo) moverCoche(c, -1, 0, dt);
  else { const v = Math.abs(d) > .5 ? 120 : 230; moverCoche(c, c.vel < v ? 1 : 0, Math.max(-1, Math.min(1, d * 2.5)), dt); }
}

function danarCoche(c, n) {
  if (c.vida <= 0) return;
  c.vida -= n;
  if (c.vida <= 0) explotar(c);
}
function explotar(c) {
  explosiones.push({ x: c.x, y: c.y, t: 0 });
  estallido(.9, 400, .5);
  manchas.push({ x: c.x, y: c.y, r: 38, quemado: true, t: 40 });
  const p = jugador.coche || jugador;
  if (jugador.coche === c) { jugador.vida = 0; }
  else if (dist(c, p) < 90 && !jugador.coche) herirJugador(60);
  peatones.forEach(h => { if (!h.muerto && dist(h, c) < 90) matar(h, c); });
  coches.forEach(o => { if (o !== c && o.vida > 0 && dist(o, c) < 90) setTimeout(() => danarCoche(o, 200), 250); });
  coches = coches.filter(o => o !== c || jugador.coche === c);
  if (c.tipo === 'poli') crimen(40);
}
function chocarCoches() {
  for (let i = 0; i < coches.length; i++) for (let j = i + 1; j < coches.length; j++) {
    const a = coches[i], b = coches[j], d = dist(a, b);
    if (d < 44 && d > 0) {
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, emp = (44 - d) / 2;
      if (!choca(a.x - nx * emp, a.y - ny * emp, a.ang)) { a.x -= nx * emp; a.y -= ny * emp; }
      if (!choca(b.x + nx * emp, b.y + ny * emp, b.ang)) { b.x += nx * emp; b.y += ny * emp; }
      const fuerza = Math.abs(a.vel) + Math.abs(b.vel);
      a.vel *= .5; b.vel *= .5;
      if (fuerza > 300 && (a === jugador.coche || b === jugador.coche)) {
        estallido(.2, 600, .25); danarCoche(a, fuerza / 60); danarCoche(b, fuerza / 60);
        if ((a.tipo === 'poli' && b === jugador.coche) || (b.tipo === 'poli' && a === jugador.coche)) crimen(12);
      }
    }
  }
}

// ---------- Personas, disparos ----------
function matar(h, por) {
  if (h.muerto) return;
  h.muerto = true; h.caido = 1; h.huye = 0;
  manchas.push({ x: h.x + rnd(-4, 4), y: h.y + rnd(-4, 4), r: rnd(12, 17), t: 30 });
  if (por === 'jugador' || por === jugador.coche) {
    if (h.agente) crimen(60);
    else if (!h.enemigo) crimen(28);
    if (h.enemigo && !h.agente) dinero += 100;
  }
  asustar(h, 300);
}
function asustar(o, r) {
  peatones.forEach(h => { if (!h.enemigo && !h.muerto && dist(h, o) < r) { h.huye = 4; h.ang = angA(h.x - o.x, h.y - o.y); } });
}
function disparar(x, y, ang, dueno, desvio) {
  const a = ang + rnd(-desvio, desvio);
  balas.push({ x, y, vx: Math.sin(a) * 950, vy: -Math.cos(a) * 950, t: .55, dueno });
}
function herirJugador(n) {
  if (estado !== 'juego') return;
  if (jugador.coche) { danarCoche(jugador.coche, n * .5); return; }
  jugador.vida -= n; jugador.golpe = 3; tono([180], .06, 'square', .06);
}
function moverBalas(dt) {
  for (const b of balas) {
    const pasos = 3;
    for (let k = 0; k < pasos && b.t > 0; k++) {
      b.x += b.vx * dt / pasos; b.y += b.vy * dt / pasos;
      if (solido(b.x, b.y)) { b.t = 0; break; }
      if (b.dueno === 'jugador') {
        const h = peatones.find(h => !h.muerto && Math.hypot(h.x - b.x, h.y - b.y) < 15);
        if (h) { h.vida -= 34; b.t = 0; if (h.vida <= 0) matar(h, 'jugador'); else { h.huye = h.enemigo ? 0 : 4; } break; }
        const c = coches.find(c => c !== jugador.coche && Math.hypot(c.x - b.x, c.y - b.y) < 24);
        if (c) { b.t = 0; danarCoche(c, 12); if (c.tipo === 'poli') crimen(6); break; }
      } else {
        const p = jugador.coche || jugador;
        if (Math.hypot(p.x - b.x, p.y - b.y) < (jugador.coche ? 24 : 14)) { b.t = 0; herirJugador(6); break; }
      }
    }
    b.t -= dt;
  }
  balas = balas.filter(b => b.t > 0);
}
function moverPeatones(dt) {
  const p = jugador.coche || jugador;
  peatones.forEach(h => {
    if (h.muerto) return;
    if (h.caido > 0) { h.caido -= dt; return; }
    if (h.enemigo) {
      const d = dist(h, p);
      if (d < 320) {
        h.ang = angA(p.x - h.x, p.y - h.y);
        if (d > 150) { const nx = h.x + Math.sin(h.ang) * 95 * dt, ny = h.y - Math.cos(h.ang) * 95 * dt; if (!solido(nx, ny)) { h.x = nx; h.y = ny; h.paso += dt * 10; } }
        h.cadencia -= dt;
        if (h.cadencia <= 0 && estado === 'juego') {
          h.cadencia = rnd(1.2, 2); h.fogonazo = .08;
          disparar(h.x + Math.sin(h.ang) * 14, h.y - Math.cos(h.ang) * 14, h.ang, 'enemigo', .28);
          sonDisparo(d > 250);
        }
      } else if (h.agente) {
        h.ang = angA(p.x - h.x, p.y - h.y);
        const nx = h.x + Math.sin(h.ang) * 110 * dt, ny = h.y - Math.cos(h.ang) * 110 * dt;
        if (!solido(nx, ny)) { h.x = nx; h.y = ny; h.paso += dt * 10; }
      }
      if (h.fogonazo > 0) h.fogonazo -= dt;
    } else {
      h.t -= dt;
      if (h.t < 0 && !h.huye) { h.ang = rnd(0, 6.28); h.t = rnd(1.5, 4); }
      const v = h.huye ? 150 : 38;
      const nx = h.x + Math.sin(h.ang) * v * dt, ny = h.y - Math.cos(h.ang) * v * dt;
      const t = tile(nx, ny);
      if (t === ACERA || t === PASEO || (h.huye && t === CALLE)) { h.x = nx; h.y = ny; h.paso += dt * (h.huye ? 16 : 6); } else { h.ang += Math.PI * rnd(.6, 1.4); }
      if (h.huye) { h.huye -= dt; if (h.huye < 0) h.huye = 0; }
    }
    for (const c of coches) {
      if (Math.abs(c.vel) > 110 && dist(c, h) < 30) {
        if (Math.abs(c.vel) > 220 || h.enemigo) matar(h, c === jugador.coche ? 'jugador' : null);
        else { h.caido = 3; if (c === jugador.coche) crimen(8); }
        if (c === jugador.coche) estallido(.1, 300, .15);
      }
    }
  });
  // Los muertos se van; vuelve gente nueva
  peatones = peatones.filter(h => !h.muerto || (h.caido += dt) < 25);
  const vivos = peatones.filter(h => !h.enemigo && !h.muerto).length;
  if (vivos < 14) { const s = sitioAcera(p); peatones.push(nuevoPeaton(s.x, s.y)); }
}

// ---------- Jugador ----------
function actualizarJugador(dt) {
  const ejeX = (tecla.r ? 1 : 0) - (tecla.l ? 1 : 0), ejeY = (tecla.d ? 1 : 0) - (tecla.u ? 1 : 0);
  jugador.cadencia -= dt; if (jugador.fogonazo > 0) jugador.fogonazo -= dt;
  if (jugador.golpe > 0) jugador.golpe -= dt; else if (jugador.vida < 100) jugador.vida = Math.min(100, jugador.vida + 12 * dt);
  if (jugador.coche) {
    const c = jugador.coche;
    conducirDireccional(c, ejeX, ejeY, dt);
    jugador.x = c.x; jugador.y = c.y;
    if (tecla.b && jugador.cadencia <= 0) {   // disparo hacia delante desde el coche
      jugador.cadencia = .22; jugador.fogonazo = .06;
      let ang = c.ang, mejor = 1e9;
      peatones.forEach(h => {
        if (h.muerto || !h.enemigo) return; const d = dist(h, c);
        if (d < 500 && Math.abs(difAng(c.ang, angA(h.x - c.x, h.y - c.y))) < .6 && d < mejor) { mejor = d; ang = angA(h.x - c.x, h.y - c.y); }
      });
      disparar(c.x + Math.sin(c.ang) * 36, c.y - Math.cos(c.ang) * 36, ang, 'jugador', .04);
      sonDisparo(); asustar(c, 320);
    }
    if (pulso.a && Math.abs(c.vel) < 80) bajarCoche();
  } else {
    if (ejeX || ejeY) {
      const l = Math.hypot(ejeX, ejeY), v = 160;
      const nx = jugador.x + ejeX / l * v * dt, ny = jugador.y + ejeY / l * v * dt;
      if (!solido(nx, jugador.y)) jugador.x = nx;
      if (!solido(jugador.x, ny)) jugador.y = ny;
      jugador.ang = angA(ejeX, ejeY); jugador.paso += dt * 10;
    }
    if (tecla.b && jugador.cadencia <= 0) {
      jugador.cadencia = .28; jugador.fogonazo = .06;
      // Apunta solo al enemigo más cercano que esté delante
      let ang = jugador.ang, mejor = 1e9;
      peatones.forEach(h => {
        if (h.muerto) return; const d = dist(h, jugador);
        if (d < 540 && Math.abs(difAng(jugador.ang, angA(h.x - jugador.x, h.y - jugador.y))) < 1.2 && (h.enemigo ? d - 400 : d) < mejor) { mejor = h.enemigo ? d - 400 : d; ang = angA(h.x - jugador.x, h.y - jugador.y); }
      });
      jugador.ang = ang;
      disparar(jugador.x + Math.sin(ang) * 16, jugador.y - Math.cos(ang) * 16, ang, 'jugador', .03);
      sonDisparo(); asustar(jugador, 320);
    }
    if (pulso.a) subirCoche();
  }
  if (jugador.vida <= 0 && estado === 'juego') caer('muerto');
}
function subirCoche() {
  let mejor = null, md = 75;
  coches.forEach(c => { const d = dist(c, jugador); if (d < md && c.vida > 0) { md = d; mejor = c; } });
  if (!mejor) return;
  if (mejor.ia === 'trafico') {
    peatones.push(nuevoPeaton(mejor.x - 40, mejor.y, { huye: 4, color: '#ddd' }));
    if (Math.random() < .3) crimen(10);
  }
  if (mejor.tipo === 'poli') crimen(60);
  mejor.ia = null; mejor.vel = 0; mejor.destino = null;
  jugador.coche = mejor; tono([300, 420], .07);
}
function bajarCoche() {
  const c = jugador.coche, s = Math.sin(c.ang), co = Math.cos(c.ang);
  for (const lado of [-1, 1]) {
    const x = c.x + lado * 38 * co, y = c.y + lado * 38 * s;
    if (!solido(x, y)) { jugador.x = x; jugador.y = y; jugador.coche = null; c.vel = 0; tono([420, 300], .07); return; }
  }
}

// ---------- Cámara y dibujo ----------
const cam = { x: 0, y: 0, z: 1 };
function actualizarCamara(dt) {
  const ref = jugador.coche || jugador;
  const ade = jugador.coche ? Math.min(140, Math.abs(jugador.coche.vel) * .35) * Math.sign(jugador.coche.vel) : 0;
  const tx = ref.x + Math.sin(ref.ang || 0) * ade, ty = ref.y - Math.cos(ref.ang || 0) * ade;
  cam.x += (tx - cam.x) * Math.min(1, 6 * dt); cam.y += (ty - cam.y) * Math.min(1, 6 * dt);
  const visW = jugador.coche ? 560 + Math.abs(jugador.coche.vel) * .35 : 500;
  cam.z += ((W / visW) - cam.z) * Math.min(1, 3 * dt);
  const mx = W / 2 / cam.z, my = H / 2 / cam.z;
  cam.x = Math.max(mx, Math.min(COLS * T - mx, cam.x));
  cam.y = Math.max(my, Math.min(ROWS * T - my, cam.y));
}
function dibujarCoche(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-CAR_A / 2 + 4, -CAR_L / 2 + 6, CAR_A, CAR_L);
  const im = IMG['coche-' + c.tipo];
  if (lista(im)) {
    const s = Math.max(CAR_A / im.naturalWidth, CAR_L / im.naturalHeight) * 1.06;
    ctx.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
  } else {
    ctx.fillStyle = { saxo: '#f3f3f3', poli: '#e8eef8', rojo: '#c8303a', azul: '#2b4a8a' }[c.tipo];
    ctx.fillRect(-CAR_A / 2, -CAR_L / 2, CAR_A, CAR_L);
  }
  if (c.tipo === 'poli' && estrellas > 0 && c.ia === 'poli') {
    const on = Math.floor(performance.now() / 180) % 2;
    ctx.fillStyle = on ? '#3b7bff' : '#ff3b3b'; ctx.fillRect(-10, -4, 9, 7);
    ctx.fillStyle = on ? '#ff3b3b' : '#3b7bff'; ctx.fillRect(1, -4, 9, 7);
  }
  if (c === jugador.coche && jugador.fogonazo > 0) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, -CAR_L / 2 - 8, 7, 0, 7); ctx.fill(); }
  ctx.restore();
  if (c.vida < 35) {   // humo
    const t = performance.now() / 300;
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = `rgba(60,60,60,${.35 - k * .1})`;
      ctx.beginPath(); ctx.arc(c.x + Math.sin(t + k) * 6, c.y - 10 - k * 12 - (t * 10 % 12), 8 + k * 4, 0, 7); ctx.fill();
    }
  }
}
function dibujarPersona(x, y, ang, color, pelo, paso, caido, arma, fogonazo) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (caido) { ctx.rotate(1.3); ctx.scale(1.25, .8); }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 4, 13, 9, 0, 0, 7); ctx.fill();
  const pie = caido ? 0 : Math.sin(paso) * 5;
  ctx.fillStyle = '#222'; ctx.fillRect(-7, -3 + pie, 5, 8); ctx.fillRect(2, -3 - pie, 5, 8);
  if (arma && !caido) { ctx.fillStyle = '#111'; ctx.fillRect(5, -16, 4, 12); if (fogonazo > 0) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(7, -20, 5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0b08a'; ctx.beginPath(); ctx.arc(0, -1, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = pelo; ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI); ctx.fill();
  ctx.restore();
}
function dibujarMarcador(m, t) {
  const r = 26 + Math.sin(t * 5) * 4;
  ctx.fillStyle = 'rgba(236,47,140,.28)'; ctx.beginPath(); ctx.arc(m.x, m.y, r + 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ec2f8c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, 7); ctx.stroke();
}
function dibujarFlecha(m) {
  const sx = (m.x - cam.x) * cam.z + W / 2, sy = (m.y - cam.y) * cam.z + H / 2;
  if (sx > 20 && sx < W - 20 && sy > 20 && sy < H - 20) return;
  const an = Math.atan2(sy - H / 2, sx - W / 2), mg = 26;
  const k = Math.min((W / 2 - mg) / Math.abs(Math.cos(an) || 1e-6), (H / 2 - mg - 20) / Math.abs(Math.sin(an) || 1e-6));
  const x = W / 2 + Math.cos(an) * k, y = H / 2 + Math.sin(an) * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(an);
  ctx.fillStyle = '#ec2f8c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -11); ctx.lineTo(-5, 0); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function dibujar(t, dt) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#4fa3c7'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  ctx.drawImage(suelo, 0, 0);
  manchas.forEach(m => { ctx.fillStyle = m.quemado ? 'rgba(20,20,20,.55)' : 'rgba(150,10,20,.75)'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 7); ctx.fill(); });
  if (estado === 'juego') marcadores().forEach(m => dibujarMarcador(m, t));
  peatones.forEach(h => dibujarPersona(h.x, h.y, h.ang, h.color, h.pelo, h.paso, h.caido > 0 || h.muerto, h.enemigo, h.fogonazo));
  coches.forEach(dibujarCoche);
  if (!jugador.coche) dibujarPersona(jugador.x, jugador.y, jugador.ang, '#4fb3e8', '#3b2414', jugador.paso, false, true, jugador.fogonazo);
  ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2.5;
  balas.forEach(b => { ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * .018, b.y - b.vy * .018); ctx.stroke(); });
  explosiones.forEach(e => {
    e.t += dt; const r = 20 + e.t * 160, a = Math.max(0, 1 - e.t / .7);
    ctx.fillStyle = `rgba(255,170,40,${a})`; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,240,180,${a})`; ctx.beginPath(); ctx.arc(e.x, e.y, r * .5, 0, 7); ctx.fill();
  });
  explosiones = explosiones.filter(e => e.t < .7);
  const pal = IMG.palmera;
  palmeras.forEach(p => {
    if (Math.abs(p.x - cam.x) > W / cam.z || Math.abs(p.y - cam.y) > H / cam.z) return;
    if (lista(pal)) ctx.drawImage(pal, p.x - 46, p.y - 46, 92, 92);
  });
  ctx.restore();
  if (estado === 'juego') marcadores().forEach(dibujarFlecha);
  if (jugador.golpe > 2.6) { ctx.fillStyle = 'rgba(200,0,0,.25)'; ctx.fillRect(0, 0, W, H); }
}

// ---------- Arranque: negro → logo → pantallas de carga → menú ----------
const CARGAS = [
  ['raul', 'Te buscan por contrabando en el puerto. La policía tiene tu descripción.', 3],
  ['paula', 'Atraco a mano armada en el Compro Oro. Nadie la vio llegar.', 4],
  ['max', 'El dinero se cuenta dos veces. La segunda, delante de todos.', 2],
  ['eladio', 'Los guantes, siempre puestos. Las huellas se pagan caras.', 3],
  ['adri', 'Fuga de prisión en curso. Todas las patrullas tienen tu foto.', 5],
  ['alex', 'Vehículo robado en Guardamar. Pierde a la policía antes de la rotonda.', 3],
  ['pablo', 'Espacio aéreo restringido. Te siguen por radar.', 4],
  ['luffy', 'Recompensa por su cabeza: 3.000.000.000 berries. Nadie la ha cobrado.', 5],
  ['saxo', 'Saxo tuneado a la fuga. No paran en los controles.', 3],
];
CARGAS.forEach(([n]) => { new Image().src = 'img/fondo-' + n + '.jpg'; new Image().src = 'img/pj-' + n + '.webp'; });
const musicaIntro = $('musica-intro');
musicaIntro.volume = .45;
let cargaI = -1, cargaT = null;
function siguienteCarga() {
  if (estado !== 'carga') return;
  cargaI++;
  if (cargaI >= CARGAS.length) return irMenu();
  const [n, txt, est] = CARGAS[cargaI], c = $('carga');
  c.classList.add('fuera');
  setTimeout(() => {
    $('carga-fondo').src = 'img/fondo-' + n + '.jpg';
    $('carga-pj').src = 'img/pj-' + n + '.webp';
    $('carga-txt').textContent = txt;
    $('carga-nivel').innerHTML = '★'.repeat(est).split('').map(s => '<b>' + s + '</b>').join('') + '★'.repeat(5 - est);
    c.className = 'mov' + (cargaI % 4) + (n === 'saxo' || n === 'pablo' ? ' ancho' : '');
    void c.offsetWidth; c.classList.add('anima');
  }, 350);
  $('carga-barra').style.width = ((cargaI + 1) / CARGAS.length * 100) + '%';
  cargaT = setTimeout(siguienteCarga, 4600);
}
function empezarArranque() {
  estado = 'logo';
  setTimeout(() => {
    $('arranque').classList.add('oculto');
    estado = 'carga'; $('carga').classList.remove('oculto'); siguienteCarga();
  }, 1500);
}
// El navegador no deja sonar nada hasta el primer toque
function activarSonido() {
  audioOn();
  if (estado === 'carga' && musicaIntro.paused) musicaIntro.play().catch(() => {});
  $('sonido').classList.add('oculto');
}
$('carga').addEventListener('pointerdown', e => { e.preventDefault(); activarSonido(); });
$('saltar').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audioOn(); irMenu(); });

// ---------- Menú y partida guardada ----------
const CLAVE = 'gtr-raul-partida';
const leerPartida = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } };
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ hechas, dinero })); } catch (e) {} }
function irMenu() {
  if (estado === 'menu') return;
  clearTimeout(cargaT); estado = 'menu';
  $('carga').classList.add('oculto'); $('arranque').classList.add('oculto'); $('menu').classList.remove('oculto');
  const g = leerPartida();
  $('m-seguir').classList.toggle('oculto', !g);
  $('m-borrar').classList.toggle('oculto', !g);
  if (g) $('m-seguir').innerHTML = 'Continuar<small>' + ((g.hechas.max ? 1 : 0) + (g.hechas.adri ? 1 : 0)) + '/2 misiones · $' + (g.dinero || 0).toLocaleString('es-ES') + '</small>';
  $('m-borrar').textContent = 'Borrar partida';
}
function jugar(guardada) {
  audioOn();
  hechas.max = !!(guardada && guardada.hechas.max); hechas.adri = !!(guardada && guardada.hechas.adri);
  dinero = guardada ? guardada.dinero || 0 : 0;
  estrellas = 0; calor = 0; mision = null; crearMundo();
  $('menu').classList.add('oculto');
  musicaIntro.pause();
  musica.currentTime = 0; musica.play().catch(() => {});
  estado = 'juego';
  if (!guardada) hablar({ fondo: 'raul' }, [['raul', 'Hoy es mi cumpleaños. Y aún queda trabajo.'], ['raul', 'Max me espera en el hangar. Adri, en la cárcel. Luego, a casa.']]);
  else avisar(objetivoLibre(), 3);
}
$('m-nueva').addEventListener('pointerdown', e => { e.preventDefault(); localStorage.removeItem(CLAVE); jugar(null); });
$('m-seguir').addEventListener('pointerdown', e => { e.preventDefault(); jugar(leerPartida()); });
$('m-borrar').addEventListener('pointerdown', e => {
  e.preventDefault();
  const b = $('m-borrar');
  if (b.dataset.seguro) { localStorage.removeItem(CLAVE); delete b.dataset.seguro; irMenuOtraVez(); }
  else { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; }
});
function irMenuOtraVez() { estado = ''; irMenu(); }
$('final').addEventListener('pointerdown', e => { e.preventDefault(); if (estado === 'final') { musica.pause(); estado = ''; $('final').classList.add('oculto'); irMenu(); } });

// ---------- Bucle ----------
let ultimo = performance.now();
function sonidos() {
  if (!AC) return;
  const c = jugador.coche, now = AC.currentTime;
  const v = c ? Math.abs(c.vel) : 0;
  motor.g.gain.setTargetAtTime(c && estado === 'juego' ? .06 + v / 440 * .04 : 0, now, .12);
  motor.o1.frequency.setTargetAtTime(36 + v * .13, now, .15);
  motor.o2.frequency.setTargetAtTime(18 + v * .065, now, .15);
  motor.fl.frequency.setTargetAtTime(180 + v * 1.6, now, .15);
  const p = jugador.coche || jugador;
  const polis = coches.filter(k => k.tipo === 'poli' && k.ia === 'poli');
  const d = polis.length ? Math.min(...polis.map(k => dist(k, p))) : 1e9;
  const vol = estrellas > 0 && estado === 'juego' ? Math.max(0, 1 - d / 900) * .035 : 0;
  sirena.g.gain.setTargetAtTime(vol, now, .1);
  sirena.o.frequency.setTargetAtTime(Math.floor(performance.now() / 420) % 2 ? 640 : 860, now, .03);
  musica.volume = enDialogo() ? .09 : .16;
}
function bucle(ahora) {
  const dt = Math.min(.05, (ahora - ultimo) / 1000); ultimo = ahora;
  if (estado === 'logo' || estado === 'carga' || estado === 'menu' || estado === '') {
    // el arranque y el menú van por eventos
  } else if (estado === 'detenido' || estado === 'muerto') {
    if (pulso.a) { $(estado).classList.add('oculto'); estado = 'juego'; estrellas = 0; calor = 0; perdido = 0; dinero = Math.max(0, dinero - 1000); colocarInicio(); }
  } else if (estado === 'final') {
    if (pulso.a) { musica.pause(); estado = ''; $('final').classList.add('oculto'); irMenu(); }
  } else if (enDialogo()) {
    if (pulso.a) siguienteLinea();
  } else {
    actualizarJugador(dt);
    coches.forEach(c => { if (c.ia && c !== jugador.coche) conducirIA(c, dt); });
    chocarCoches(); moverBalas(dt); moverPeatones(dt); ajustarPolicia(dt); revisarDetencion(dt); revisarMision(dt);
    manchas.forEach(m => m.t -= dt); manchas = manchas.filter(m => m.t > 0);
  }
  if (avisoT > 0) { avisoT -= dt; if (avisoT <= 0) $('aviso').classList.remove('ver'); }
  actualizarCamara(dt); dibujar(ahora / 1000, dt); pintarHud(); sonidos();
  pulso.a = pulso.b = false;
  requestAnimationFrame(bucle);
}

// ---------- Arranque ----------
ajustar(); crearMundo();
cam.x = jugador.x; cam.y = jugador.y; cam.z = W / 500;
let pendientes = Object.values(IMG).filter(im => !lista(im)).length;
Object.values(IMG).forEach(im => { if (!lista(im)) { im.onload = im.onerror = () => { if (--pendientes <= 0) pintarSuelo(); }; } });
pintarSuelo();
requestAnimationFrame(bucle);
empezarArranque();
