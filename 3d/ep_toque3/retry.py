# regera falas que o Whisper não reconhece bem (o Piper varia a cada geração)
import sys, os, subprocess, re, soundfile as sf, numpy as np, scipy.signal as ss
from faster_whisper import WhisperModel
sys.path.insert(0, '.'); from falas import FALAS
m = WhisperModel(os.environ.get('FW_MODEL','small'), compute_type='int8')
norm = lambda s: re.sub(r'[^a-zà-ú0-9 ]', '', s.lower().replace('-', ' ')).split()
for spec in sys.argv[1:]:
    i, must = spec.split(':', 1); i = int(i)
    for k in range(6):
        os.remove(f'wav/l{i:02d}.wav') if os.path.exists(f'wav/l{i:02d}.wav') else None
        subprocess.run(['python3', 'voz.py'], capture_output=True)
        a, sr = sf.read(f'wav/l{i:02d}.wav', dtype='float32')
        txt = ' '.join(s.text for s in m.transcribe(ss.resample_poly(a, 16000, sr).astype(np.float32), language='pt')[0])
        ok = all(w in norm(txt) for w in must.split(','))
        print(i, k, ok, txt); 
        if ok: break
