"""Score + foley + voice from timeline.json -> out/mix.wav (48 kHz stereo).
Score: dombra (plucked waveguide, pipa model tuned low and dry), a bowed qobyz-like drone (synth), frame drum (synth)."""
import json, os, sys
import numpy as np
import soundfile as sf, soxr
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx as S
import pluck as P
SR = S.SR
T = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = T['dur'] + .5
N = int(DUR * SR)
rng = np.random.default_rng(7)

voice = np.zeros((N, 2)); fol = np.zeros((N, 2)); amb = np.zeros((N, 2)); mus = np.zeros((N, 2))
pages = T['pages']
def page_t(key): return next(p for p in pages if p['key'] == key)
def span(a, b):   # time span from page a start to page b end
    return page_t(a)['t0'] - .7, page_t(b)['t1']

# ---------- voice ----------
VOL = {'narr': 1.0, 'buqar': 1.0, 'father': 1.0, 'boy': .95, 'musa': .95, 'mother': .95, 'bota': .9, 'kids': .9,
       'seit': 1.0, 'ali': 1.0, 'warrior': 1.0, 'crowd': .85}
PAN = {'kids': -.15, 'crowd': .15, 'bota': -.1}
vmask = np.zeros(N)
for e in T['ev']:
    if e['type'] != 'voice': continue
    x, sr = sf.read(os.path.join(HERE, e['wav']))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR)
    x = S.hp(x, 90)
    x = x / (np.abs(x).max() + 1e-9)
    x = S.compress(x, thr=.3, ratio=3)
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .12 * VOL[e['role']]
    if e['role'] in ('crowd', 'kids'):      # a little room
        x = x + np.concatenate([np.zeros(int(.03 * SR)), x[:-int(.03 * SR)]]) * .35
    S.add(voice, x, e['t'], 1.0, PAN.get(e['role'], 0))
    a, b = int(e['t'] * SR), int((e['t'] + e['dur']) * SR); vmask[a:b] = 1
# ducking envelope (music −10 dB under voice), smoothed
k = int(.25 * SR); env = np.convolve(vmask, np.ones(k) / k, 'same'); duck = 1 - .68 * np.clip(env * 1.6, 0, 1)

# ---------- ambience ----------
def bed(d, lo, hi):
    x = S.bp(rng.standard_normal(int(d * SR)), lo, hi, 2)
    lfo = 1 + .35 * np.sin(2 * np.pi * np.arange(len(x)) / SR * .13 + rng.random() * 6)
    return x / (np.abs(x).max() + 1e-9) * lfo
def lay(buf, x, t0, t1, g, fade=1.0):
    n = int((t1 - t0) * SR); x = x[:n]
    f = int(min(fade, (t1 - t0) / 3) * SR)
    w = np.ones(len(x)); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
    S.add(buf, x * w, t0, g, 0)
WIND = bed(DUR, 180, 1400)
SEC = [(0, T['open'] + .5, .05),                      # opening sheet
       (*span('1', '5'), .035), (*span('6', '13'), .03), (*span('14', '20'), .025), (*span('21', '33'), .025),
       (*span('34', '49'), .045), (*span('50', '52'), .035)]
for a, b, g in SEC: lay(amb, WIND, a, b + .7, g, 1.2)
for a, b in [span('7', '9'), span('26', '26'), span('28', '29')]:
    lay(amb, S.roar(b - a + 1, 1), a, b + 1, .05, .8)                     # forge fire
lay(amb, S.lp(rng.standard_normal(int(14 * SR)), 900), *span('4', '4'), .012, 1)   # crowd murmur

# ---------- foley ----------
def brush():
    d = .16; x = S.bp(rng.standard_normal(int(d * SR)), 1800, 6500) * np.sin(np.pi * S.t_(d) / d) ** 1.5
    return x / np.abs(x).max()
def clank(p=1.0):
    d = .9; tt = S.t_(d)
    x = sum(a * np.sin(2 * np.pi * f * p * tt + rng.random() * 6) * S.env_exp(d, tau) for f, a, tau in [(1180, 1, .25), (2650, .6, .14), (3970, .4, .09), (740, .4, .3), (5300, .25, .05)])
    x += S.hp(rng.standard_normal(len(tt)), 2000) * S.env_exp(d, .006) * 1.5
    return x / np.abs(x).max()
