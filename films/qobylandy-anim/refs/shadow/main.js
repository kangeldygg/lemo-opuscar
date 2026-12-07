// Қобыланды — shadow-puppet reference frames (?f=forge | ridge). Kazakh carving vocabulary: қошқар мүйіз (ram's horn), кереге lattice, ою borders.
import { makeGL } from './gl.js';
import { canvas, piece, drawPiece, fill, cut, cutLine, ink, within, smooth, poly, lattice, beadLine, coin, rivet, cutTaper, DYE } from './carve.js';
const qs = new URLSearchParams(location.search);
const W = 1920, H = 1080, PI = Math.PI;
const [trc, tr] = canvas(W, H), [frc, fr] = canvas(W, H);
const GL = makeGL(document.getElementById('gl'));
const K = { ...DYE, turq: '#2c7c86', felt: '#7a5236', ochre: '#b98a4a', leather: '#5a3b25', madder: '#9e3b2e', scarlet: '#c8201e', snow: '#e9e2d0', steel: '#5a6470', wolf: '#8a7a66' };

// ram's-horn scroll: a pair of spirals carved as slits (the Kazakh қошқар мүйіз)
function horn(g, x, y, r, w = 1.1) {
  for (const sd of [-1, 1]) cutLine(g, w, q => {
    const cx = x + sd * r * .62, cy = y - r * .05;
    for (let k = 0; k <= 40; k++) { const u = k / 40, a = Math.PI + u * 1.75 * Math.PI, rr = r * .62 * (1 - u * .72), px = cx + sd * Math.cos(a) * rr, py = cy + Math.sin(a) * rr; if (k) q.lineTo(px, py); else q.moveTo(px, py); }
  });
  cutLine(g, w, q => { q.moveTo(x, y - r * .05); q.lineTo(x, y + r * .9); });
}
function hornRow(g, x0, x1, y, r, w) { for (let x = x0; x <= x1; x += r * 2.6) horn(g, x, y, r, w); }
const M = (x, y, a = 0, s = 1, fx = 1) => { const c = Math.cos(a) * s, n = Math.sin(a) * s; return [c * fx, n * fx, -n, c, x, y]; };
const mm = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
let FIG = [1, 0, 0, 1, 0, 0];
const ap = (A, x, y) => [A[0] * x + A[2] * y + A[4], A[1] * x + A[3] * y + A[5]];
const put = (M0, pc) => { const M = mm(FIG, M0); tr.save(); tr.setTransform(...M); tr.globalCompositeOperation = "multiply"; drawPiece(tr, pc); tr.restore(); };
const pin = (x, y, r = 3.4) => { const [X, Y] = ap(FIG, x, y); tr.save(); tr.setTransform(1, 0, 0, 1, 0, 0); rivet(tr, X, Y, r * Math.abs(FIG[0])); tr.restore(); };

