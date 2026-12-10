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
// Edificios: el interior de cada manzana (la corona es acera)
const LUGARES = {};
const NOMBRES = { '0,0': 'casa', '2,0': 'compro', '2,2': 'hangar', '0,3': 'carcel', '1,3': 'tacos' };
const edificios = [];
BX.forEach(([x0, x1], i) => BY.forEach(([y0, y1], j) => {
  const id = NOMBRES[i + ',' + j] || ((i + j) % 2 ? 'techo-a' : 'techo-b');
  for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) mapa[y][x] = EDIF;
  const e = { id, x: (x0 + 1) * T, y: (y0 + 1) * T, w: (x1 - x0 - 1) * T, h: (y1 - y0 - 1) * T };
  edificios.push(e);
  // Punto de encuentro: acera de abajo, en el centro
  LUGARES[id] = { x: (x0 + x1 + 1) * T / 2, y: (y1 + 0.5) * T };
}));
const NOMBRE_LUGAR = { casa: 'casa de Raúl', compro: 'Compro Oro', hangar: 'el hangar', carcel: 'la cárcel', tacos: 'Tacos Bili' };

const tile = (px, py) => {
  const x = Math.floor(px / T), y = Math.floor(py / T);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return EDIF;
  return mapa[y][x];
};
const solido = (px, py) => { const t = tile(px, py); return t === EDIF || t === MAR; };

// Cruces de calles: grafo para el tráfico y la policía
const nodos = [];
VR.forEach((c, i) => HR.forEach((r, j) => nodos.push({ i, j, x: (c + 1) * T, y: (r + 1) * T })));
const nodo = (i, j) => nodos.find(n => n.i === i && n.j === j);
nodos.forEach(n => {
  n.vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([di, dj]) => nodo(n.i + di, n.j + dj)).filter(Boolean);
});

// Palmeras
const palmeras = [];
BX.forEach(([x0, x1]) => BY.forEach(([y0, y1]) => {
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => palmeras.push({ x: (x + .5) * T, y: (y + .5) * T }));
}));
for (let y = 1; y < ROWS - 1; y += 3) palmeras.push({ x: 29.6 * T, y: (y + .5) * T });

// ---------- Recursos ----------
const IMG = {};
['coche-saxo', 'coche-poli', 'coche-rojo', 'coche-azul', 'palmera', 'techo-carcel', 'techo-hangar', 'techo-compro',
 'techo-tacos', 'techo-casa', 'techo-a', 'techo-b', 'cara-raul', 'cara-max', 'cara-adri'].forEach(n => {
  const im = new Image(); im.src = 'img/' + n + '.png'; IMG[n] = im;
});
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

// Suelo pre-pintado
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
  // Orilla
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(31 * T - 4, 0, 6, ROWS * T);
  // Líneas de carril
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
  // Pasos de cebra
  g.fillStyle = 'rgba(255,255,255,.6)';
  VR.forEach(c => HR.forEach(r => {
    for (let k = 0; k < 5; k++) {
      if (r > 2) g.fillRect(c * T + 6 + k * 25, r * T - 20, 14, 16);
      if (r < HR[HR.length - 1]) g.fillRect(c * T + 6 + k * 25, (r + 2) * T + 4, 14, 16);
    }
  }));
  // Edificios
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
const CAR_L = 60, CAR_A = 32;

function nuevoCoche(tipo, x, y, ang, ia) {
  return { tipo, x, y, ang, vel: 0, ia, destino: null, atasco: 0, choque: 0 };
}
const jugador = { x: 0, y: 0, ang: Math.PI, coche: null, paso: 0 };
let coches = [], peatones = [];
let estrellas = 0, perdido = 0, dinero = 0;

function colocarInicio() {
  const c = LUGARES.casa;
  jugador.x = c.x; jugador.y = c.y + 4; jugador.coche = null; jugador.ang = Math.PI;
  coches = coches.filter(k => k.tipo !== 'poli');
  if (!coches.some(k => k.tipo === 'saxo')) coches.push(nuevoCoche('saxo', c.x + 70, c.y + 86, Math.PI / 2, null));
}

