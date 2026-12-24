"""What the scripts that cut the game's recorded sounds share: load a
download, shape it, and save it as the game plays it (mono 44.1 kHz, peak
-1 dBFS, a 5 ms ramp at each end, AAC .m4a). Each script is run as

    python3 scripts/sounds/<script>.py <downloads> <out>

Needs numpy, librosa, soundfile and ffmpeg."""
import numpy as np, librosa, soundfile as sf, subprocess, os, sys
DL, OUT = sys.argv[1], sys.argv[2]; SR = 44100
os.makedirs(OUT, exist_ok=True)
def load(p, a=0.0, b=None):
    y,_=librosa.load(f"{DL}/{p}", sr=SR, mono=True, offset=a, duration=None if b is None else b-a)
    return y
def fade(y, fin, fout):
    y=y.copy(); n=len(y)
    i=int(fin*SR); o=int(fout*SR)
    if i: y[:i]*=np.sin(np.linspace(0,np.pi/2,i))**2
    if o: y[n-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    return y
def shift(y, semis): return librosa.effects.pitch_shift(y, sr=SR, n_steps=semis)
def resample_pitch(y, factor):
    # Pitch and speed together, as a sped-up recording (a bell stays a bell).
    return librosa.resample(y, orig_sr=SR*factor, target_sr=SR)
def mix(*parts):
    n=max(int(at*SR)+len(y) for y,at,g in parts); out=np.zeros(n)
    for y,at,g in parts:
        i=int(at*SR); out[i:i+len(y)]+=y*g
    return out
def save(name, y):
    y=y-np.mean(y); y=y/(np.max(np.abs(y))+1e-9)*10**(-1/20)
    r=int(0.005*SR); y[:r]*=np.linspace(0,1,r); y[-r:]*=np.linspace(1,0,r)
    wav=f"{OUT}/{name}.wav"; sf.write(wav, y.astype(np.float32), SR)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",wav,"-c:a","aac","-b:a","96k","-movflags","+faststart",f"{OUT}/{name}.m4a"],check=True)
    print(f"{name}: {len(y)/SR:.2f} s, {os.path.getsize(f'{OUT}/{name}.m4a')} bytes")
