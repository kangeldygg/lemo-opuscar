"""KazEmoTTS (ISSAI, GradTTS + HiFi-GAN) on CPU: Kazakh speech with an emotion and a narrator.
Usage: python emo_tts.py <KazEmoTTS repo> <ckpt dir> <jobs.json> <outdir>
jobs.json: [{"id": "L000", "text": "...", "emo": "sad", "spk": "M1", "pace": 1.0, "steps": 50, "guide": 3.0}]
Emotions: angry, fear, happy, neutral, sad, surprise. Speakers: M1, F1, M2."""
import json, os, sys, types, glob
import numpy as np, soundfile as sf, torch

REPO, CK, JOBS, OUT = sys.argv[1:5]
sys.path.insert(0, REPO)
# monotonic_align is only used in training; stub it so the model imports without building C code
stub = types.ModuleType('model.monotonic_align'); stub.maximum_path = None
sys.modules['model.monotonic_align'] = stub
from model import GradTTSWithEmo
from models import Generator as HiFiGAN
from text import convert_text

cfg = json.load(open(os.path.join(REPO, 'configs', 'train_grad.json')))
model = GradTTSWithEmo(**cfg['model'])
sd = torch.load(glob.glob(os.path.join(CK, 'pt_10000', 'EMA_grad_*.pt'))[0], map_location='cpu')
sd = sd.get('model', sd)
missing = model.load_state_dict(sd, strict=False)
print('model', missing)
model.eval()

class A(dict):
    __getattr__ = dict.__getitem__
h = A(json.load(open(os.path.join(REPO, 'configs', 'hifigan-config.json'))))
voc = HiFiGAN(h)
vs = torch.load(glob.glob(os.path.join(CK, 'pre_trained*', 'g_*'))[0], map_location='cpu')
voc.load_state_dict(vs['generator']); voc.eval(); voc.remove_weight_norm()

EMOS = sorted(['angry', 'surprise', 'fear', 'happy', 'neutral', 'sad'])
SPK = ['M1', 'F1', 'M2']
os.makedirs(OUT, exist_ok=True)
torch.manual_seed(1234)
for j in json.load(open(JOBS)):
    out = os.path.join(OUT, j['id'] + '.wav')
    if os.path.exists(out): continue
    x, xl = convert_text(j['text'])
    with torch.no_grad():
        _, y, _ = model.forward(x, xl, n_timesteps=j.get('steps', 50), temperature=j.get('temp', 1.5), stoc=False,
                                spk=torch.LongTensor([SPK.index(j['spk'])]), emo=torch.LongTensor([EMOS.index(j['emo'])]),
                                length_scale=j.get('pace', 1.0), classifier_free_guidance=j.get('guide', 3.0))
        a = voc(y).squeeze().numpy()
    sf.write(out, (a / max(1e-6, np.abs(a).max()) * .9).astype(np.float32), 22050)
    print(j['id'], j['emo'], j['spk'], round(len(a) / 22050, 2), flush=True)