// ================= Тоқтарбай (faces right): wide trapezoid, apron with ram-horn carving, open-cut face, soot taqiya
const F = {};
F.head = piece([-40, -96, 48, 14], g => {
  const face = [[-4, 6], [10, 6], [16, -4], [24, -14], [30, -24], [28, -30], [34, -36], [30, -40], [30, -52], [24, -62], [10, -68], [-8, -66], [-22, -56], [-28, -36], [-24, -14]];
  const hide = q => smooth(q, face); fill(g, K.skin, hide);
  cut(g, q => smooth(q, [[-2, 0], [10, 0], [18, -14], [24, -26], [22, -38], [20, -50], [8, -58], [-6, -56], [-14, -40], [-12, -20]]));   // open-cut face
  ink(g, 2.2, q => smooth(q, face, true));
  ink(g, 3.2, q => { q.moveTo(8, -46); q.quadraticCurveTo(16, -49, 24, -45); });              // brow (left half singed: broken stroke)
  ink(g, 1.4, q => { q.moveTo(10, -39); q.quadraticCurveTo(16, -41, 22, -38); });               // narrow fire-squint
  ink(g, 1.4, q => { q.moveTo(24, -36); q.lineTo(28, -26); q.lineTo(24, -24); });              // nose
  ink(g, 2, q => { q.moveTo(-8, -40); q.bezierCurveTo(-16, -42, -16, -26, -8, -28); });         // ear
  const beard = q => smooth(q, [[-6, -22], [6, -14], [20, -16], [28, -14], [24, 2], [12, 10], [-2, 8], [-10, -6]]);
  fill(g, K.ink, beard); within(g, beard, () => { for (let k = 0; k < 6; k++) cutLine(g, .8, q => { q.moveTo(-4 + k * 5, -12); q.lineTo(-2 + k * 5, 6); }); });
  ink(g, 1.4, q => { q.moveTo(14, -18); q.quadraticCurveTo(22, -20, 30, -17); });             // mouth line over the beard
  const cap = q => smooth(q, [[-26, -50], [-24, -72], [-6, -86], [16, -84], [30, -66], [28, -56], [0, -60]]);
  fill(g, K.ink, cap); within(g, cap, () => beadLine(g, -20, -58, 24, -62, 1.4, 5)); ink(g, 1.4, cap);
}, { seed: 11 });
F.torso = piece([-70, -150, 70, 20], g => {
  const body = q => smooth(q, [[-46, 10], [-56, -60], [-62, -112], [-40, -138], [0, -146], [40, -138], [58, -112], [52, -60], [44, 10]]);
  fill(g, K.hide, body); within(g, body, () => { hornRow(g, -44, 0, -100, 10, 1.1); for (let k = 0; k < 9; k++) cutLine(g, 1, q => { q.moveTo(-40 + k * 10, -130); q.quadraticCurveTo(-36 + k * 10, -60, -42 + k * 10, 4); }); });
  ink(g, 2.2, body);
  const apron = q => smooth(q, [[6, -120], [44, -118], [50, -60], [52, 10], [4, 12], [0, -60]]);
  fill(g, K.leather, apron); within(g, apron, () => { horn(g, 27, -84, 13, 1.3); horn(g, 27, -40, 11, 1.2); beadLine(g, 8, -4, 48, -4, 1.4, 5.5); }); ink(g, 2, apron);
  ink(g, 3, q => { q.moveTo(-40, -6); q.lineTo(44, -6); }, K.ink);
}, { seed: 12 });
F.leg = piece([-26, -10, 46, 190], g => {
  const tr_ = q => smooth(q, [[-20, -6], [20, -6], [22, 80], [18, 120], [-16, 122], [-20, 80]]);
  fill(g, K.felt, tr_); within(g, tr_, () => lattice(g, -24, 10, 24, 120, 11, 1.6)); ink(g, 1.8, tr_);
  const boot = q => smooth(q, [[-18, 112], [18, 112], [20, 156], [34, 166], [42, 176], [36, 184], [-18, 184]]);
  fill(g, K.ink, boot); within(g, boot, () => { horn(g, 0, 140, 8, 1.1); }); ink(g, 1.2, boot, '#000');
}, { seed: 13 });
F.ua = piece([-22, -16, 22, 80], g => { const s = q => smooth(q, [[-18, -10], [16, -10], [14, 70], [-12, 70]]); fill(g, K.white, s); within(g, s, () => { for (let k = 0; k < 4; k++) cutLine(g, .9, q => { q.moveTo(-12 + k * 8, -4); q.lineTo(-10 + k * 7, 66); }); }); ink(g, 2, s); }, { seed: 14 });
F.fa = piece([-18, -12, 18, 72], g => { const s = q => smooth(q, [[-13, -6], [13, -6], [12, 62], [-11, 62]]); fill(g, K.skin, s); cut(g, q => { q.ellipse(0, 30, 5, 18, 0, 0, 7); }); ink(g, 2, s); fill(g, K.felt, q => q.arc(0, 0, 13, 0, 7)); ink(g, 1.6, q => q.arc(0, 0, 13, 0, 7)); }, { seed: 15 });
F.hand = piece([-16, -6, 20, 30], g => { const f = q => smooth(q, [[-9, -2], [9, -2], [15, 8], [16, 18], [8, 25], [-4, 25], [-11, 14]]); fill(g, K.skin, f); cutLine(g, .9, q => { q.moveTo(2, 8); q.quadraticCurveTo(10, 12, 9, 20); }); ink(g, 1.8, f); }, { seed: 16 });
F.hammer = piece([-10, -150, 40, 20], g => {
  fill(g, K.brown, q => poly(q, [[-4, 10], [4, 10], [5, -120], [-3, -120]])); ink(g, 1.4, q => poly(q, [[-4, 10], [4, 10], [5, -120], [-3, -120]]));
  const hd = q => poly(q, [[-16, -146], [24, -146], [26, -114], [-14, -114]]); fill(g, K.steel, hd); within(g, hd, () => beadLine(g, -10, -130, 20, -130, 1.6, 6)); ink(g, 2, hd);
}, { seed: 17 });
function toktarbai(x, y, k = 1.35) {
  FIG = [k, 0, 0, k, x, y]; const ty = -190;
  put(M(30, ty - 120, -1.0), F.ua); const e1 = [30 + Math.sin(1.0) * 66, ty - 120 + Math.cos(1.0) * 66];
  put(M(...e1, -1.35), F.fa); const h1 = [e1[0] + Math.sin(1.35) * 62, e1[1] + Math.cos(1.35) * 62];
  put(M(...h1, -1.4), F.hand);
  const T0 = ap(FIG, h1[0] + 10, h1[1] + 8), T1 = ap(FIG, h1[0] + 120, h1[1] + 52);
  tr.save(); tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'multiply'; tr.strokeStyle = K.ink; tr.lineWidth = 5; tr.beginPath(); tr.moveTo(...T0); tr.lineTo(...T1); tr.stroke(); tr.restore();
  put(M(-16, ty, .1), F.leg); put(M(18, ty, -.14), F.leg);
  put(M(0, ty), F.torso);
  put(M(6, ty - 142), F.head);
  const sx = -20, sy = ty - 122, a1 = 2.5, a2 = 3.35;
  put(M(sx, sy, a1), F.ua); const ex = sx - Math.sin(a1) * 66, ey = sy + Math.cos(a1) * 66;
  put(M(ex, ey, a2), F.fa); const wx = ex - Math.sin(a2) * 60, wy = ey + Math.cos(a2) * 60;
  put(M(wx, wy, -.75), F.hammer); put(M(wx, wy, a2), F.hand);
  for (const [a, b] of [[6, ty - 142], [-16, ty], [18, ty], [sx, sy], [ex, ey], [30, ty - 120], [...e1]]) pin(a, b);
  const out = [ap(FIG, 6, ty - 160), ap(FIG, wx, wy)]; FIG = [1, 0, 0, 1, 0, 0]; return out;
}

