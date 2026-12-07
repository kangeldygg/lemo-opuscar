// Қобыланды · 1-тарау — motion manga from the user's own pages, re-printed as screentone (img/pages/*.png by tools/prep_pages.py).
// One source of truth: timeline.json (timeline.py). World = the pages laid side by side; the camera reads them panel by panel.
import { X, W, H, PAPER, INK, ACC, clamp, lerp, seg, eo, eio, back, rng, boil, focus, sfx, reg, TX, HITS, shake } from './kit.js';

const Q = new URLSearchParams(location.search);
const COLOR = Q.get('bw') !== '1';             // colour pages by default; ?bw=1 = the screentone print
const T = await (await fetch('timeline.json')).json();
const VERT = H > W;
const GAP = 150;                       // paper between two pages in the world
const PG = [];                         // pages with world offsets
let x = 0;
for (const p of T.pages) { PG.push({ ...p, ox: x, oy: -p.size[1] / 2 }); x += p.size[0] + GAP; }
const BEATS = [];
PG.forEach((p, pi) => p.beats.forEach(b => BEATS.push({ ...b, page: pi })));
BEATS.forEach(b => { if (b.hit) HITS.push([b.t0 + .12, b.hit]); });
const IMG = {};
await Promise.all(PG.map(p => new Promise(r => { const im = new Image(); im.onload = () => { IMG[p.key] = im; r(); }; im.onerror = () => { console.error('missing page', p.key); r(); }; im.src = COLOR ? `img/color/${p.key}.jpg` : `img/pages/${p.key}.png`; })));

const FIT = VERT ? .94 : .88, ZMAX = VERT ? 1.25 : 1.15;
// the camera target of a beat: its panel, fitted to the frame
function target(b) {
  const p = PG[b.page], [rx, ry, rw, rh] = b.rect;
  const z = Math.min(FIT * W / rw, FIT * (H * (VERT ? .8 : .86)) / rh, ZMAX);
  // keep the panel a little above centre so the subtitle box never covers its middle
  return { x: p.ox + rx + rw / 2, y: p.oy + ry + rh / 2 + (VERT ? H * .05 : H * .045) / z, z };
}
function pageView(pi) {
  const p = PG[pi], z = Math.min(.92 * W / p.size[0], .9 * H / p.size[1]);
  return { x: p.ox + p.size[0] / 2, y: p.oy + p.size[1] / 2, z };
}
const lerpV = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)) });
function beatAt(t) { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1].t0 <= t) i++; return i; }
const ARRIVE = .38;
function camera(t) {
  const last = BEATS[BEATS.length - 1];
  if (t >= last.t1) {                                    // ending: pull back to the whole last page
    const k = eio(seg(t, last.t1, last.t1 + 1.8));
    return lerpV(target(last), pageView(last.page), k);
  }
  const i = beatAt(t), b = BEATS[i];
  if (t < b.t0 && i === 0) return target(b);
  const held = (bb, tt) => { const v = target(bb); return { ...v, z: v.z * (1 + .035 * seg(tt, bb.t0 + ARRIVE, bb.t1)) }; };
  let A, B;
  if (t >= b.t1 && BEATS[i + 1]) { A = b; B = BEATS[i + 1]; }                 // gap before the next page
  else if (i > 0 && t < b.t0 + ARRIVE) { A = BEATS[i - 1]; B = b; }          // arriving at this panel
  else return held(b, t);
  const from = held(A, A.t1), to = held(B, t);
  const k = eio(seg(t, A.t1, B.t0 + ARRIVE));
  const v = lerpV(from, to, k);
  if (A.page !== B.page) v.z *= 1 - .22 * Math.sin(Math.PI * k);           // across the gutter: a slight pull back
  return v;
}

