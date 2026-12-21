"""Cut the story's recorded sounds (apps/client/src/sounds/) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack the zips and actions.7z
there, and run:

    python3 scripts/sounds/cut-story-sounds.py <downloads> <out>

Each sound: mono 44.1 kHz, trimmed and shaped, peak -1 dBFS, a 5 ms ramp at
each end, then AAC .m4a (ffmpeg). Its level in the game is its gain in
apps/client/src/sound-files.ts. Needs numpy, librosa and soundfile."""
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

# The Vale's hum: a hummed note, a copy a little flat under it, so it beats.
hum=load("ghostly_humming.ogg",35.48,37.08)
save("story-hum", fade(mix((hum,0,1),(shift(hum,-0.35),0,0.7)),0.45,0.5))
# The sour note: the same hum, bending flat as it goes (pitch glides down 90 cents).
sour=load("ghostly_humming.ogg",35.48,36.48); out=np.zeros_like(sour); n=len(sour); k=8
for j in range(k):
    a=j*n//k; b=min(n,(j+1)*n//k+2048)
    seg=shift(sour[a:b], -0.9*j/(k-1))
    w=np.ones(len(seg))
    if j: w[:2048]=np.linspace(0,1,2048)
    if j<k-1: w[-2048:]=np.linspace(1,0,2048)
    out[a:a+len(seg)]+=seg[:len(out)-a]*w[:len(out)-a]
save("story-sour", fade(out,0.04,0.35))
# A breeze across the road.
save("story-breeze", fade(load("short wind sound.wav",0.0,1.9),0.4,0.6))
# A long, comfortable snore: in, then out.
save("story-snore", fade(load("x-actions/Actions/Sleep Snorf.wav",0.25,2.14),0.05,0.25))
# The ground bursts open: a deep thump, and the crunch of earth over it.
thump=fade(load("Chunky Explosion.mp3",0.0,1.3),0.0,0.7)
crunch=fade(load("x-sfx_breaking_and_falling/bfh1_rock_breaking_01.ogg",0.0,0.6),0.0,0.3)
save("story-burst", mix((thump,0,1),(crunch,0.01,0.5)))
# Dirt pattering down.
save("story-patter", fade(load("x-sfx_breaking_and_falling/bfh1_rock_falling_01.ogg"),0.0,0.25))
# A panel comes in: a page turned.
save("story-turn", fade(load("x-RPGsounds_Kenney/OGG/bookFlip3.ogg"),0.0,0.05))
# A bubble comes in: a small plop.
save("story-pop", fade(load("x-100-CC0-SFX_0/plop_01.ogg",0.0,0.16),0.0,0.06))
# The stars: a bell, sped up to C6, E6 and G6 (its own note is C4, 266 Hz, measured).
bell=load("x-ding_-_starninjas/ding.1.ogg",0.12,2.4)
F0=266.35
def ting(hz, length=0.9): return fade(resample_pitch(bell, hz/F0)[:int(length*SR)],0.0,0.25)
for i,hz in enumerate([1046.5,1318.5,1568.0],1): save(f"star-{i}", ting(hz))
# All three: the tings' bell runs C, E, G and the octave (C7).
# The octave rings longer: the C6 ting shifted up (a sped-up C7 would last 0.3 s).
top=fade(shift(ting(1046.5,1.2),12.0),0.0,0.4)
save("stars-all", mix((ting(1046.5),0,0.8),(ting(1318.5),0.07,0.8),(ting(1568.0),0.14,0.8),(top,0.21,1)))
# A star flies in: a swish.
save("star-fly", fade(load("x-swishes/swishes/swish-9.wav"),0.0,0.05))