function crearMundo() {
  coches = []; peatones = [];
  colocarInicio();
  const tipos = ['rojo', 'azul', 'rojo', 'azul', 'rojo', 'azul', 'rojo'];
  tipos.forEach((t, k) => {
    const n = nodos[(k * 7 + 3) % nodos.length];
    const c = nuevoCoche(t, n.x, n.y, 0, 'trafico');
    c.desde = n; c.destino = n.vec[Math.floor(Math.random() * n.vec.length)];
    coches.push(c);
  });
  for (let k = 0; k < 14; k++) {
    let x, y;
    do { x = rnd(1, COLS - 4) * T; y = rnd(1, ROWS - 1) * T; } while (tile(x, y) !== ACERA && tile(x, y) !== PASEO);
    peatones.push({ x, y, ang: rnd(0, 6.28), t: rnd(0, 3), caido: 0, color: ['#e85d75', '#5db7e8', '#f0c04a', '#7bd37b', '#b27be0'][k % 5] });
  }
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
let AC = null, motor = null, sirena = null;
function audioOn() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const mk = (tipo, f) => {
    const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter();
    o.type = tipo; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 900; g.gain.value = 0;
    o.connect(fl); fl.connect(g); g.connect(AC.destination); o.start(); return { o, g };
  };
  motor = mk('sawtooth', 55); sirena = mk('square', 700);
}
function tono(frecs, dur = .12, tipo = 'square', vol = .08) {
  if (!AC) return;
  frecs.forEach((f, i) => {
    const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + i * dur;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur * .95);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur);
  });
}
function claxon() { tono([392], .25, 'square', .07); tono([494], .25, 'square', .05); }

// ---------- HUD ----------
const $ = id => document.getElementById(id);
let avisoT = 0;
function avisar(txt, s = 2.2) { $('aviso').textContent = txt; $('aviso').classList.add('ver'); avisoT = s; }
function pintarHud() {
  $('dinero').textContent = '$' + dinero.toLocaleString('es-ES');
  $('estrellas').innerHTML = '<b>' + '★'.repeat(estrellas) + '</b>' + '★'.repeat(5 - estrellas);
  $('estrellas').classList.toggle('parpadeo', estrellas > 0 && perdido > 3);
  $('objetivo').textContent = mision ? mision.texto : objetivoLibre();
  $('crono').textContent = mision && mision.tiempo != null ? Math.max(0, Math.ceil(mision.tiempo)) : '';
}

// ---------- Diálogos ----------
const CARAS = { raul: 'cara-raul', max: 'cara-max', adri: 'cara-adri' };
const NOMBRE = { raul: 'Raúl', max: 'Max', adri: 'Adri' };
let dialogo = [], alAcabar = null;
function hablar(lineas, fin) { dialogo = lineas.slice(); alAcabar = fin || null; siguienteLinea(); }
function siguienteLinea() {
  const l = dialogo.shift();
  if (!l) { $('dialogo').classList.add('oculto'); const f = alAcabar; alAcabar = null; if (f) f(); return; }
  $('dialogo').classList.remove('oculto');
  $('dlg-cara').src = 'img/' + CARAS[l[0]] + '.png';
  $('dlg-nombre').textContent = NOMBRE[l[0]];
  $('dlg-texto').textContent = l[1];
}
const enDialogo = () => !$('dialogo').classList.contains('oculto');

// ---------- Misiones ----------
const hechas = { max: false, adri: false };
let mision = null;   // { id, paso, texto, tiempo, destino }
let estado = 'titulo';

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

