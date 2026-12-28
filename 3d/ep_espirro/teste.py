# testa frases suspeitas: python3 teste.py voz "texto" ["texto2"...]  (2 tomadas cada, ouvido pelo whisper)
import subprocess, sys, wave, os, numpy as np, scipy.signal as ss
from faster_whisper import WhisperModel
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib; FX = {'teo': None, 'lili': 'asetrate=22050*1.2,aresample=22050,atempo=0.85', 'caio': 'asetrate=22050*1.2,aresample=22050,atempo=0.85', 'zeze': 'asetrate=22050*1.1,aresample=22050,atempo=0.86,vibrato=f=5:d=0.1'}
m = WhisperModel('/root/fw-small', compute_type='int8'); q = sys.argv[1]
for t in sys.argv[2:]:
    for k in range(2):
        raw, out = '/tmp/claude-0/t_r.wav', '/tmp/claude-0/t.wav'
        subprocess.run(['python3','-m','piper','-m','../voz/pt_BR-faber-medium.onnx','--length-scale','0.88','-f',raw], input=t.encode(), check=True, capture_output=True)
        subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar','22050','-af',(FX[q]+',' if FX[q] else '')+'loudnorm=I=-18',out], check=True)
        w = wave.open(out); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
        s,_ = m.transcribe(ss.resample_poly(a,16000,22050).astype(np.float32), language='pt')
        print(repr(t), '->', ' '.join(x.text for x in s))