// panel visibility on a page at time t
function drawPage(pi, t) {
  const p = PG[pi], im = IMG[p.key]; if (!im) return;
  const [pw, ph] = p.size;
  X.save(); X.translate(p.ox, p.oy);
  X.fillStyle = PAPER; X.fillRect(0, 0, pw, ph);
  const started = t >= p.t0 - 1.2;   // page glide in progress
  p.beats.forEach((b, i) => {
    const [rx, ry, rw, rh] = b.rect;
    if (t < b.t0) {
      if (started) {                 // the empty panel: dashed border, waiting to be inked
        X.save(); X.setLineDash([22, 14]); X.lineDashOffset = -boil(t, 8) * 4; X.lineWidth = 5; X.strokeStyle = INK;
        X.globalAlpha = .55; X.strokeRect(rx + 8, ry + 8, rw - 16, rh - 16); X.restore();
      }
      return;
    }
    // ink-in: 0.1 s wipe in the reading direction (left → right), content slams in 60 px
    const k = eo(seg(t, b.t0, b.t0 + .1)), k2 = seg(t, b.t0, b.t0 + .22);
    const sl = (1 - eo(k2)) * 60;
    X.save();
    X.beginPath(); X.rect(rx, ry, rw * k, rh); X.clip();
    X.drawImage(im, rx, ry, rw, rh, rx - sl, ry, rw, rh);
    X.restore();
  });
  X.restore();
}

function world(t, v) {
  const [sx, sy] = shake(t);
  X.save();
  X.translate(W / 2 + sx, H / 2 + sy); X.scale(v.z, v.z); X.translate(-v.x, -v.y);
  // only pages that can be in view
  const hw = W / 2 / v.z + 10;
  PG.forEach((p, pi) => { if (p.ox < v.x + hw && p.ox + p.size[0] > v.x - hw) drawPage(pi, t); });
  X.restore();
}

// impact frame: 2 frames of inverted focus lines
function impact(t, at, seed) {
  if (t < at || t >= at + 2 / 30) return false;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = INK; X.fillRect(0, 0, W, H);
  focus(W / 2, H / 2, W * .14, H * .16, 300, seed, PAPER, 10, Math.hypot(W, H));
  return true;
}

// era change: the old view splits along a slanted gutter and the new page slides in under it
function eraSplit(t, b, prevB) {
  const t0 = prevB.t1, t1 = b.t0;
  const k = eo(seg(t, t0 + .1, t1));
  const a = target(prevB), c = target(b);
  // new view underneath
  world(t, c);
  // old view, clipped to the part of the frame the slanted gutter has not passed yet
  const off = k * (W + H * .4) * 1.05;
  X.save(); X.beginPath();
  X.moveTo(-10, -10); X.lineTo(W + 10 - off, -10); X.lineTo(W + 10 - off - H * .4, H + 10); X.lineTo(-10, H + 10); X.closePath(); X.clip();
  world(t, { ...a, z: a.z * 1.035, x: a.x - off * .15 / a.z });
  X.restore();
  // the gutter itself: paper band with ink edges
  X.save(); X.lineWidth = 7; X.strokeStyle = INK; X.fillStyle = PAPER;
  X.beginPath(); X.moveTo(W + 10 - off, -10); X.lineTo(W + 10 - off - H * .4, H + 10); X.lineTo(W + 46 - off - H * .4, H + 10); X.lineTo(W + 46 - off, -10); X.closePath(); X.fill(); X.stroke();
  X.restore();
}