function empezarMax() {
  hablar([
    ['max', 'Llegas tarde. En el Compro Oro hay un sobre a mi nombre.'],
    ['max', 'Lo quiero aquí en 35 segundos. Ni uno más.'],
    ['raul', 'Dame las llaves.'],
    ['max', 'Coge el coche que quieras. Pero corre.'],
  ], () => {
    mision = { id: 'max', paso: 1, texto: 'Recoge el sobre en el Compro Oro', tiempo: 35, destino: { ...LUGARES.compro } };
    avisar('¡Al Compro Oro!');
  });
}
function empezarAdri() {
  if (!jugador.coche) { avisar('Necesitas un coche'); return; }
  hablar([
    ['adri', 'Has tardado. Arranca, que ya han visto el agujero.'],
    ['raul', 'Agárrate.'],
    ['adri', 'Quítate a la poli de encima y déjame en el Tacos Bili.'],
  ], () => {
    mision = { id: 'adri', paso: 1, texto: 'Despista a la policía', tiempo: null, destino: null };
    subirEstrellas(3, true);
    tono([880, 660, 880, 660], .18);
  });
}
function fallarMision(motivo) {
  if (!mision) return;
  mision = null; avisar(motivo || 'Misión fallida', 2.5); tono([300, 220, 160], .2, 'sawtooth');
}
function completar(id, pasta, lineas) {
  mision = null; hechas[id] = true; dinero += pasta;
  hablar(lineas, () => { avisar('Misión completada  +$' + pasta.toLocaleString('es-ES'), 3); tono([523, 659, 784, 1046], .13); });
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
      avisar('Sobre recogido'); tono([660, 880], .1);
    } else if (mision.paso === 2 && dist(p, mision.destino) < 70) {
      completar('max', 5000, [
        ['max', 'Justo a tiempo. Está todo, lo he contado dos veces.'],
        ['max', 'La segunda delante de ti, para que lo veas.'],
      ]);
    }
  } else if (mision.id === 'adri') {
    if (!jugador.coche) return fallarMision('Has dejado tirado a Adri');
    if (mision.paso === 1 && estrellas === 0) {
      mision.paso = 2; mision.texto = 'Deja a Adri en el Tacos Bili'; mision.destino = { ...LUGARES.tacos };
      avisar('Policía despistada');
    } else if (mision.paso === 2 && dist(p, mision.destino) < 80) {
      completar('adri', 10000, [
        ['adri', 'Libre. Y con hambre.'],
        ['adri', 'Te debo una, Raúl. Y hoy es tu día.'],
      ]);
    }
  }
}
function terminarJuego() {
  hablar([['raul', 'Ya estamos todos. Hoy no se trabaja más.']], () => {
    estado = 'final';
    $('final-resumen').textContent = 'Misiones 2/2 · $' + dinero.toLocaleString('es-ES');
    $('final').classList.remove('oculto');
    tono([523, 659, 784, 1046, 784, 1046], .16, 'triangle', .1);
  });
}

