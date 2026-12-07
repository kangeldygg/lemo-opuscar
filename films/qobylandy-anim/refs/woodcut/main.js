// Қобыланды — woodcut reference frames: ?f=forge | ridge
import * as WC from './engine/index.js';
import { part, drawPart } from './rig.js';
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), G = cv.getContext('2d');
const W = 1920, H = 1080, IMG = { x: 36, y: 36, w: 1848, h: 912 };
const [M, m] = WC.canvas(W, H), [C, c] = WC.canvas(W, H);
const P = WC.makePrinter(W, H);
const PI = Math.PI;
const pt = (k, d) => part(k, { seed: k.length * 7 + k.charCodeAt(2), ...d });
const D = (g, k, d) => drawPart(g, pt(k, d));

function begin() {
  m.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
  m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); c.clearRect(0, 0, W, H);
  for (const g of [m, c]) { g.save(); g.beginPath(); g.rect(IMG.x, IMG.y, IMG.w, IMG.h); g.clip(); }
  m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
}
function end() { m.restore(); c.restore(); }

// ---------------------------------------------------------------- FORGE: Тоқтарбай at the anvil, the boy at the bellows
function forge(t) {
  begin();
  const LF = WC.light(.8, -.35, .45), LB = WC.light(-.8, -.35, .45);   // fire light: father lit from his front (right), boy from his front (left)
  const FX = 1075, FY = 610;                                              // hearth mouth
  // wall: sparse vertical plank cuts that die away from the fire
  const wall = new WC.Region([[[36, 36], [1884, 36], [1884, 860], [36, 860]]], { res: 3 });
  WC.drawStrokes(m, WC.hatch(wall, { dir: (x, y) => PI / 2 + .02 * Math.sin(x * .01), tone: (x, y) => Math.max(0, .3 - Math.hypot(x - FX, (y - FY) * 1.3) / 1400), sp: 13, lo: .05, hi: .9, seg: [40, 160], gap: [6, 30], seed: 21 }), { t });
  // carved light from the hearth
  WC.drawStrokes(m, WC.rays(FX, FY - 40, { n: 30, r0: 200, r1: [520, 980], w: 20, seed: 4, a0: PI * 1.05, a1: PI * 1.95 }), { t });
  // floor: beaten earth, horizontal gouges brighter near the fire
  const floor = new WC.Region([[[36, 840], [1884, 840], [1884, 948], [36, 948]]], { res: 3 });
  WC.drawStrokes(m, WC.hatch(floor, { dir: () => .02, tone: (x, y) => .25 + .5 * Math.max(0, 1 - Math.abs(x - 900) / 900), sp: 9, lo: .1, hi: .95, seg: [60, 220], gap: [4, 20], seed: 8 }), { t });
  // hanging saber + dombra on the wall (the plant for the night)
  D(m, 'saber', { cp: [[1420, 300], [1560, 286], [1700, 300], [1760, 326], [1704, 312], [1560, 300], [1426, 314]], dir: 0, sp: 3, R: 6, light: LF, halo: 5 });
  D(m, 'hilt', { cp: [[1384, 296], [1430, 292], [1432, 318], [1386, 322]], dir: PI / 2, sp: 3, R: 6, light: LF, halo: 4 });
  WC.drawStrokes(m, WC.cutAlong([[1440, 300], [1500, 230], [1560, 290]], { w: 3, kind: 'k', seed: 2 }), { t });
  D(m, 'dombra', { cp: [[1795, 360], [1815, 360], [1818, 520], [1850, 600], [1846, 690], [1805, 720], [1764, 690], [1760, 600], [1792, 520]], white: false, dir: PI / 2, sp: 5, R: 26, light: LB, halo: 5,
    feats: [{ dot: [1805, 640, 11, 11], white: true }, { cp: [[1800, 370], [1802, 700]], w: 1.6 }, { cp: [[1810, 370], [1810, 700]], w: 1.6 }] });
  // hearth: clay-and-stone, hood above, fire mouth glowing
  D(m, 'hearth', { poly: [[940, 520], [1210, 520], [1230, 860], [915, 860]], dir: 0, sp: 9, R: 40, light: WC.light(0, -.2, .6), halo: 6, k: .8,
    feats: [{ cp: [[930, 700], [1220, 700]], w: 3 }, { cp: [[925, 780], [1225, 780]], w: 3 }, { cp: [[1010, 700], [1005, 780]], w: 3 }, { cp: [[1140, 700], [1145, 780]], w: 3 }, { cp: [[1060, 780], [1062, 860]], w: 3 }] });
  D(m, 'hood', { poly: [[990, 36], [1160, 36], [1170, 330], [1250, 520], [900, 520], [980, 330]], dir: PI / 2, sp: 8, R: 40, light: WC.light(0, .7, .4), halo: 5, k: .8 });
  const mouth = WC.ellipse(FX, FY, 96, 62, 40); m.fillStyle = '#fff'; m.beginPath(); WC.pathOf(m, mouth); m.fill();
  // flames: black tongues carved back into the white mouth
  for (let i = 0; i < 7; i++) { const x = FX - 70 + i * 23, h = 40 + 30 * Math.abs(Math.sin(i * 2.1 + t * 7)); WC.fillPoly(m, [[[x - 12, FY + 60], [x - 3, FY + 60 - h], [x + 1, FY + 52 - h * .6], [x + 8, FY + 60 - h * .9], [x + 13, FY + 60]]], '#000'); }
  WC.plate(c, [mouth], 1);
  // anvil with the glowing blank
  const anvil = [[700, 690], [935, 690], [1010, 700], [940, 716], [905, 716], [885, 750], [875, 805], [915, 860], [715, 860], [760, 805], [755, 750], [735, 716], [700, 710]];
  D(m, 'anvil', { poly: anvil, dir: 0, sp: 6, R: 24, light: WC.light(.3, -.9, .4), halo: 6 });
  const blank = [[790, 676], [905, 672], [930, 680], [905, 690], [790, 690]];
  WC.fillPoly(m, [blank], '#fff'); WC.plate(c, [blank], 1);
  WC.drawStrokes(m, WC.rays(905, 676, { n: 22, r0: 18, r1: [60, 150], w: 5, seed: 9, a0: PI, a1: PI * 2 }), { t });
  // sparks
  const sp = []; for (let i = 0; i < 46; i++) { const a = PI * (1.05 + .9 * ((i * .618) % 1)), r = 40 + ((i * 37) % 230); sp.push([905 + Math.cos(a) * r, 670 + Math.sin(a) * r * .8, 2.5 + (i % 3)]); }
  WC.drawStrokes(m, WC.flecks(sp, { seed: 3 }), { t }); for (const [x, y, r] of sp) WC.plate(c, [WC.ellipse(x, y, r * 2.2, r * 2.2, 8)], .9);

  m.save(); m.translate(560, 862); m.scale(1.22, 1.22); m.translate(-560, -862);
  // ===== Тоқтарбай (profile → right): a wide trapezoid, leather apron, singed brow, short beard
  D(m, 'fLegB', { lo: .5,  cp: [[540, 630], [610, 630], [640, 740], [660, 840], [700, 862], [600, 862], [590, 760], [552, 690]], a0: PI / 2, sp: 6, R: 26, light: LF, k: .75, amb: .15 });
  // near arm raised with the hammer
  D(m, 'hammerH', { poly: [[606, 182], [700, 222], [694, 236], [600, 196]], dir: .4, sp: 3, R: 5, light: LF, halo: 3 });
  D(m, 'hammer', { cp: [[570, 150], [610, 140], [632, 214], [592, 224]], dir: 1.2, sp: 4, R: 14, light: LF, halo: 4 });
  D(m, 'fArmF', { cp: [[600, 380], [640, 360], [690, 300], [712, 228], [684, 216], [654, 280], [598, 330]], sp: 5, R: 22, light: LF,
    feats: [{ cp: [[640, 352], [668, 306], [690, 250]], w: 2 }] });
  D(m, 'fHandF', { cp: [[672, 206], [706, 200], [722, 226], [708, 246], [680, 242]], white: true, outline: 2.6, sp: 3.5, R: 9, light: LF, lo: .5, halo: 3, feats: [{ dot: [690, 230, 2, 2] }, { dot: [700, 216, 2, 2] }] });

  D(m, 'fArmB', { cp: [[570, 400], [620, 410], [690, 520], [760, 600], [740, 628], [660, 560], [590, 470]], sp: 5, R: 20, light: LF, k: .8 });
  D(m, 'tongs', { poly: [[740, 600], [752, 592], [830, 678], [818, 684]], dir: .85, sp: 3, R: 5, light: LF, halo: 3 });
  D(m, 'fHandB', { cp: [[728, 588], [760, 584], [774, 606], [754, 626], [730, 618]], white: true, outline: 2.6, sp: 3.5, R: 9, light: LF, lo: .5, halo: 3 });
  D(m, 'fTorso', { lo: .5,  cp: [[470, 380], [560, 362], [640, 380], [660, 470], [640, 560], [620, 650], [470, 650], [455, 560], [440, 470]], a0: PI / 2, R: 50, sp: 7, light: LF,
    feats: [{ cp: [[470, 420], [462, 520], [474, 620]], w: 3 }] });
  D(m, 'fLegF', { lo: .5,  cp: [[470, 630], [560, 630], [560, 720], [520, 790], [520, 840], [560, 862], [440, 862], [450, 790], [470, 720]], a0: PI / 2, sp: 6, R: 26, light: LF });
  D(m, 'apron', { lo: .5,  cp: [[580, 420], [655, 440], [668, 560], [672, 700], [676, 800], [570, 806], [560, 700], [560, 560]], dir: PI / 2 + .04, sp: 6, R: 30, light: LF,
    feats: [{ cp: [[562, 640], [620, 642], [672, 640]], w: 6, black: true }, { cp: [[600, 470], [606, 600], [612, 790]], w: 2, seg: [60, 160] }, { dot: [625, 720, 9, 6], white: true }, { dot: [596, 560, 6, 4], white: true }] });
  // head: shaved, soot-dark taqiya, small eyes squinting at the fire
  D(m, 'fHead', { cp: [[556, 300], [570, 270], [604, 262], [628, 276], [636, 300], [642, 318], [650, 330], [642, 336], [640, 352], [626, 366], [600, 372], [574, 366], [556, 340]], white: true, outline: 3.2, halo: 4, sp: 4, R: 26, res: 1, light: LF, amb: .15, lo: .45, dir: 'contour',
    feats: [{ cp: [[606, 306], [618, 302], [632, 306]], w: 6 }, { cp: [[624, 304], [632, 306]], w: 2, cut: true }, { dot: [622, 316, 3.6, 2] }, { cp: [[577, 318], [569, 328], [571, 344], [580, 350]], w: 3 }, { cp: [[641, 334], [634, 338]], w: 2 }] });
  D(m, 'taqiya', { cp: [[552, 300], [560, 268], [590, 254], [624, 260], [638, 286], [600, 286]], dir: 0, sp: 5, R: 16, light: LF, halo: 3 });
  D(m, 'fBeard', { cp: [[590, 346], [614, 352], [640, 348], [648, 362], [640, 392], [616, 408], [592, 396], [580, 372]], dir: PI / 2 + .2, sp: 5, R: 14, light: LF, lo: .2, halo: 2 });
  m.restore();
  m.save(); m.translate(1380, 862); m.scale(1.3, 1.3); m.translate(-1380, -862);
  // ===== the boy (profile → left), kneeling at the bellows: shaved head, aidar lock, oversized shapan
  const bel = [[1180, 700], [1236, 662], [1300, 668], [1296, 760], [1236, 762], [1180, 722]];
  D(m, 'bellows', { poly: bel, dir: PI / 2, sp: 5, R: 20, light: LB, halo: 5, feats: [{ cp: [[1250, 668], [1246, 760]], w: 3 }, { cp: [[1270, 668], [1268, 760]], w: 3 }] });
  D(m, 'bLegs', { lo: .5,  cp: [[1330, 780], [1450, 770], [1480, 830], [1470, 862], [1300, 862], [1300, 820]], a0: 0, sp: 6, R: 22, light: LB });
  D(m, 'bTorso', { lo: .5,  cp: [[1340, 610], [1410, 606], [1440, 680], [1460, 760], [1452, 800], [1330, 806], [1312, 720]], a0: PI / 2, R: 34, sp: 6, light: LB,
    feats: [{ cp: [[1352, 618], [1336, 700], [1330, 790]], w: 2.5 }] });
  D(m, 'bArm', { cp: [[1352, 640], [1384, 650], [1360, 704], [1312, 720], [1296, 700], [1330, 676]], sp: 5, R: 16, light: LB, feats: [{ cp: [[1312, 702], [1326, 716]], w: 3 }] });
  D(m, 'bHand', { cp: [[1282, 690], [1306, 686], [1314, 708], [1296, 720], [1280, 712]], white: true, outline: 2.4, sp: 3, R: 7, light: LB, lo: .5, halo: 3 });
  D(m, 'bHead', { cp: [[1392, 560], [1388, 528], [1366, 506], [1336, 504], [1314, 520], [1306, 544], [1298, 556], [1306, 562], [1304, 580], [1314, 596], [1336, 606], [1366, 602], [1386, 586]], white: true, outline: 3, halo: 4, sp: 4, R: 22, res: 1, light: LB, amb: .2, lo: .45, dir: 'contour',
    feats: [{ cp: [[1314, 538], [1326, 532], [1340, 536]], w: 6 }, { dot: [1322, 550, 4.2, 3] }, { cp: [[1370, 548], [1378, 558], [1376, 574], [1368, 580]], w: 3 }, { cp: [[1310, 584], [1322, 582]], w: 2.4 }, { cp: [[1306, 562], [1312, 566]], w: 2 }] });
  D(m, 'aidar', { cp: [[1350, 506], [1340, 488], [1318, 478], [1296, 486], [1310, 492], [1328, 500], [1336, 510]], dir: PI * .9, sp: 3, R: 8, light: LB, halo: 3 });
  m.restore();
  end();
  return P.render(M, C, { seed: 3, plate: '#C8502A' });
}

