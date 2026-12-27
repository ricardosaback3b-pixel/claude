from faster_whisper import WhisperModel
import json
m=WhisperModel("small",device="cpu",compute_type="int8")
import subprocess,numpy as np
au=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","vo.wav","-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.float32)
seg,_=m.transcribe(au,language="pt",word_timestamps=True)
W=[]
for s in seg:
    print(s.text)
    for w in s.words: W.append({"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)})
json.dump(W,open('words.json','w'),ensure_ascii=False)