// ---------- Policía ----------
function subirEstrellas(n, fijar) {
  const antes = estrellas;
  estrellas = fijar ? Math.max(estrellas, n) : Math.min(5, estrellas + n);
  if (estrellas > antes) perdido = 0;
}
function ajustarPolicia(dt) {
  const polis = coches.filter(c => c.tipo === 'poli');
  const quiero = estrellas === 0 ? 0 : Math.min(4, estrellas + 1);
  if (polis.length < quiero) {
    const p = jugador.coche || jugador;
    const lejos = nodos.filter(n => { const d = dist(n, p); return d > 650 && d < 1500; });
    if (lejos.length) {
      const n = lejos[Math.floor(Math.random() * lejos.length)];
      const c = nuevoCoche('poli', n.x, n.y, 0, 'poli'); c.desde = n; c.destino = n;
      coches.push(c);
    }
  }
  if (estrellas === 0) {
    const p = jugador.coche || jugador;
    coches = coches.filter(c => c.tipo !== 'poli' || dist(c, p) < 700 || c === jugador.coche);
  }
  // ¿Te están viendo?
  const p = jugador.coche || jugador;
  const cerca = polis.some(c => c !== jugador.coche && dist(c, p) < 430);
  if (estrellas > 0) {
    if (cerca) perdido = 0; else perdido += dt;
    if (perdido > 7) { estrellas--; perdido = 0; if (estrellas === 0) tono([660, 880], .1); }
  }
}
let detencion = 0;
function revisarDetencion(dt) {
  if (estrellas === 0) { detencion = 0; return; }
  const p = jugador.coche || jugador;
  const polis = coches.filter(c => c.tipo === 'poli' && c !== jugador.coche);
  const pegado = polis.some(c => dist(c, p) < (jugador.coche ? 72 : 44));
  if (pegado && (!jugador.coche || Math.abs(jugador.coche.vel) < 45)) detencion += dt; else detencion = Math.max(0, detencion - dt);
  if (detencion > (jugador.coche ? 1.6 : .4)) {
    detencion = 0; estado = 'detenido'; $('detenido').classList.remove('oculto');
    tono([200, 150, 100], .25, 'sawtooth'); fallarMision('');
  }
}

