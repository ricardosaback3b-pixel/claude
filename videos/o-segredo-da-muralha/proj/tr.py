from faster_whisper import WhisperModel
import json
import soundfile as sf, numpy as np
from scipy.signal import resample_poly
a,sr=sf.read("vo.wav",dtype="float32")
A=resample_poly(a,160,sr//100).astype(np.float32)
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,_=m.transcribe(A,language="pt",word_timestamps=True)
W=[];txt=[]
for s in segs:
    txt.append(s.text)
    for w in s.words: W.append({"w":w.word.strip(),"t0":round(w.start,2),"t1":round(w.end,2)})
json.dump(W,open("words.json","w"),ensure_ascii=False)
print("".join(txt))