// ================= the boy (faces left): big head, aidar, ochre shapan with sleeves rolled, open-cut face
const B = {};
B.head = piece([-50, -100, 44, 16], g => {
  const face = [[2, 10], [-12, 10], [-22, 0], [-30, -10], [-34, -22], [-32, -28], [-38, -36], [-34, -42], [-34, -56], [-26, -68], [-8, -76], [12, -74], [28, -62], [34, -40], [30, -14], [18, 4]];
  fill(g, K.skin, q => smooth(q, face));
  cut(g, q => smooth(q, [[-2, 4], [-14, 2], [-22, -12], [-28, -24], [-26, -40], [-24, -54], [-10, -66], [8, -64], [18, -48], [14, -22]]));
  ink(g, 2.2, q => smooth(q, face));
  ink(g, 3.4, q => { q.moveTo(-12, -48); q.quadraticCurveTo(-20, -52, -30, -46); });   // straight thick brow, almost meeting
  g.beginPath(); g.arc(-20, -40, 2.8, 0, 7); g.fillStyle = K.ink; g.fill();
  ink(g, 1.3, q => { q.moveTo(-14, -42); q.quadraticCurveTo(-20, -45, -27, -41); });
  ink(g, 1.5, q => { q.moveTo(-30, -34); q.lineTo(-36, -26); q.lineTo(-30, -24); });
  ink(g, 1.8, q => { q.moveTo(-26, -12); q.quadraticCurveTo(-20, -10, -14, -13); });     // set mouth
  ink(g, 2, q => { q.moveTo(10, -40); q.bezierCurveTo(18, -42, 18, -24, 10, -26); });
  const aidar = q => smooth(q, [[2, -74], [-4, -90], [-20, -98], [-36, -92], [-26, -88], [-14, -84], [-8, -74]]);
  fill(g, K.ink, aidar); within(g, aidar, () => { for (let k = 0; k < 3; k++) cutLine(g, .8, q => { q.moveTo(-2 - k * 3, -78); q.quadraticCurveTo(-12 - k * 2, -90, -28 + k * 3, -92); }); });
}, { seed: 21 });
B.torso = piece([-56, -110, 56, 16], g => {
  const body = q => smooth(q, [[-40, 10], [-46, -50], [-40, -92], [-14, -104], [16, -102], [38, -88], [46, -40], [42, 10]]);
  fill(g, K.ochre, body); within(g, body, () => { hornRow(g, -30, 40, -40, 9, 1.1); beadLine(g, -40, -10, 42, -10, 1.3, 5); lattice(g, -46, -104, 46, -66, 9, 1.4); });
  ink(g, 2.2, body); ink(g, 4, q => { q.moveTo(-42, -4); q.lineTo(44, -4); }, K.brown);
}, { seed: 22 });
B.leg = piece([-34, -8, 34, 120], g => { const s = q => smooth(q, [[-16, -4], [16, -4], [16, 70], [26, 96], [30, 110], [-18, 110], [-16, 70]]); fill(g, K.felt, s); within(g, s, () => lattice(g, -20, 0, 30, 70, 9, 1.4)); ink(g, 1.8, s); fill(g, K.ink, q => smooth(q, [[-18, 80], [18, 80], [30, 100], [32, 112], [-18, 112]])); }, { seed: 23 });
B.arm = piece([-18, -12, 18, 62], g => { const s = q => smooth(q, [[-14, -6], [14, -6], [12, 34], [9, 54], [-9, 54], [-12, 34]]); fill(g, K.ochre, s); within(g, s, () => horn(g, 0, 16, 7, 1)); ink(g, 2, s); fill(g, K.skin, q => smooth(q, [[-8, 46], [8, 46], [10, 60], [-8, 60]])); ink(g, 1.6, q => smooth(q, [[-8, 46], [8, 46], [10, 60], [-8, 60]])); }, { seed: 24 });
const bellows = piece([-110, -70, 20, 40], g => {
  const b = q => smooth(q, [[-100, -10], [-40, -60], [10, -50], [14, 20], [-40, 30], [-100, 6]]);
  fill(g, K.leather, b); within(g, b, () => { for (let k = 0; k < 4; k++) cutLine(g, 1.6, q => { q.moveTo(-50 + k * 14, -50); q.quadraticCurveTo(-56 + k * 14, -10, -50 + k * 14, 26); }); horn(g, -20, -12, 10, 1.2); }); ink(g, 2, b);
  fill(g, K.ink, q => poly(q, [[-100, -6], [-150, 0], [-150, 6], [-100, 4]]));
}, { seed: 25 });
function boy(x, y, k = 1.35) {   // standing at the bellows, facing left, both hands on the handles
  FIG = [k, 0, 0, k, x, y]; const ty = -118;
  put(M(-60, -86, 0), bellows);
  put(M(-10, ty, .05), B.leg); put(M(14, ty, -.08), B.leg);
  put(M(0, ty), B.torso);
  put(M(-6, ty - 92, .95), B.arm);
  put(M(0, ty - 98), B.head);
  put(M(16, ty - 88, 1.15), B.arm);
  for (const [a, b] of [[0, ty - 98], [-6, ty - 92], [16, ty - 88], [-10, ty], [14, ty]]) pin(a, b);
  const out = [ap(FIG, 0, ty - 120), ap(FIG, -60, ty - 40)]; FIG = [1, 0, 0, 1, 0, 0]; return out;
}