// ---------- Física ----------
function esquinas(c, x, y, ang) {
  const s = Math.sin(ang), co = Math.cos(ang), hl = CAR_L / 2 - 4, ha = CAR_A / 2 - 3;
  return [[-ha, -hl], [ha, -hl], [-ha, hl], [ha, hl], [0, -hl]].map(([a, b]) => [x + a * co - b * s, y + a * s + b * co]);
}
function moverCoche(c, acel, giro, dt) {
  const MAX = c.tipo === 'poli' ? 400 : 430;
  if (acel > 0) c.vel += (c.vel < 0 ? 900 : 520) * dt;
  else if (acel < 0) c.vel -= (c.vel > 0 ? 900 : 300) * dt;
  else c.vel -= c.vel * Math.min(1, 1.6 * dt);
  c.vel = Math.max(-170, Math.min(MAX, c.vel));
  const f = Math.min(1, Math.abs(c.vel) / 160) * Math.sign(c.vel);
  const nang = c.ang + giro * 2.9 * f * dt;
  const nx = c.x + Math.sin(nang) * c.vel * dt, ny = c.y - Math.cos(nang) * c.vel * dt;
  if (esquinas(c, nx, ny, nang).some(([x, y]) => solido(x, y))) {
    if (Math.abs(c.vel) > 220 && c === jugador.coche) tono([90], .12, 'sawtooth', .1);
    c.vel *= -.3; c.choque = .3;
    if (!esquinas(c, c.x, c.y, nang).some(([x, y]) => solido(x, y))) c.ang = nang;
  } else { c.x = nx; c.y = ny; c.ang = nang; }
}
const angA = (dx, dy) => Math.atan2(dx, -dy);
function difAng(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

function conducirIA(c, dt) {
  const p = jugador.coche || jugador;
  if (c.tipo === 'poli') {
    let objetivo;
    if (dist(c, p) < 260) objetivo = p;
    else {
      if (!c.destino || dist(c, c.destino) < 60) {
        const base = c.destino || nodos[0];
        c.destino = base.vec.reduce((m, n) => dist(n, p) < dist(m, p) ? n : m, base.vec[0]);
      }
      objetivo = c.destino;
    }
    const d = difAng(c.ang, angA(objetivo.x - c.x, objetivo.y - c.y));
    if (c.atasco > 0) { c.atasco -= dt; moverCoche(c, -1, -Math.sign(d), dt); return; }
    const antes = { x: c.x, y: c.y };
    moverCoche(c, Math.abs(d) > 1.6 && Math.abs(c.vel) > 150 ? 0 : 1, Math.max(-1, Math.min(1, d * 2)), dt);
    if (Math.hypot(c.x - antes.x, c.y - antes.y) < 20 * dt) { c.quieto = (c.quieto || 0) + dt; if (c.quieto > .7) { c.atasco = .8; c.quieto = 0; } }
    else c.quieto = 0;
    if (estrellas > 0 && AC) c.sirena = true;
    return;
  }
  // Tráfico: de cruce en cruce por su carril (a la derecha)
  if (!c.destino) return moverCoche(c, -1, 0, dt);
  const dx = c.destino.x - c.desde.x, dy = c.destino.y - c.desde.y, l = Math.hypot(dx, dy) || 1;
  const ox = -dy / l * 32, oy = dx / l * 32;   // desplazamiento a la derecha
  const tx = c.destino.x + ox, ty = c.destino.y + oy;
  if (Math.hypot(tx - c.x, ty - c.y) < 40) {
    const op = c.destino.vec.filter(n => n !== c.desde);
    c.desde = c.destino; c.destino = op[Math.floor(Math.random() * op.length)] || c.desde.vec[0];
    return;
  }
  const d = difAng(c.ang, angA(tx - c.x, ty - c.y));
  const delante = [...coches, jugador].some(o => o !== c && o !== jugador.coche && (o === jugador ? !jugador.coche : true) &&
    dist(o, c) < 90 && Math.abs(difAng(c.ang, angA(o.x - c.x, o.y - c.y))) < .5) ||
    (jugador.coche && dist(jugador.coche, c) < 90 && Math.abs(difAng(c.ang, angA(jugador.coche.x - c.x, jugador.coche.y - c.y))) < .5);
  const lento = Math.abs(d) > .5;
  if (delante) moverCoche(c, -1, 0, dt);
  else { const objetivoV = lento ? 120 : 230; moverCoche(c, c.vel < objetivoV ? 1 : 0, Math.max(-1, Math.min(1, d * 2.5)), dt); }
}

function chocarCoches() {
  for (let i = 0; i < coches.length; i++) for (let j = i + 1; j < coches.length; j++) {
    const a = coches[i], b = coches[j], d = dist(a, b);
    if (d < 44 && d > 0) {
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, emp = (44 - d) / 2;
      const ok = (c, s) => !esquinas(c, c.x + nx * emp * s, c.y + ny * emp * s, c.ang).some(([x, y]) => solido(x, y));
      if (ok(a, -1)) { a.x -= nx * emp; a.y -= ny * emp; }
      if (ok(b, 1)) { b.x += nx * emp; b.y += ny * emp; }
      const fuerte = Math.abs(a.vel) + Math.abs(b.vel) > 300;
      a.vel *= .5; b.vel *= .5;
      if (fuerte && (a === jugador.coche || b === jugador.coche)) {
        tono([80], .15, 'sawtooth', .12);
        if ((a.tipo === 'poli' && b === jugador.coche) || (b.tipo === 'poli' && a === jugador.coche)) { if (estrellas < 2) subirEstrellas(1); }
      }
    }
  }
}

function moverPeatones(dt) {
  const p = jugador.coche;
  peatones.forEach(h => {
    if (h.caido > 0) { h.caido -= dt; return; }
    h.t -= dt;
    if (h.t < 0) { h.ang = rnd(0, 6.28); h.t = rnd(1.5, 4); }
    const v = h.huye ? 120 : 38;
    const nx = h.x + Math.sin(h.ang) * v * dt, ny = h.y - Math.cos(h.ang) * v * dt;
    const t = tile(nx, ny);
    if (t === ACERA || t === PASEO || (h.huye && t === CALLE)) { h.x = nx; h.y = ny; } else { h.ang += Math.PI * rnd(.6, 1.4); }
    if (h.huye) { h.huye -= dt; if (h.huye < 0) h.huye = 0; }
    for (const c of coches) {
      if (Math.abs(c.vel) > 110 && dist(c, h) < 30) {
        h.caido = 6; if (c === p) { tono([140, 90], .1, 'square', .08); if (estrellas < 2) subirEstrellas(1); }
      }
    }
  });
}

// ---------- Jugador ----------
function actualizarJugador(dt) {
  const ejeX = (tecla.r ? 1 : 0) - (tecla.l ? 1 : 0), ejeY = (tecla.d ? 1 : 0) - (tecla.u ? 1 : 0);
  if (jugador.coche) {
    const c = jugador.coche;
    moverCoche(c, ejeY < 0 ? 1 : ejeY > 0 ? -1 : 0, ejeX, dt);
    jugador.x = c.x; jugador.y = c.y;
    if (pulso.b) claxon();
    if (pulso.a && Math.abs(c.vel) < 80) bajarCoche();
  } else {
    if (ejeX || ejeY) {
      const l = Math.hypot(ejeX, ejeY), v = 150;
      const nx = jugador.x + ejeX / l * v * dt, ny = jugador.y + ejeY / l * v * dt;
      if (!solido(nx, jugador.y)) jugador.x = nx;
      if (!solido(jugador.x, ny)) jugador.y = ny;
      jugador.ang = angA(ejeX, ejeY); jugador.paso += dt * 10;
    }
    if (pulso.a) subirCoche();
  }
}
function subirCoche() {
  let mejor = null, md = 75;
  coches.forEach(c => { const d = dist(c, jugador); if (d < md) { md = d; mejor = c; } });
  if (!mejor) return;
  if (mejor.ia === 'trafico') {
    peatones.push({ x: mejor.x - 40, y: mejor.y, ang: rnd(0, 6.28), t: 2, caido: 0, huye: 4, color: '#ddd' });
    if (estrellas < 1 && Math.random() < .35) subirEstrellas(1);
  }
  if (mejor.tipo === 'poli') subirEstrellas(2);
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
  const visW = jugador.coche ? 560 + Math.abs(jugador.coche.vel) * .35 : 470;
  cam.z += ((W / visW) - cam.z) * Math.min(1, 3 * dt);
  // Que no se vea fuera del mapa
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
    ctx.fillStyle = 'rgba(40,60,90,.8)'; ctx.fillRect(-CAR_A / 2 + 4, -CAR_L / 2 + 12, CAR_A - 8, 12);
  }
  if (c.tipo === 'poli' && estrellas > 0) {
    const on = Math.floor(performance.now() / 180) % 2;
    ctx.fillStyle = on ? '#3b7bff' : '#ff3b3b'; ctx.fillRect(-10, -4, 9, 7);
    ctx.fillStyle = on ? '#ff3b3b' : '#3b7bff'; ctx.fillRect(1, -4, 9, 7);
  }
  ctx.restore();
}
function dibujarPersona(x, y, ang, color, pelo, paso, caido) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (caido) { ctx.rotate(1.3); ctx.scale(1.25, .8); }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(3, 4, 13, 9, 0, 0, 7); ctx.fill();
  const pie = caido ? 0 : Math.sin(paso) * 5;
  ctx.fillStyle = '#222'; ctx.fillRect(-7, -3 + pie, 5, 8); ctx.fillRect(2, -3 - pie, 5, 8);
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0b08a'; ctx.beginPath(); ctx.arc(0, -1, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = pelo; ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI); ctx.fill();
  ctx.restore();
}
function dibujarMarcador(m, t) {
  const r = 26 + Math.sin(t * 5) * 4;
  ctx.fillStyle = 'rgba(236,47,140,.28)'; ctx.beginPath(); ctx.arc(m.x, m.y, r + 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ec2f8c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, 7); ctx.stroke();
  const im = m.quien && IMG[CARAS[m.quien]];
  if (lista(im)) {
    ctx.save(); ctx.beginPath(); ctx.arc(m.x, m.y - 48, 20, 0, 7); ctx.clip();
    ctx.drawImage(im, m.x - 20, m.y - 68, 40, 40); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.x, m.y - 48, 20, 0, 7); ctx.stroke();
  }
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
function dibujar(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#4fa3c7'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  ctx.drawImage(suelo, 0, 0);
  if (estado === 'juego') marcadores().forEach(m => dibujarMarcador(m, t));
  peatones.forEach(h => dibujarPersona(h.x, h.y, h.ang, h.color, '#3a2a1e', h.t * 8, h.caido > 0));
  coches.forEach(dibujarCoche);
  if (!jugador.coche) dibujarPersona(jugador.x, jugador.y, jugador.ang, '#4fb3e8', '#3b2414', jugador.paso, false);
  const pal = IMG.palmera;
  palmeras.forEach(p => {
    if (Math.abs(p.x - cam.x) > W / cam.z || Math.abs(p.y - cam.y) > H / cam.z) return;
    if (lista(pal)) ctx.drawImage(pal, p.x - 46, p.y - 46, 92, 92);
    else { ctx.fillStyle = '#3f8f4a'; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7); ctx.fill(); }
  });
  ctx.restore();
  if (estado === 'juego') marcadores().forEach(dibujarFlecha);
}

