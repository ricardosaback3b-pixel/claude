from faster_whisper import WhisperModel
import numpy as np,wave,json
w=wave.open('/home/claude/claude/3d/voz/voice.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
import scipy.signal as ss
a=ss.resample_poly(a,16000,22050).astype(np.float32)
m=WhisperModel("small",compute_type="int8")
s,_=m.transcribe(a,language="pt",word_timestamps=True)
ws=[{"w":x.word.strip(),"s":round(x.start,2),"e":round(x.end,2)} for seg in s for x in seg.words]
json.dump(ws,open('/home/claude/claude/3d/voz/words.json','w'),ensure_ascii=False)
print(" ".join(f"{x['w']}@{x['s']}" for x in ws))
