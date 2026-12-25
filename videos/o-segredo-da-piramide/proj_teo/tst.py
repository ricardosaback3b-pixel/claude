import subprocess, sys, soundfile as sf, numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel('small', compute_type='int8')
for i, txt in enumerate(sys.argv[1:]):
    subprocess.run(['python3', '-m', 'piper', '-m', '/home/claude/claude/3d/voz/pt_BR-faber-medium.onnx', '--length-scale', '0.88', '-f', f'/tmp/t{i}.wav'], input=txt.encode(), check=True, capture_output=True)
    a, sr = sf.read(f'/tmp/t{i}.wav', dtype='float32'); a = resample_poly(a, 16000, sr).astype(np.float32)
    s, _ = m.transcribe(a, language='pt', beam_size=5)
    print(txt, '||', ' '.join(x.text.strip() for x in s))