def bark():
    d = .32; tt = S.t_(d); f0 = 330 * (1 + .35 * np.exp(-tt / .05))
    src = 2 * ((np.cumsum(f0) / SR) % 1) - 1
    x = S.bp(src, 450, 1600) + S.bp(rng.standard_normal(len(tt)), 600, 2500) * .4
    return x * np.minimum(1, tt / .01) * np.exp(-tt / .07) / 1.2
def hoof():
    d = .12; tt = S.t_(d)
    x = np.sin(2 * np.pi * 180 * tt) * S.env_exp(d, .02) + S.bp(rng.standard_normal(len(tt)), 300, 1800) * S.env_exp(d, .01)
    return x / np.abs(x).max()
def crunch():
    d = .25; x = S.bp(rng.standard_normal(int(d * SR)), 900, 5000) * (rng.random(int(d * SR)) > .7) * np.sin(np.pi * S.t_(d) / d)
    return x / (np.abs(x).max() + 1e-9)
B = [brush() for _ in range(6)]
for i, e in enumerate(T['ev']):
    t = e['t']
    if e['type'] == 'brush': S.add(fol, B[i % 6], t - .08, .05, rng.uniform(-.3, .3))
    elif e['type'] == 'paper': S.add(fol, S.whoosh(.6, 1), t + .05, .05, 0)
    elif e['type'] == 'hit': S.add(fol, S.thump(1, 60), t, .35 * e['v']); S.add(fol, S.hp(S.crash(1), 300), t, .1 * e['v'])
    elif e['type'] == 'era':
        S.add(fol, S.ignite(1), t, .3); S.add(fol, S.whoosh(1.0, 1), t + .05, .1)
# scene foley tied to pages
def beats_of(key): return page_t(key)['beats']
for key in ['7', '8', '28', '29']:
    for b in beats_of(key):
        for j in range(2 if b.get('fire') else 0): S.add(fol, clank(1 + .05 * j), b['t0'] + .45 + j * .55, .12, .2)
S.add(fol, S.thump(1, 55), beats_of('8')[4]['t0'] + .15, .5)                      # the hammer falls: Дүңк!
for b in beats_of('10') + beats_of('11'):
    S.add(fol, crunch(), b['t0'] + .3, .06, rng.uniform(-.4, .4))
for key in ['35', '36', '37']:                                                    # dogs, J-cut: they start before their page
    a, z = page_t(key)['t0'] - (1.0 if key == '36' else 0), page_t(key)['t1']
    tt = a
    while tt < z:
        S.add(fol, bark(), tt, .07 if key != '36' else .12, rng.uniform(-.6, .6)); tt += rng.uniform(.35, .9)
for key in ['44', '45', '47']:                                                    # hooves in the snow
    a, z = page_t(key)['t0'] - (1.2 if key == '44' else 0), page_t(key)['t1']
    tt = a
    while tt < z:
        S.add(fol, hoof(), tt, .05, .3); S.add(fol, hoof(), tt + .17, .04, .3); tt += .62
for key in ['46']:                                                                # held breath: heartbeat
    for j in range(8): S.add(fol, S.heartbeat(1), page_t(key)['t0'] + j * .8, .25)

# ---------- score ----------
def dombra(p, v=.6): return P.pluck('pipa', p, None, v, t60=1.6, bright=.55, damp=.25)
def strum2(ps, v=.6, up=False): return P.strum('pipa', ps, None, v, spread=.018, up=up, t60=1.6, bright=.55, damp=.25)
cache = {}
def D(*ps, v=.6, up=False):
    k = (ps, round(v, 2), up)
    if k not in cache: cache[k] = strum2(ps, v, up) if len(ps) > 1 else dombra(ps[0], v)
    return cache[k]
def drone(d, f=73.4, g=1.0):
    tt = S.t_(d); vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * tt)
    ph = np.cumsum(f * vib) / SR
    saw = sum((1 / n) * np.sin(2 * np.pi * n * ph) * (1 if n % 2 else .7) for n in range(1, 14))
    x = S.bp(saw, 120, 2400) + S.bp(rng.standard_normal(len(tt)), 300, 1800) * .05    # bow noise
    x = x / np.abs(x).max()
    sw = .75 + .25 * np.sin(2 * np.pi * tt / 7.0)
    return x * sw * g
def fdrum(v=1.0):
    d = .5; tt = S.t_(d)
    x = np.sin(2 * np.pi * 95 * tt * (1 - .2 * tt)) * S.env_exp(d, .12) + S.bp(rng.standard_normal(len(tt)), 200, 900) * S.env_exp(d, .03) * .5
    return x / np.abs(x).max() * v