// ---------- Bucle ----------
let ultimo = performance.now();
function sonidoMotor() {
  if (!AC) return;
  const c = jugador.coche;
  motor.g.gain.setTargetAtTime(c ? .035 : 0, AC.currentTime, .1);
  if (c) motor.o.frequency.setTargetAtTime(45 + Math.abs(c.vel) * .22, AC.currentTime, .08);
  const p = jugador.coche || jugador;
  const polis = coches.filter(k => k.tipo === 'poli' && k !== jugador.coche);
  const d = polis.length ? Math.min(...polis.map(k => dist(k, p))) : 1e9;
  const vol = estrellas > 0 && estado === 'juego' ? Math.max(0, 1 - d / 900) * .03 : 0;
  sirena.g.gain.setTargetAtTime(vol, AC.currentTime, .1);
  sirena.o.frequency.setValueAtTime(Math.floor(performance.now() / 420) % 2 ? 640 : 860, AC.currentTime);
}
function bucle(ahora) {
  const dt = Math.min(.05, (ahora - ultimo) / 1000); ultimo = ahora;
  if (estado === 'titulo') {
    if (pulso.a) { estado = 'juego'; $('titulo').classList.add('oculto'); hablar([['raul', 'Hoy es mi cumpleaños. Y aún queda trabajo.'], ['raul', 'Max y Adri me esperan. Luego, a casa.']]); }
  } else if (estado === 'detenido') {
    if (pulso.a) { estado = 'juego'; $('detenido').classList.add('oculto'); estrellas = 0; perdido = 0; dinero = Math.max(0, dinero - 1000); colocarInicio(); }
  } else if (estado === 'final') {
    if (pulso.a) location.reload();
  } else if (enDialogo()) {
    if (pulso.a) siguienteLinea();
  } else {
    actualizarJugador(dt);
    coches.forEach(c => { if (c.ia && c !== jugador.coche) conducirIA(c, dt); });
    chocarCoches(); moverPeatones(dt); ajustarPolicia(dt); revisarDetencion(dt); revisarMision(dt);
  }
  if (avisoT > 0) { avisoT -= dt; if (avisoT <= 0) $('aviso').classList.remove('ver'); }
  actualizarCamara(dt); dibujar(ahora / 1000); pintarHud(); sonidoMotor();
  pulso.a = pulso.b = false;
  requestAnimationFrame(bucle);
}

// ---------- Arranque ----------
ajustar(); crearMundo();
cam.x = jugador.x; cam.y = jugador.y; cam.z = W / 470;
let pendientes = Object.values(IMG).filter(im => !lista(im)).length;
const repintar = () => pintarSuelo();
Object.values(IMG).forEach(im => { if (!lista(im)) { im.onload = im.onerror = () => { if (--pendientes <= 0) repintar(); }; } });
pintarSuelo();
requestAnimationFrame(bucle);
