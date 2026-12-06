"""Voice every chapter-1 line (Kazakh) with Piper ISSAI kk_KZ voices (CC BY 4.0).
src/lines.json -> voice/L###.wav + voice/voice.json [{page, panel, role, kk, ru, wav, dur}]
Run with .venv-tts/bin/python."""
import json, os, re, subprocess, wave
from piper import PiperVoice, SynthesisConfig

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'voice'); os.makedirs(OUT, exist_ok=True)
V = PiperVoice.load(os.path.join(HERE, 'tts', 'kk_KZ-issai-high.onnx'))

# role -> (speaker_id, semitones, length_scale)  (same casting as the flat chapter-1 video)
ROLES = {
    'narr': (1, -2, 1.12), 'buqar': (1, -4, 1.22), 'father': (0, -1, 1.05),
    'boy': (4, 2, 1.0), 'musa': (2, 3, 1.0), 'mother': (3, 0, 1.05), 'bota': (5, 5, 0.95),
    'kids': (5, 3, 0.95), 'seit': (1, -3, 1.18), 'ali': (0, 1, 0.95), 'warrior': (0, -3, 1.0),
    'crowd': (1, 1, 1.0),
}


def clean(t):
    t = t.replace(',,', ',').replace('—', ',').replace('„', '').replace('“', '').replace('…', '...')
    return re.sub(r'\s+', ' ', t).strip()


def pitch(src, dst, semis):
    if semis == 0:
        os.replace(src, dst); return
    r = 2 ** (semis / 12)
    sr = 22050
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af',
                    f'asetrate={sr*r:.0f},aresample={sr},atempo={1/r:.5f}', dst], check=True)
    os.remove(src)


def main():
    L = json.load(open(os.path.join(HERE, 'src', 'lines.json')))
    order = sorted(L, key=lambda k: int(k.split('-')[0]))
    res, n = [], 0
    for page in order:
        for pan, _, role, kk, ru in L[page]:
            sid, semis, ls = ROLES[role]
            wav = os.path.join(OUT, f'L{n:03d}.wav'); tmp = wav + '.tmp.wav'
            if not os.path.exists(wav):
                with wave.open(tmp, 'wb') as w:
                    V.synthesize_wav(clean(kk), w, syn_config=SynthesisConfig(
                        speaker_id=sid, length_scale=ls, noise_scale=0.6, noise_w_scale=0.7))
                pitch(tmp, wav, semis)
            with wave.open(wav) as w:
                dur = w.getnframes() / w.getframerate()
            res.append(dict(page=page, panel=pan, role=role, kk=kk, ru=ru, wav=f'voice/L{n:03d}.wav', dur=round(dur, 3)))
            n += 1
    json.dump(res, open(os.path.join(OUT, 'voice.json'), 'w'), ensure_ascii=False, indent=1)
    print(n, 'lines', round(sum(r['dur'] for r in res), 1), 's')


if __name__ == '__main__':
    main()