// Russian subtitles: screen space, the style's narration box laid horizontally
const SUBS = T.cues;
function wrap(txt, maxW) {
  const words = txt.split(' '), out = []; let line = '';
  for (const w of words) { const s = line ? line + ' ' + w : w; if (X.measureText(s).width > maxW && line) { out.push(line); line = w; } else line = s; }
  if (line) out.push(line); return out;
}
function subtitle(t) {
  const c = SUBS.find(c => t >= c.t0 && t < c.t1 && !c.title); if (!c) return;
  const size = VERT ? 44 : 40;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.font = `800 ${size}px Serif`;
  const lines = c.ru.includes(' / ') ? c.ru.split(' / ').flatMap(s => wrap(s, W * (VERT ? .82 : .7))) : wrap(c.ru, W * (VERT ? .82 : .7));
  const lh = size * 1.28, pad = size * .5;
  const w = Math.max(...lines.map(l => X.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.3;
  const k = back(seg(t, c.t0, c.t0 + .14), 1.5);
  const cx = W / 2, by = H - (VERT ? H * .07 : H * .045);
  X.translate(cx, by - h / 2); X.scale(lerp(.8, 1, k), lerp(.8, 1, k)); X.translate(-w / 2, -h / 2);
  X.fillStyle = INK; X.fillRect(8, 8, w, h);
  X.fillStyle = PAPER; X.fillRect(0, 0, w, h);
  X.lineWidth = 5; X.strokeStyle = INK; X.strokeRect(0, 0, w, h);
  X.fillStyle = INK; X.textAlign = 'center'; X.textBaseline = 'middle';
  lines.forEach((l, i) => X.fillText(l, w / 2, pad * .65 + lh * (i + .5)));
  X.restore();
  X.save(); reg('sub' + c.t0, c.ru, cx - w / 2, by - h, cx + w / 2, by); X.restore();
}

// opening: empty sheet, wind; the chapter's first words slam in, letter by letter
function opening(t) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = PAPER; X.fillRect(0, 0, W, H);
  const size = VERT ? 104 : 128;
  const w1 = 'АҚТАБАН', w2 = 'ШҰБЫРЫНДЫ';
  const y1 = H / 2 - size * .75, y2 = H / 2 + size * .45;
  const ft = '900 $px Sans';
  const b1 = sfx(t, w1, W / 2 - (w1.length - 1) * size * .92 * .5, y1, size, .7, { font: ft, sp: .92, stag: .07, seed: 4, wob: .14, from: 1.7, ow: .3, rw: .22 });
  const b2 = sfx(t, w2, W / 2 - (w2.length - 1) * size * .9 * .5, y2, size * .98, 1.25, { font: ft, stag: .06, seed: 9, wob: .14, from: 1.7, ow: .3, rw: .22, fill: ACC, sp: .9 });
  if (t > 1.9) {
    X.font = `italic 700 ${VERT ? 46 : 44}px Serif`; X.fillStyle = INK; X.textAlign = 'center'; X.textBaseline = 'middle';
    X.globalAlpha = eo(seg(t, 1.9, 2.3));
    const s = '«бегство до белых пяток»';
    X.fillText(s, W / 2, y2 + size * 1.05);
    X.globalAlpha = 1;
    const wd = X.measureText(s).width;
    if (t > 2.3) reg('title-ru', s, W / 2 - wd / 2, y2 + size * .8, W / 2 + wd / 2, y2 + size * 1.3);
  }
  if (b1 && t > 1.1) reg('title1', w1, ...b1);
  if (b2 && t > 1.8) reg('title2', w2, ...b2);
  X.restore();
}

function render(t) {
  TX.length = 0;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = PAPER; X.fillRect(0, 0, W, H);
  if (t < T.open - .7) { opening(t); return; }
  const i = beatAt(t), b = BEATS[i], prev = BEATS[i - 1];
  // era change in progress (between the two pages)
  const nb = BEATS[i + 1];
  if (nb && PG[nb.page].era && nb.page !== b.page && t >= b.t1) eraSplit(t, nb, b);
  else if (t < BEATS[0].t0) {                       // title folds away along a slanted gutter into page 1
    world(t, target(BEATS[0]));
    const k = eo(seg(t, T.open - .7, BEATS[0].t0));
    X.save(); X.beginPath(); const off = k * (W + H * .4) * 1.05;
    X.moveTo(-10, -10); X.lineTo(W + 10 - off, -10); X.lineTo(W + 10 - off - H * .4, H + 10); X.lineTo(-10, H + 10); X.closePath(); X.clip();
    opening(t); X.restore();
  } else world(t, camera(t));
  // impact frames on hits and era changes
  for (const bb of BEATS) if (bb.hit && impact(t, bb.t0 + .1, bb.t0 * 10 | 0)) return;
  for (const p of PG) if (p.era && impact(t, p.t0 - .05, p.t0 * 7 | 0)) return;
  subtitle(t);
  if (t > T.open - .7 && t < T.open + .4) {}        // (no subtitle overlap on the title)
}

window.DUR = T.dur;
for (const f of ['800 40px Serif', 'italic 700 40px Serif', '900 40px Sans']) await document.fonts.load(f, 'АҚӘБаб');
await document.fonts.ready;
window.EV = T.ev;
window.TEXTS = () => TX.slice();
window.render = render;
window.READY = true;