// ================= scenery
const kerege = piece([-420, -260, 420, 20], g => {   // the yurt wall lattice behind, a carved кереге with a felt band
  const band = q => poly(q, [[-420, -260], [420, -260], [420, 10], [-420, 10]]);
  fill(g, K.hide, band); within(g, band, () => { lattice(g, -420, -200, 420, 0, 26, 3.4); hornRow(g, -400, 400, -232, 12, 1.3); }); ink(g, 2.4, band);
}, { seed: 31 });
const hearth = piece([-150, -360, 150, 20], g => {
  const hood = q => poly(q, [[-60, -360], [60, -360], [70, -230], [130, -150], [-130, -150], [-70, -230]]);
  fill(g, K.brown, hood); within(g, hood, () => { hornRow(g, -100, 110, -170, 11, 1.2); beadLine(g, -55, -340, -60, -240, 1.6, 7); beadLine(g, 55, -340, 60, -240, 1.6, 7); }); ink(g, 2.2, hood);
  const body = q => poly(q, [[-130, -150], [130, -150], [140, 10], [-140, 10]]);
  fill(g, K.hide2, body); within(g, body, () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cutLine(g, 1.3, q => { const x = -130 + c * 46 + (r % 2) * 23, y = -110 + r * 34; q.moveTo(x, y); q.lineTo(x + 40, y); }); });
  cut(g, q => { q.ellipse(0, -82, 74, 46, 0, 0, 7); }); ink(g, 2.4, body);
}, { seed: 32 });
const flame = piece([-80, -110, 80, 20], g => {
  const f = q => { q.moveTo(-70, 10); for (let k = 0; k < 7; k++) { const x = -60 + k * 20; q.quadraticCurveTo(x - 6, -40 - (k % 3) * 22, x, -70 - (k % 2) * 30); q.quadraticCurveTo(x + 8, -30, x + 10, 10); } q.closePath(); };
  fill(g, K.orange, f); within(g, f, () => { for (let k = 0; k < 6; k++) cutTaper(g, [[-50 + k * 20, 0], [-54 + k * 20, -30], [-46 + k * 20, -54]], 3); }); fill(g, K.yellow, q => { q.ellipse(0, -10, 50, 26, 0, 0, 7); }); ink(g, 1.6, f);
}, { seed: 33 });
const anvil = piece([-120, -90, 120, 10], g => {
  const a = q => poly(q, [[-110, -86], [70, -86], [118, -76], [70, -66], [44, -66], [34, -34], [60, 6], [-70, 6], [-40, -34], [-60, -66], [-110, -70]]);
  fill(g, K.steel, a); within(g, a, () => { coin(g, -10, -24, 8); beadLine(g, -100, -78, 60, -78, 1.4, 7); }); ink(g, 2.2, a);
  fill(g, K.orange, q => poly(q, [[-40, -96], [44, -98], [60, -90], [44, -86], [-40, -86]]));
}, { seed: 34 });
const dombra = piece([-30, -230, 30, 10], g => { const s = q => smooth(q, [[-5, -226], [5, -226], [6, -110], [26, -60], [22, -12], [0, 4], [-22, -12], [-26, -60], [-6, -110]]); fill(g, K.brown, s); cut(g, q => q.arc(0, -50, 9, 0, 7)); within(g, s, () => horn(g, 0, -20, 8, 1.1)); ink(g, 1.8, s); }, { seed: 35 });
const saber = piece([-180, -30, 30, 20], g => { const b = q => smooth(q, [[0, -4], [-120, -8], [-176, 6], [-122, 4], [0, 6]], false); fill(g, K.steel, q => poly(q, [[0, -5], [-120, -9], [-176, 6], [-120, 5], [0, 6]])); ink(g, 1.4, q => poly(q, [[0, -5], [-120, -9], [-176, 6], [-120, 5], [0, 6]])); fill(g, K.brown, q => poly(q, [[0, -8], [28, -8], [28, 8], [0, 8]])); }, { seed: 36 });
function ground(y0, col = K.hide2) {
  const p = piece([0, -40, 1920, 160], g => { const s = q => { q.moveTo(0, 0); for (let x = 0; x <= 1920; x += 40) q.lineTo(x, 6 * Math.sin(x / 70)); q.lineTo(1920, 160); q.lineTo(0, 160); q.closePath(); };
    fill(g, col, s); within(g, s, () => { hornRow(g, 30, 1900, 40, 14, 1.4); beadLine(g, 0, 14, 1920, 14, 1.8, 9); beadLine(g, 0, 76, 1920, 76, 1.8, 9); }); ink(g, 2.4, s); }, { seed: 41, ss: 1.5 });
  put(M(0, y0), p);
}
const rods = (pts, blur = 2.4) => { tr.save(); tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'multiply'; tr.filter = `blur(${blur}px)`; tr.globalAlpha = .6; tr.strokeStyle = '#2a1a10'; tr.lineWidth = 3.4; for (const [a, b] of pts) { tr.beginPath(); tr.moveTo(...a); tr.lineTo(...b); tr.stroke(); } tr.restore(); };

