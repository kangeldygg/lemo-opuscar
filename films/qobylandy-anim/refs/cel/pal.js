// Қобыланды colour models (色指定): daylight base → forge (fire from one side) / night
import { hex } from './cel.js';
export const BASE = {
  skin: { f: '#e9b58e', s: '#b97a5c', h: '#f9dcc0', l: '#5a2e1e' },
  scalp: { f: '#d9a888', s: '#a8745e' },
  blush: '#e88a70', lash: '#1a120c',
  hair: { f: '#2a201c', s: '#16100e', h: '#6a5a52', l: '#0e0a08' },
  eye: { f: '#5a3420', s: '#2a160c', h: '#a8703c', l: '#120a06' }, white_eye: '#f8f2ea', mouth: '#8a3a32',
  cap: { f: '#2e2a26', s: '#1a1714', h: '#5c544c', l: '#0c0a08' },
  fur: { f: '#9a8a74', s: '#6a5c4c', h: '#d0c2aa', l: '#3a3024' },
  shirt: { f: '#e8dcc6', s: '#b8a488', h: '#fff6e6', l: '#5a4a38' },
  apron: { f: '#6a4428', s: '#43281a', h: '#9a6a40', l: '#221208' },
  shapan: { f: '#b98a4a', s: '#80582c', h: '#e0b878', l: '#3a2410' },
  pants: { f: '#5a4636', s: '#3a2c22', h: '#806a56', l: '#1a120c' },
  steel: { f: '#6e747c', s: '#3c4046', h: '#c8ccd0', l: '#16181c' },
  wood: { f: '#6a4a30', s: '#432c1c', h: '#9a7250', l: '#1e120a' },
  ember: { f: '#ff8a2a', s: '#d0401a', h: '#fff0a0', l: '#6a1a08' },
  scarlet: { f: '#c8201e', s: '#7a1010', h: '#ff6a4a', l: '#3a0808' },
};
const mul = (c, m) => { const v = hex(c); return '#' + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i]))).toString(16).padStart(2, '0')).join(''); };
export const LIGHTS = {
  day: { lit: [1, 1, 1], shade: [1, 1, 1], line: [1, 1, 1] },
  forge: { lit: [1.06, .88, .7], shade: [.56, .4, .46], line: [.9, .7, .7] },
  night: { lit: [.62, .68, .9], shade: [.34, .36, .6], line: [.6, .6, .9] },
};
export function palette(name) {
  const L = LIGHTS[name], out = {};
  for (const [k, v] of Object.entries(BASE)) {
    if (typeof v === 'string') { out[k] = mul(v, L.lit); continue; }
    out[k] = {}; for (const [kk, c] of Object.entries(v)) out[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
  }
  return out;
}
export const PAL = { day: palette('day'), forge: palette('forge'), night: palette('night') };
PAL.forge.skin = { f: '#f0b488', s: '#9a5a50', h: '#ffe0b0', l: '#4a2418' };
PAL.night.skin = { f: '#b8aab8', s: '#6a6488', h: '#dcd2e0', l: '#2a2440' };
