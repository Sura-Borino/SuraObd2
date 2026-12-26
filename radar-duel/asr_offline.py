# Offline stand-in for core/tts/asr_check.py: free (no grammar) decoding with PocketSphinx
import json,sys,os,soundfile as sf,soxr,numpy as np
from pocketsphinx import Decoder
H=os.path.dirname(os.path.abspath(__file__))
for l in json.load(open(H+'/lines.json')):
    x,sr=sf.read(f"{H}/vo/{l['id']}.wav"); x=soxr.resample(x,sr,16000); x=np.pad(x/abs(x).max()*.6,8000)
    d=Decoder(samprate=16000); d.start_utt(); d.process_raw((x*32767).astype('<i2').tobytes(),full_utt=True); d.end_utt()
    print(l['id'],'|',l['text'],'|',d.hyp().hypstr if d.hyp() else None)