function forge(t) {
  tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'source-over'; tr.filter = 'none'; tr.fillStyle = '#fff'; tr.fillRect(0, 0, W, H); fr.clearRect(0, 0, W, H);
  put([2.4, 0, 0, 1.15, 960, 720], kerege);
  put(M(1110, 900, 0, 1.2), hearth); put(M(1110, 830, 0, 1.05), flame);
  put(M(1660, 360, 0, 1.2), saber); put(M(1760, 700, 0, 1.2), dombra);
  ground(900);
  put(M(800, 900, 0, 1.2), anvil);
  const a = toktarbai(520, 900);
  const b = boy(1450, 900);
  rods([[a[0], [a[0][0] - 140, 1200]], [a[1], [a[1][0] - 60, 1200]], [b[0], [b[0][0] + 120, 1200]], [b[1], [b[1][0] + 60, 1200]]]);
  return { lamps: [[1110, 760, 1, 1.5], [520, 380, .45, .8]], expo: 1.0, amb: .22, sigB: 720, sigC: 150, bloom: .38, vign: .55, sat: 1.1, contrast: .15, haze: 0 };
}

// ================= night ridge: one lamp, the rider puppet (solid face), the red tassel; father and son flat in the snow
const R = {};
R.horse = piece([-150, -170, 170, 10], g => {
  const b = q => smooth(q, [[-112, -60], [-104, -96], [-40, -106], [40, -104], [72, -102], [96, -134], [116, -164], [138, -172], [162, -150], [172, -130], [160, -124], [140, -136], [122, -118], [102, -82], [82, -58], [-90, -52]]);
  fill(g, K.brown, b); within(g, b, () => { lattice(g, -110, -110, 100, -50, 14, 2.2); beadLine(g, 90, -128, 140, -150, 1.4, 6); }); ink(g, 2.2, b);
  for (const [x, a] of [[-90, .2], [-60, -.1], [70, .15], [96, -.15]]) { fill(g, K.ink, q => poly(q, [[x - 7, -60], [x + 7, -60], [x + 7 + a * 40, 4], [x - 4 + a * 40, 4]])); }
  fill(g, K.ink, q => smooth(q, [[-118, -80], [-140, -50], [-150, -10], [-130, -30], [-112, -60]]));
}, { seed: 51 });
R.rider = piece([-50, -200, 60, 10], g => {
  const body = q => smooth(q, [[-30, 0], [-34, -60], [-20, -100], [10, -104], [30, -70], [26, 0]]);
  fill(g, '#5e1c26', body); within(g, body, () => { beadLine(g, -28, -40, 24, -40, 1.4, 6); coin(g, 0, -70, 7); }); ink(g, 2, body);
  const head = q => smooth(q, [[-12, -104], [-16, -130], [-4, -146], [12, -142], [18, -124], [12, -104]]);
  fill(g, K.ink, head);   // solid face: antagonist
  const hat = q => smooth(q, [[-22, -138], [-14, -160], [10, -164], [26, -146], [10, -150], [-10, -146]]);
  fill(g, K.ink, hat); within(g, hat, () => { for (let k = 0; k < 6; k++) cutLine(g, .8, q => { q.moveTo(-14 + k * 6, -158); q.lineTo(-12 + k * 6, -146); }); });
  const tas = q => smooth(q, [[-2, -164], [6, -186], [16, -196], [8, -176], [4, -164]]);
  fill(g, K.scarlet, tas); for (let k = 0; k < 4; k++) cutLine(g, .8, q => { q.moveTo(2 + k * 2, -168); q.lineTo(8 + k * 2, -190); }); ink(g, 1.2, tas);
  fill(g, K.ink, q => poly(q, [[-50, -86], [60, -120], [60, -116], [-50, -82]]));   // musket
  fill(g, K.orange, q => q.arc(22, -60, 5, 0, 7));     // the smouldering match-cord on the wrist
}, { seed: 52 });
function ridgeFrame(t) {
  tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'source-over'; tr.filter = 'none'; tr.fillStyle = '#fff'; tr.fillRect(0, 0, W, H); fr.clearRect(0, 0, W, H);
  const ridge = piece([0, -200, 1920, 700], g => {
    const s = q => { q.moveTo(0, 120); for (let x = 0; x <= 1920; x += 30) q.lineTo(x, 120 - 160 * Math.exp(-(((x - 1300) / 380) ** 2)) + 10 * Math.sin(x / 50)); q.lineTo(1920, 700); q.lineTo(0, 700); q.closePath(); };
    fill(g, '#9aa6b8', s); within(g, s, () => { for (let k = 0; k < 14; k++) cutLine(g, 2.4, q => { const y = 60 + k * 40; q.moveTo(0, y); for (let x = 0; x <= 1920; x += 60) q.lineTo(x, y + 12 * Math.sin(x / 140 + k)); }); hornRow(g, 40, 1900, 420, 16, 1.4); }); ink(g, 2.4, s);
  }, { seed: 53, ss: 1.2 });
  put(M(0, 560), ridge);
  FIG = [1.3, 0, 0, 1.3, 1300, 520]; put(M(0, 0), R.horse); put(M(-6, -96), R.rider); pin(-6, -96); FIG = [1, 0, 0, 1, 0, 0];
  const snow = piece([0, -60, 1920, 200], g => { const s = q => { q.moveTo(0, 0); for (let x = 0; x <= 1920; x += 40) q.lineTo(x, -30 * Math.sin(x / 400) + 8 * Math.sin(x / 60)); q.lineTo(1920, 200); q.lineTo(0, 200); q.closePath(); };
    fill(g, K.snow, s); within(g, s, () => { for (let k = 0; k < 120; k++) cut(g, q => q.arc((k * 197) % 1920, 30 + (k * 53) % 160, 2 + k % 3, 0, 7)); }); ink(g, 2.4, s); }, { seed: 54, ss: 1.2 });
  put(M(0, 900), snow);
  // father and son lying, heads only above the drift
  FIG = [-1.7, 0, 0, 1.7, 760, 905]; put(M(0, 0, .15), B.head); FIG = [1.7, 0, 0, 1.7, 600, 915]; put(M(0, 0, .1), F.head); put(M(70, -30, -1.6), F.hand); FIG = [1, 0, 0, 1, 0, 0];
  rods([[[1292, 330], [1420, 1200]], [[700, 820], [560, 1200]]]);
  return { lamps: [[1560, 200, .8, 1.1], [700, 700, .35, .6]], expo: 1.05, amb: .14, sigB: 560, sigC: 120, bloom: .42, vign: .75, sat: 1.05, contrast: .18, lcol: [.86, .82, .9] };
}

