"""One source of truth: voice/voice.json + src/panels.json -> timeline.json (pages, panel beats, lines, events)."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'src', 'panels.json')))
V = json.load(open(os.path.join(HERE, 'voice', 'voice.json')))
FIRE = json.load(open(os.path.join(HERE, 'src', 'fire.json')))
ORDER = sorted(P, key=lambda k: int(k.split('-')[0]))

OPEN = 4.6          # empty sheet + title before page 1
GLIDE = .38         # camera travel between panels (the panel inks in as the camera arrives)
PAGE_GLIDE = .7     # camera travel across the gutter between pages
LEAD, GAP, TAIL = .15, .25, .3
EMPTY = .85        # panel without a line
# era changes: impact frame + slanted split, a breath before the next page
ERA = {'6': 'Мың жеті жүз жиырма екінші жыл', '50': 'Түркістан, 1781'}
# real silences (seconds of quiet after the panel's last line / before a panel)
AFTER = {('49', 2): 2.2, ('5', 4): 1.0, ('25', 2): 1.6, ('48', 4): 1.2, ('52', 2): 1.5, ('11', 3): .6}
BEFORE = {('48', 2): 1.0, ('36', 0): .6, ('44', 0): .8}
LONG = {('16-17', 0): 2.6, ('16-17', 1): 2.4, ('24', 0): 2.2, ('36', 0): 1.8, ('42', 0): 1.6, ('44', 1): 1.6,
        ('47', 2): 1.6, ('52', 1): 2.0, ('19', 1): 1.3, ('44', 0): 1.5}
# impacts: (page, panel) -> shake strength; also gets an impact frame
HIT = {('6', 2): 26, ('8', 4): 30, ('11', 1): 18, ('11', 3): 22, ('23', 4): 18, ('28', 2): 20, ('36', 0): 16, ('46', 3): 10}

PANEL_FIX = {'voice/L001.wav': 1}
lines_by = {}
for v in V:
    v['panel'] = PANEL_FIX.get(v['wav'], v['panel'])
    lines_by.setdefault(v['page'], []).append(v)

t = OPEN
pages, EV, subs = [], [], []
for pi, key in enumerate(ORDER):
    rects = P[key]['rects']
    if pi > 0:
        t += PAGE_GLIDE
        EV.append(dict(t=t - PAGE_GLIDE, type='paper'))
    era = ERA.get(key)
    if era:
        EV.append(dict(t=t - .05, type='era'))
        t += .7
    pg = dict(key=key, size=P[key]['size'], t0=t, beats=[], era=bool(era))
    lines = lines_by.get(key, [])
    for i, r in enumerate(rects):
        t += BEFORE.get((key, i), 0)
        b = dict(panel=i, rect=r, t0=t, lines=[])
        EV.append(dict(t=t, type='brush', page=key, panel=i))
        if (key, i) in HIT:
            b['hit'] = HIT[(key, i)]
            EV.append(dict(t=t + .12, type='hit', v=HIT[(key, i)] / 30))
        ls = [v for v in lines if min(v['panel'], len(rects) - 1) == i]
        tt = t + GLIDE + LEAD
        for v in ls:
            b['lines'].append(dict(t0=round(tt, 3), t1=round(tt + v['dur'], 3), wav=v['wav'], ru=v['ru'], kk=v['kk'], role=v['role']))
            EV.append(dict(t=round(tt, 3), type='voice', wav=v['wav'], role=v['role'], dur=v['dur']))
            tt += v['dur'] + GAP
        hold = (tt - t - GAP + TAIL) if ls else GLIDE + LONG.get((key, i), EMPTY)
        t += hold + AFTER.get((key, i), 0)
        b['t1'] = t
        if key in FIRE and i in FIRE[key]:
            b['fire'] = True
        pg['beats'].append(b)
    pg['t1'] = t
    pages.append(pg)

END = t + 4.0   # pull back to the last page, hold
EV.append(dict(t=t, type='end'))
# subtitles: Russian, held >= max(1.8 s, line + 0.6 s), never overlapping the next one
cues = [dict(t0=l['t0'], t1=l['t1'], ru=l['ru'], kk=l['kk']) for p in pages for b in p['beats'] for l in b['lines']]
cues.insert(0, dict(t0=1.2, t1=4.3, ru='Ақтабан шұбырынды — «бегство до белых пяток»', kk='Ақтабан шұбырынды', title=True))
for i, c in enumerate(cues):
    want = max(c['t0'] + 1.8, c['t1'] + .6)
    nxt = cues[i + 1]['t0'] - .05 if i + 1 < len(cues) else want
    c['t1'] = round(max(c['t1'] + .1, min(want, nxt)), 3)
json.dump(dict(dur=round(END, 3), open=OPEN, pages=pages, cues=cues, ev=EV), open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False)
print('DUR', round(END, 1), 's =', f'{int(END // 60)}:{END % 60:04.1f}', len(cues), 'cues', sum(len(p["beats"]) for p in pages), 'panels')