BPM = 84; beat = 60 / BPM
# opening: one strum on each slammed word
S.add(mus, D('D3', 'A3', 'D4', v=.8), .7, 1.1); S.add(mus, D('A2', 'E3', 'A3', v=.8), 1.25, 1.1)
# I (1781): drone + a sparse dombra phrase every two bars
a, z = span('1', '5'); lay(mus, drone(z - a + 2, 73.4), a, z + 1.5, .05, 2)
PH = [('D4',), ('E4',), ('F4',), ('E4',), ('D4', 'A3'), ('C4',), ('D4',), ('A3', 'D4')]
tt = a + .5; i = 0
while tt < z:
    for j, ps in enumerate(PH[:4] if i % 2 == 0 else PH[4:]): S.add(mus, D(*ps, v=.45), tt + j * beat, .7, -.2)
    tt += 8 * beat; i += 1
# II: dombra ostinato (D–A open fifths, down-up strokes in a 3+3+2 pattern), with frame drum on the play pages
def ostinato(a, z, g=.8, drum=False):
    pat = [(0, ('D3', 'A3'), False, .7), (.75, ('D3', 'A3'), True, .4), (1.5, ('D3', 'A3'), False, .6), (2.25, ('E3', 'A3'), True, .4),
           (3, ('D3', 'A3'), False, .55), (3.5, ('C3', 'G3'), True, .4)]
    tt = a; bar = 0
    while tt < z:
        for off, ps, up, v in pat:
            if tt + off * beat < z: S.add(mus, D(*ps, v=v, up=up), tt + off * beat, g, -.15)
        if drum:
            for off, v in [(0, 1), (1.5, .6), (3, .8)]: S.add(mus, fdrum(v), tt + off * beat, .12, .1)
        tt += 4 * beat; bar += 1
for (ka, kb, drum) in [('6', '9', False), ('10', '12', True), ('13', '13', False), ('21', '33', False)]:
    a, z = span(ka, kb); ostinato(a, z, .7, drum)
# Orbulaq story (14–20): drone a fifth lower + slow frame drum (a march heard from far away)
a, z = span('14', '20'); lay(mus, drone(z - a + 2, 55.0), a, z + 1, .06, 2)
tt = a
while tt < z: S.add(mus, fdrum(.9), tt, .14, 0); S.add(mus, fdrum(.5), tt + beat * 1.5, .1, 0); tt += 4 * beat
# III night: low drone only; it stops for the two silences
a, z = span('34', '49'); lay(mus, drone(z - a + 2, 49.0, 1), a, z, .05, 3)
# IV: the dombra phrase returns, slower; last pluck on the end box
a, z = span('50', '52'); lay(mus, drone(z - a + 4, 73.4), a, T['dur'], .04, 2)
tt = a + .3
for ps in PH + PH[:4]:
    S.add(mus, D(*ps, v=.45), tt, .7, -.2); tt += beat * 1.5
S.add(mus, D('D3', 'A3', 'D4', v=.75), page_t('52')['beats'][2]['t0'] + .4, 1.0)

# silences: everything but the voice dips to near nothing around these moments
def silence(t0, t1, depth=.06):
    a, b = int(t0 * SR), int(t1 * SR); f = int(.25 * SR)
    g = np.ones(N); g[a:b] = depth
    g[max(0, a - f):a] = np.linspace(1, depth, a - max(0, a - f)); g[b:b + f] = np.linspace(depth, 1, min(f, N - b))
    return g
G = np.ones(N)
b49 = beats_of('49'); G *= silence(b49[2]['lines'][0]['t1'], b49[2]['t1'])         # after «Жоңғар.»
b48 = beats_of('48'); G *= silence(b48[2]['t0'] - 1.0, b48[2]['t0'] + .35)            # before the hoof prints
b25 = beats_of('25'); G *= silence(b25[2]['lines'][-1]['t1'] + .2, b25[2]['t1'], .25)  # after «Есім — киім емес, жол»

mus *= (duck * G)[:, None]; amb *= G[:, None]; fol *= np.maximum(G, .3)[:, None]
mix = voice + mus * .55 + amb + fol
mix = np.stack([S.limit(mix[:, c], .9) for c in range(2)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
# band balance check
lo = np.sqrt(np.mean(S.lp(mix[:, 0], 120) ** 2)); al = np.sqrt(np.mean(mix[:, 0] ** 2))
print('mix', round(DUR, 1), 's; low band', round(20 * np.log10(lo / al), 1), 'dB re full')