// ================= model sheet: the family (Қобыланды with and without the wolf tymaq, Тоқтарбай, Айбике)
B.tymaq = piece([-60, -120, 50, 20], g => {
  const fur = q => smooth(q, [[-46, -40], [-44, -84], [-24, -110], [6, -114], [30, -96], [40, -60], [34, -34], [0, -46]]);
  fill(g, K.wolf, fur); within(g, fur, () => { for (let k = 0; k < 16; k++) cutTaper(g, [[-40 + k * 5, -50 - (k % 3) * 6], [-38 + k * 5, -76 - (k % 4) * 6], [-36 + k * 5, -96]], 1.6); }); ink(g, 2, fur);
  for (const [x0, x1] of [[-50, -30], [20, 38]]) { const fl = q => smooth(q, [[x0, -44], [x1, -44], [x1 + 2, 6], [x0 + 6, 14], [x0 - 2, -10]]); fill(g, K.wolf, fl); within(g, fl, () => { for (let k = 0; k < 4; k++) cutTaper(g, [[x0 + 4 + k * 4, -36], [x0 + 5 + k * 4, 0]], 1.3); }); ink(g, 1.8, fl); }
  for (const x of [-30, 14]) { const ear = q => poly(q, [[x - 8, -100], [x + 2, -130], [x + 12, -100]]); fill(g, K.wolf, ear); cutLine(g, 1.2, q => { q.moveTo(x + 2, -122); q.lineTo(x + 2, -104); }); ink(g, 1.6, ear); }
}, { seed: 26 });
const A = {};
A.head = piece([-44, -100, 44, 20], g => {
  const face = [[2, 8], [-10, 8], [-20, -2], [-28, -12], [-30, -22], [-28, -28], [-33, -34], [-29, -40], [-30, -52], [-20, -64], [0, -70], [16, -66], [26, -50], [28, -28], [22, -8]];
  fill(g, K.skin, q => smooth(q, face));
  cut(g, q => smooth(q, [[-2, 2], [-12, 0], [-20, -12], [-24, -26], [-22, -42], [-14, -56], [2, -60], [14, -46], [16, -22]]));
  ink(g, 2, q => smooth(q, face));
  ink(g, 2.2, q => { q.moveTo(-12, -46); q.quadraticCurveTo(-20, -50, -27, -45); });
  ink(g, 1.3, q => { q.moveTo(-14, -40); q.quadraticCurveTo(-20, -42, -25, -38); }); g.beginPath(); g.arc(-20, -38, 2.2, 0, 7); g.fillStyle = K.ink; g.fill();
  ink(g, 1.4, q => { q.moveTo(-28, -32); q.lineTo(-33, -24); q.lineTo(-28, -22); });
  ink(g, 1.6, q => { q.moveTo(-24, -12); q.quadraticCurveTo(-18, -8, -12, -12); });
  const scarf = q => smooth(q, [[-34, -46], [-30, -76], [-8, -94], [22, -90], [40, -66], [42, -20], [36, 20], [14, 26], [20, -10], [22, -46], [6, -66], [-16, -64]]);
  fill(g, K.white, scarf); within(g, scarf, () => { hornRow(g, -20, 30, -78, 7, 1); beadLine(g, -28, -62, 30, -64, 1.2, 5); }); ink(g, 2, scarf);
}, { seed: 61 });
A.dress = piece([-70, -150, 70, 200], g => {
  const d = q => smooth(q, [[-30, -140], [30, -140], [44, -80], [50, 20], [64, 180], [-64, 180], [-50, 20], [-44, -80]]);
  fill(g, K.madder, d); within(g, d, () => { for (let k = 0; k < 8; k++) cutLine(g, 1, q => { q.moveTo(-40 + k * 11, -120); q.quadraticCurveTo(-46 + k * 13, 60, -60 + k * 17, 176); }); hornRow(g, -50, 56, 150, 10, 1.2); beadLine(g, -60, 132, 60, 132, 1.4, 6); }); ink(g, 2.2, d);
  ink(g, 4, q => { q.moveTo(-46, -40); q.lineTo(46, -40); }, K.white);
}, { seed: 62 });
function boyStand(x, y, k, tym) {
  FIG = [-k, 0, 0, k, x, y]; const ty = -118;
  put(M(-10, ty, .04), B.leg); put(M(14, ty, -.06), B.leg);
  put(M(0, ty), B.torso); put(M(-14, ty - 92, .12), B.arm);
  put(M(0, ty - 98), B.head); if (tym) put(M(0, ty - 98), B.tymaq);
  put(M(18, ty - 88, -.12), B.arm);
  for (const [a, b] of [[0, ty - 98], [-14, ty - 92], [18, ty - 88], [-10, ty], [14, ty]]) pin(a, b);
  FIG = [1, 0, 0, 1, 0, 0];
}
function fatherStand(x, y, k) {
  FIG = [k, 0, 0, k, x, y]; const ty = -190;
  put(M(30, ty - 120, -.15), F.ua); put(M(30 + Math.sin(.15) * 66, ty - 120 + Math.cos(.15) * 66, -.1), F.fa);
  put(M(-16, ty, .05), F.leg); put(M(18, ty, -.05), F.leg); put(M(0, ty), F.torso); put(M(6, ty - 142), F.head);
  put(M(-20, ty - 122, .12), F.ua); const ex = -20 - Math.sin(.12) * 66, ey = ty - 122 + Math.cos(.12) * 66; put(M(ex, ey, .05), F.fa);
  const wx = ex - Math.sin(.05) * 60, wy = ey + Math.cos(.05) * 60; put(M(wx, wy, 0), F.hammer); put(M(wx, wy, 0), F.hand);
  for (const [a, b] of [[6, ty - 142], [-16, ty], [18, ty], [-20, ty - 122], [30, ty - 120], [ex, ey]]) pin(a, b);
  FIG = [1, 0, 0, 1, 0, 0];
}
function motherStand(x, y, k) {
  FIG = [-k, 0, 0, k, x, y];
  put(M(0, -180), A.dress); put(M(-4, -320), A.head); put(M(-20, -306, .5), B.arm); put(M(22, -300, -.2), B.arm);
  pin(-4, -320); pin(-20, -306); pin(22, -300);
  FIG = [1, 0, 0, 1, 0, 0];
}
function sheet() {
  tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'source-over'; tr.filter = 'none'; tr.fillStyle = '#fff'; tr.fillRect(0, 0, W, H); fr.clearRect(0, 0, W, H);
  boyStand(330, 900, 1.9, false); boyStand(720, 900, 1.9, true); fatherStand(1180, 900, 1.6); motherStand(1620, 900, 1.6);
  fr.font = '600 34px serif'; fr.fillStyle = 'rgba(30,18,10,.85)'; fr.textAlign = 'center';
  for (const [x, t1, t2] of [[330, 'Қобыланды, 11', 'үйде, айдармен'], [720, 'Қобыланды, 11', 'қасқыр тымақпен'], [1180, 'Тоқтарбай ұста', '≈42'], [1620, 'Айбике', 'анасы']]) { fr.fillText(t1, x, 990); fr.font = 'italic 500 26px serif'; fr.fillText(t2, x, 1030); fr.font = '600 34px serif'; }
  return { lamps: [[520, 380, .8, 1], [1400, 380, .8, 1]], expo: 1.0, amb: .28, sigB: 800, sigC: 160, bloom: .3, vign: .45, sat: 1.1, contrast: .14 };
}
const FR = { forge, ridge: ridgeFrame, sheet };
window.render = t => { const o = FR[qs.get('f') || 'forge'](t); GL.render(trc, frc, { cam: [960, 540, 1], time: t, ...o }); };
window.DUR = 1; window.READY = true;
