"""Emotional voice for every line: KazEmoTTS (ISSAI) with the cast and acting in src/acting.json.
Step 1 writes tts_jobs.json and runs tools/emo_tts.py (in the KazEmoTTS venv); step 2 shifts pitch per character
and writes voice/L###.wav + voice/voice.json (same format as voice.py).
Usage: python3 voice_emo.py <KazEmoTTS repo> <ckpt dir> <venv python>"""
import json, os, re, subprocess, sys, wave, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
REPO, CK, VPY = sys.argv[1:4]
A = json.load(open(os.path.join(HERE, 'src', 'acting.json')))
L = json.load(open(os.path.join(HERE, 'src', 'lines.json')))
order = sorted(L, key=lambda k: int(k.split('-')[0]))
lines = [(p, *x) for p in order for x in L[p]]


def clean(t):
    t = t.replace(',,', ',').replace('—', ',').replace('„', '').replace('“', '').replace('…', '...')
    t = re.sub(r'\.{2,}', '.', t)
    return re.sub(r'\s+', ' ', t).strip()


jobs = []
for i, (page, pan, _, role, kk, ru) in enumerate(lines):
    c = A['cast'][role]; emo, pace = A['lines'][str(i)]
    jobs.append(dict(id=f'R{i:03d}', text=clean(kk), emo=emo, spk=c['spk'], pace=round(c['pace'] * pace, 3), steps=50, guide=3.0))
RAW = os.path.join(HERE, 'voice_raw')
json.dump(jobs, open(os.path.join(HERE, 'tts_jobs.json'), 'w'), ensure_ascii=False, indent=0)
subprocess.run([VPY, os.path.join(HERE, 'tools', 'emo_tts.py'), REPO, CK, os.path.join(HERE, 'tts_jobs.json'), RAW], check=True)

OUT = os.path.join(HERE, 'voice'); os.makedirs(OUT, exist_ok=True)
FF = shutil.which('ffmpeg')
res = []
for i, (page, pan, _, role, kk, ru) in enumerate(lines):
    semis = A['cast'][role]['semis']; src = os.path.join(RAW, f'R{i:03d}.wav'); dst = os.path.join(OUT, f'L{i:03d}.wav')
    r = 2 ** (semis / 12)
    af = f'asetrate={22050*r:.0f},aresample=22050,atempo={1/r:.5f},' if semis else ''
    # trim the silence the model leaves at both ends
    af += 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-af', af, dst], check=True)
    with wave.open(dst) as w:
        dur = w.getnframes() / w.getframerate()
    res.append(dict(page=page, panel=pan, role=role, kk=kk, ru=ru, wav=f'voice/L{i:03d}.wav', dur=round(dur, 3), emo=jobs[i]['emo']))
json.dump(res, open(os.path.join(OUT, 'voice.json'), 'w'), ensure_ascii=False, indent=1)
print(len(res), 'lines', round(sum(r['dur'] for r in res), 1), 's')
