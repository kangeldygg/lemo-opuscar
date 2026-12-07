// Қобыланды — 80s cel reference frames (?f=forge | ridge)
import { canvas, W, H, TAU, cel, line, path, poly, airbrush, vgrad, mix, rgba, rng, LWK } from './cel.js';
import { makePost } from './post.js';
import { kzHead } from './head80.js';
import { PAL } from './pal.js';
const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const at = (x, y, s, fn, flip = 1) => { for (const c of [g]) { c.save(); c.translate(x, y); c.scale(s * flip, s); } fn(); g.restore(); };

// ---------- painted forge plate (colour + emissive)
function forgePlate() {
  vgrad(g, 0, 0, W, H, [[0, '#1a0f0c'], [.55, '#3a2016'], [1, '#22140e']]);
  airbrush(g, 1000, 470, 760, 520, '#a2481e', .55, .9); airbrush(g, 1000, 520, 360, 260, '#ff9a40', .45, .9);
  // timber posts and a clay wall with painted plaster cracks
  for (const [x, w] of [[120, 70], [1760, 80]]) { vgrad(g, x, 0, w, H, [[0, '#24140c'], [1, '#120a06']]); g.fillStyle = 'rgba(255,150,70,.12)'; g.fillRect(x + w - 10, 0, 10, H); }
  vgrad(g, 0, 60, W, 34, [[0, '#2a1810'], [1, '#160c08']]);
  const R = rng(4); g.strokeStyle = 'rgba(20,10,6,.5)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { let x = R() * W, y = 120 + R() * 600; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - .5) * 60; y += R() * 40; g.lineTo(x, y); } g.stroke(); }
  // hearth in the back (glowing mouth on the emissive plate)
  g.fillStyle = '#2a1a12'; g.beginPath(); g.moveTo(860, 300); g.lineTo(1140, 300); g.lineTo(1190, 470); g.lineTo(810, 470); g.closePath(); g.fill();
  g.fillStyle = '#4a2a1a'; g.fillRect(800, 470, 400, 330);
  g.fillStyle = '#ffb050'; g.beginPath(); g.ellipse(1000, 600, 130, 70, 0, 0, TAU); g.fill();
  e.fillStyle = '#ff7a20'; e.beginPath(); e.ellipse(1000, 600, 150, 86, 0, 0, TAU); e.fill(); airbrush(e, 1000, 590, 300, 200, '#ff5a10', .5, 1);
  for (let i = 0; i < 9; i++) { const x = 900 + i * 25, h = 40 + 40 * Math.abs(Math.sin(i * 1.7)); for (const [c, col] of [[g, '#fff2b0'], [e, '#ffd070']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 14, 650); c.quadraticCurveTo(x - 6, 640 - h * .5, x + 2, 640 - h); c.quadraticCurveTo(x + 6, 640 - h * .4, x + 14, 650); c.fill(); } }
  // the saber and the dombra on the wall (plant)
  g.save(); g.translate(1460, 250); g.rotate(-.05);
  cel(g, [[0, -6], [220, -14], [300, 6], [222, 4], [0, 8]], { f: '#7a6e64', s: '#4a4038', l: '#1a120c', h: '#e8c890', hi: [[[20, -4], [220, -10], [222, -6], [20, 0]]] });
  cel(g, poly([[-46, -10], [0, -10], [0, 12], [-46, 12]]), { f: '#4a2a18', l: '#1a0c06' }); g.restore();
  g.save(); g.translate(1640, 520); cel(g, [[-8, -260], [8, -260], [10, -60], [44, 0], [40, 60], [0, 90], [-40, 60], [-44, 0], [-10, -60]], { f: '#5a3a22', s: '#3a2214', so: [8, 0], l: '#1a0c06', h: '#c08050', hi: [[[-30, 0], [-36, 40], [-26, 50]]] }); g.restore();
  // dark floor
  vgrad(g, 0, 820, W, 260, [[0, '#2a1a12'], [1, '#120a06']]);
}
// ---------- Тоқтарбай: waist-up, 3/4 to the right, hammer raised
function father(P, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const L = [1, -.2];
  // raised arm (behind the head): upper arm, forearm, hammer
  cel(g, [[60, 150], [110, 120], [150, 20], [150, -80], [118, -90], [104, 0], [60, 90]], { ...P.skin, so: [12, -2], lw: 2.2 });
  cel(g, poly([[118, -100], [150, -100], [168, -320], [140, -320]]), { ...P.wood, so: [4, 0], lw: 2.2 });
  cel(g, poly([[96, -380], [214, -360], [206, -300], [88, -318]]), { ...P.steel, so: [8, 0], ho: [-3, 2], lw: 2.6 });
  cel(g, [[110, -130], [154, -136], [164, -94], [146, -70], [114, -74]], { ...P.skin, so: [6, 0], lw: 2.2 });
  // torso: shirt + apron, a wide trapezoid
  cel(g, [[-220, 600], [-230, 300], [-190, 170], [-80, 120], [70, 120], [170, 170], [210, 300], [200, 600]], { ...P.shirt, so: [30, -6], lw: 2.6, sh: [[[-230, 300], [-150, 330], [-160, 600], [-220, 600]]] });
  cel(g, [[-120, 600], [-110, 300], [-60, 200], [80, 200], [120, 300], [130, 600]], { ...P.apron, so: [24, 0], lw: 2.6, hi: [[[100, 300], [118, 300], [124, 600], [108, 600]]] });
  line(g, [[-60, 200], [-110, 130]], P.apron.l, 5); line(g, [[80, 200], [100, 130]], P.apron.l, 5);
  // near arm, low, with tongs going to the anvil
  cel(g, [[-200, 200], [-240, 300], [-210, 420], [-120, 470], [-40, 470], [-40, 430], [-130, 400], [-160, 300]], { ...P.skin, so: [14, -4], lw: 2.4 });
  cel(g, [[-60, 420], [-14, 410], [4, 450], [-20, 480], [-60, 476]], { ...P.skin, so: [6, 0], lw: 2.2 });
  line(g, [[-10, 446], [300, 560]], P.steel.l, 9); line(g, [[-10, 440], [300, 552]], P.steel.h, 2);
  g.translate(10, -30); g.scale(1.5, 1.5);
  kzHead(g, P, { view: 'q', expr: 'determined', beard: true, taqiya: true, singed: true, light: L, rim: '#ffb060', narrow: .7, browW: 2.2, E: { mouth: 'set' } });
  g.restore();
}
// ---------- the boy: waist-up, 3/4 to the left (mirrored), sweating at the bellows
function boy(P, x, y, s) {
  g.save(); g.translate(x, y); g.scale(-s, s);
  const L = [1, -.3];
  cel(g, [[-200, 560], [-190, 260], [-150, 170], [-60, 130], [60, 130], [140, 170], [180, 260], [190, 560]], { ...P.shapan, so: [26, -6], lw: 2.4, sh: [[[-190, 260], [-130, 300], [-140, 560], [-200, 560]]] });
  cel(g, [[-60, 132], [0, 260], [60, 132], [40, 128], [0, 220], [-40, 128]], { ...P.shirt, lw: 2 });
  // both arms forward to the bellows handles (sleeves rolled up)
  for (const [dx, k] of [[0, 1], [70, .9]]) {
    cel(g, [[110 + dx, 190], [190 + dx, 260], [270 + dx, 330], [300 + dx, 300], [220 + dx, 220], [150 + dx, 170]], { ...P.shapan, so: [10, -4], lw: 2.2 });
    cel(g, [[268 + dx, 300], [330 + dx, 340], [350 + dx, 320], [296 + dx, 286]], { ...P.skin, so: [6, -2], lw: 2 });
    cel(g, [[330 + dx, 312], [368 + dx, 304], [380 + dx, 334], [350 + dx, 352], [326 + dx, 340]], { ...P.skin, so: [5, 0], lw: 2 });
  }
  kzHead(g, P, { view: 'q', expr: 'determined', aidar: true, light: L, rim: '#ffb060', narrow: .84, browW: 2, blush: .35, E: { sweat: true, mouth: 'set', brow: [9, -2, .5] } });
  g.restore();
}
function anvil(P) {
  g.save(); g.translate(1000, 860);
  cel(g, [[-210, -110], [120, -110], [230, -90], [120, -72], [70, -72], [50, -10], [110, 80], [-130, 80], [-70, -10], [-100, -72], [-210, -84]], { ...P.steel, so: [-14, -6], ho: [3, 4], lw: 3 });
  cel(g, poly([[-40, -132], [130, -136], [170, -122], [130, -110], [-40, -110]]), { f: '#ffb040', s: '#ff6a20', h: '#fff4c0', ho: [0, 3], l: '#8a2a08', lw: 2 });
  g.restore();
  e.save(); e.translate(1000, 860); e.fillStyle = '#ff8a20'; e.beginPath(); e.moveTo(-40, -132); e.lineTo(130, -136); e.lineTo(170, -122); e.lineTo(130, -110); e.lineTo(-40, -110); e.fill(); airbrush(e, 80, -122, 220, 90, '#ff6a10', .6, 1); e.restore();
  const R = rng(9); for (let i = 0; i < 60; i++) { const a = Math.PI * (1.1 + R() * .8), r = 40 + R() * 320, x = 1130 + Math.cos(a) * r, y = 730 + Math.sin(a) * r * .7, l = 6 + R() * 18;
    for (const [c, col, w] of [[g, '#fff0b0', 2.4], [e, '#ffb040', 5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }
}
function forge() {
  g.setTransform(1, 0, 0, 1, 0, 0); e.setTransform(1, 0, 0, 1, 0, 0); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  forgePlate();
  const P = PAL.forge;
  father(P, 470, 430, .92);
  boy(P, 1500, 520, .86);
  anvil(P);
  // stamp cels into the emissive so glow doesn't bleed through (rough: darken emissive where figures are)
  return {};
}
// ---------- night: the rider on the ridge against a starry sky; the boy's eyes in the snow
function ridge() {
  g.setTransform(1, 0, 0, 1, 0, 0); e.setTransform(1, 0, 0, 1, 0, 0); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  vgrad(g, 0, 0, W, H, [[0, '#05060f'], [.45, '#141a34'], [.62, '#2a3254'], [1, '#0a0c18']]);
  const R = rng(3); for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * 560, r = R() < .9 ? 1.2 : 2.4; g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (r > 2) { e.fillStyle = '#8aa0ff'; e.beginPath(); e.arc(x, y, 4, 0, TAU); e.fill(); } }
  airbrush(g, 1300, 560, 900, 160, '#4a5a8a', .45, 1);
  // ridge
  g.fillStyle = '#0c0e1c'; g.beginPath(); g.moveTo(0, 700); for (let x = 0; x <= W; x += 20) g.lineTo(x, 640 - 120 * Math.exp(-(((x - 1300) / 360) ** 2)) + 8 * Math.sin(x / 40)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  // rider silhouette (backlit set), red tassel + match-cord ember: the only warm points
  g.save(); g.translate(1300, 522); g.scale(1.1, 1.1);
  const S = { f: '#06070e', l: '#06070e' };
  cel(g, [[-120, 0], [-116, -50], [-100, -90], [-30, -100], [50, -98], [80, -120], [110, -160], [140, -168], [156, -150], [150, -132], [130, -132], [112, -106], [100, -60], [92, 0], [80, 0], [74, -46], [40, -50], [36, 0], [24, 0], [20, -50], [-60, -50], [-70, 0], [-84, 0], [-90, -48], [-100, 0]], S);
  cel(g, [[-120, -84], [-150, -50], [-160, 0], [-134, -40]], S);
  cel(g, [[-30, -96], [-40, -170], [-20, -210], [10, -212], [26, -180], [20, -100]], S);
  cel(g, [[-22, -208], [-30, -236], [-4, -256], [22, -238], [14, -210]], S);
  line(g, [[-110, -150], [180, -220]], '#06070e', 6);
  cel(g, [[-6, -256], [8, -290], [22, -300], [14, -272], [6, -256]], { f: '#c8201e', h: '#ff6a4a', ho: [-2, 2], l: '#3a0808', lw: 1.5 });
  g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(30, -150, 6, 0, TAU); g.fill();
  g.restore();
  e.fillStyle = '#ff2a10'; e.beginPath(); e.arc(1307, 522 - 278 * 1.1, 18, 0, TAU); e.fill(); e.fillStyle = '#ff7a20'; e.beginPath(); e.arc(1300 + 33, 522 - 165, 14, 0, TAU); e.fill();
  airbrush(e, 1333, 357, 40, 40, '#ff6a10', .8, 1);
  // smoke wisp from the cord
  g.strokeStyle = 'rgba(160,160,190,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(1333, 350); g.bezierCurveTo(1320, 300, 1350, 270, 1336, 220); g.stroke();
  // foreground snow bank and the boy's eyes under the tymaq, father's hand over his mouth
  g.fillStyle = '#3a4468'; g.beginPath(); g.moveTo(0, 860); g.quadraticCurveTo(600, 760, 1100, 880); g.lineTo(1100, H); g.lineTo(0, H); g.fill();
  g.fillStyle = '#5a6a9a'; g.beginPath(); g.moveTo(0, 870); g.quadraticCurveTo(600, 772, 1100, 890); g.lineTo(1100, 900); g.quadraticCurveTo(600, 790, 0, 890); g.fill();
  const P = PAL.night;
  g.save(); g.translate(520, 900); g.scale(1.9, 1.9);
  kzHead(g, P, { view: 'q', expr: 'surprised', tymaq: true, light: [1, -.4], rim: '#ff7a50', narrow: .9, browW: 1.8, E: { look: [.9, -.6], mouth: 'closed' } });
  cel(g, [[-10, 60], [60, 40], [110, 50], [130, 80], [100, 104], [20, 108], [-20, 96]], { ...P.skin, so: [4, 4], lw: 2 });
  line(g, [[30, 64], [100, 56]], P.skin.l, 1.6); line(g, [[30, 82], [110, 78]], P.skin.l, 1.6);
  g.restore();
  return { expo: 1.0, bloom: 1.0 };
}
const FR = { forge, ridge };
window.render = t => { const over = FR[qs.get('f') || 'forge']() || {}; post.render(sc, gc, Math.round((t || 0) * 24), null, qs.get('raw') ? { scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0 } : over); };
window.DUR = 1; window.READY = true;
