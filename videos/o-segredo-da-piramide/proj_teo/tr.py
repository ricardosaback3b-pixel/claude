from faster_whisper import WhisperModel
import json
m = WhisperModel('small', compute_type='int8')
VO = json.load(open('vo_teo.json'))
for i in range(len(VO)):
    import soundfile as sf, numpy as np; from scipy.signal import resample_poly; a, sr = sf.read(f'wav/{i:02d}.wav', dtype='float32'); a = resample_poly(a, 16000, sr).astype(np.float32); s, _ = m.transcribe(a, language='pt', beam_size=5)
    print(i, '|', VO[i]['txt'], '||', ' '.join(x.text.strip() for x in s))