// ---------------------------------------------------------------- RIDGE: the red tassel and the match-cord on the ridge, father and son in the snow
function ridge(t) {
  begin();
  const ridgeY = x => 560 - 70 * Math.exp(-(((x - 1300) / 420) ** 2)) + 14 * Math.sin(x / 90);
  // sky: wood near the top, horizontal cuts widening toward the horizon (snow-light), stab-cut stars above
  const sky = new WC.Region([[[36, 36], [1884, 36], [1884, 640], [36, 640]]], { res: 3 });
  WC.drawStrokes(m, WC.hatch(sky, { dir: () => .01, tone: (x, y) => Math.max(0, Math.min(1, (y - 40) / 520)) ** 1.3, sp: 10, lo: .08, hi: .98, seg: [80, 260], gap: [6, 24], seed: 12 }), { t });
  const stars = []; for (let i = 0; i < 90; i++) stars.push([36 + (i * 397.3) % 1848, 50 + ((i * 211.7) % 260), 1.2 + (i % 4) * .7]);
  WC.drawStrokes(m, WC.flecks(stars, { seed: 7, angle: .3 }), { t });
  const moon = WC.ellipse(420, 190, 52, 52, 40); WC.fillPoly(m, [moon], '#fff'); WC.fillPoly(m, [WC.ellipse(442, 178, 46, 48, 40)], '#000');
  // the far ridge: uncut black mass
  const rp = [[36, 948]]; for (let x = 36; x <= 1884; x += 12) rp.push([x, ridgeY(x)]); rp.push([1884, 948]);
  WC.fillPoly(m, [rp], '#000');
  // the rider on the crest, black against the light band; tassel and smouldering cord are the only colour
  const RX = 1300, RY = ridgeY(1300) + 2, k = 1.9;
  const Q = pts => pts.map(([x, y]) => [RX + x * k, RY + y * k]);
  const horse = Q([[-70, 0], [-66, -34], [-58, -44], [-30, -52], [30, -54], [52, -66], [70, -92], [84, -96], [96, -84], [86, -78], [78, -64], [66, -44], [62, -20], [60, 0], [54, 0], [50, -26], [40, -30], [30, -6], [24, 0], [18, 0], [22, -26], [-30, -24], [-40, -2], [-46, 0], [-52, 0], [-50, -24], [-60, -20], [-64, 0]]);
  const tail = Q([[-64, -44], [-84, -30], [-92, -6], [-80, -16], [-70, -34]]);
  const man = Q([[-20, -52], [-22, -82], [-12, -106], [-2, -112], [10, -106], [16, -84], [18, -52]]);
  const hat = Q([[-14, -108], [-16, -124], [-4, -134], [10, -128], [14, -110]]);
  for (const p of [horse, tail, man, hat]) WC.drawStrokes(m, WC.cutAlong(WC.offsetPoly(p, 3), { closed: true, w: 5, seg: [60, 200], gap: [0, 2], seed: 3 }), { t });
  WC.fillPoly(m, [horse, tail, man, hat], '#000', 'nonzero');
  WC.drawStrokes(m, WC.cutAlong(Q([[-40, -70], [30, -96], [96, -124]]), { w: 5, kind: 'k', seed: 9 }), { t: 1e9, color: '#000' });
  WC.drawStrokes(m, WC.cutAlong(Q([[-40, -64], [30, -90], [96, -118]]), { w: 2, kind: 'k', seed: 9 }), { t });
  const tassel = Q([[-6, -134], [2, -146], [-10, -150], [-14, -140]]); WC.fillPoly(m, [tassel], '#fff'); WC.plate(c, [tassel], 1);
  const ember = WC.ellipse(RX + 20 * k, RY - 80 * k, 7, 7, 10); WC.fillPoly(m, [ember], '#fff'); WC.plate(c, [WC.ellipse(RX + 20 * k, RY - 80 * k, 10, 10, 10)], 1);
  WC.drawStrokes(m, WC.cutAlong([[RX + 20 * k, RY - 86 * k], [RX + 14 * k, RY - 110 * k], [RX + 26 * k, RY - 132 * k], [RX + 16 * k, RY - 160 * k]], { w: 2.4, kind: 'k', seg: [10, 24], gap: [4, 10], seed: 4 }), { t });
  // the near slope: snow carved white, fall-line cuts, a trail of hoof-prints
  const sl = [[36, 948], [36, 700], [500, 660], [1000, 690], [1500, 740], [1884, 720], [1884, 948]];
  WC.fillPoly(m, [sl], '#000');
  WC.drawStrokes(m, WC.hatch(new WC.Region([sl], { res: 3 }), { dir: (x, y) => .06 + .1 * Math.sin(x / 300), tone: (x, y) => .82 - .35 * Math.max(0, (y - 760) / 200), sp: 8, lo: .05, hi: .98, seg: [60, 240], gap: [3, 12], seed: 5 }), { t });
  const prints = []; for (let i = 0; i < 14; i++) prints.push([1880 - i * 70 - (i % 2) * 18, 760 + i * 6 + (i % 2) * 14, 5]);
  for (const [x, y] of prints) WC.fillPoly(m, [WC.ellipse(x, y, 11, 6, 12)], '#000');
  // foreground: father and son pressed into the snow (black on white), father's white hand over the boy's mouth
  const fBody = [[120, 900], [180, 846], [330, 812], [520, 806], [640, 824], [700, 862], [690, 948], [120, 948]];
  D(m, 'fBodyR', { poly: fBody, dir: 0, sp: 8, R: 30, light: WC.light(-.4, -.9, .3), lo: .55, halo: 7 });
  D(m, 'fHeadR', { cp: [[560, 800], [580, 772], [618, 764], [650, 778], [660, 806], [640, 826], [600, 830], [568, 822]], dir: PI / 2, sp: 6, R: 18, light: WC.light(-.4, -.9, .3), lo: .55, halo: 6 });
  D(m, 'bodyB', { poly: [[640, 948], [680, 880], [780, 852], [900, 860], [960, 900], [980, 948]], dir: 0, sp: 8, R: 30, light: WC.light(.3, -.9, .3), lo: .55, halo: 7 });
  D(m, 'tymaq', { cp: [[790, 860], [800, 820], [830, 796], [872, 794], [902, 812], [912, 846], [900, 872], [850, 880]], dir: PI / 2, sp: 4, R: 22, light: WC.light(.4, -.9, .4), halo: 6, lo: .3,
    feats: [] });
  D(m, 'earL', { poly: [[812, 812], [812, 768], [842, 800]], dir: PI / 2, sp: 3, R: 6, halo: 4 });
  D(m, 'earR', { poly: [[872, 798], [890, 756], [902, 806]], dir: PI / 2, sp: 3, R: 6, halo: 4 });
  D(m, 'bFaceR', { cp: [[890, 846], [918, 836], [944, 846], [946, 874], [920, 890], [894, 882]], white: true, outline: 2.6, sp: 3, R: 10, light: WC.light(.6, -.5, .5), lo: .5, halo: 4,
    feats: [{ cp: [[904, 850], [916, 846], [928, 850]], w: 4 }, { dot: [918, 858, 4.4, 3.6] }, { dot: [919, 857, 1.6, 1.6], white: true }] });
  D(m, 'fArmR', { cp: [[640, 836], [760, 830], [880, 860], [930, 874], [924, 892], [870, 884], [760, 858], [650, 862]], dir: 0, sp: 6, R: 14, light: WC.light(-.3, -.9, .3), lo: .55, halo: 5 });
  D(m, 'fHandR', { cp: [[912, 868], [956, 862], [972, 880], [960, 902], [918, 900]], white: true, outline: 2.8, sp: 3.5, R: 10, light: WC.light(.6, -.4, .5), lo: .5, halo: 4, feats: [{ cp: [[926, 878], [958, 874]], w: 1.8 }, { cp: [[924, 888], [960, 886]], w: 1.8 }] });
  end();
  return P.render(M, C, { seed: 5, plate: '#C8201E' });
}

const F = { forge, ridge };
window.render = t => { const out = F[qs.get('f') || 'forge'](t ?? 1e9); G.drawImage(out, 0, 0); };
window.DUR = 1; window.READY = true;
