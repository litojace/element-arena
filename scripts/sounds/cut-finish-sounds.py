"""Cut the knockout finishes' recorded sounds (apps/client/src/sounds/) from
CC0 files. Sources, authors and licences: apps/client/src/sounds/CREDITS.md.
Download those files (unchanged) into one folder and unpack each zip into
x-<its name> there, then:

    python3 scripts/sounds/cut-finish-sounds.py <downloads> <out>"""
import sys

from sound_cut import SR, Cutter, fade, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# Cragmuff's woolly boulder: a deep, dull thump, the flop of something soft
# over it, and cloth settling after. No crack or crunch: it is mostly wool.
thump=fade(load("x-sfx_breaking_and_falling/bfh1_hit_02.ogg",0.02,0.55),0.0,0.3)
flop=fade(load("x-RPGsounds_Kenney/OGG/dropLeather.ogg",0.05,0.4),0.0,0.15)
settle=fade(load("x-RPGsounds_Kenney/OGG/cloth4.ogg",0.0,0.38),0.03,0.15)
save("story-finish-boulder", mix((thump,0,0.8),(flop,0.0,1),(settle,0.17,0.7)))
# Tidelotl's bubble closes round them: one round bubble coming up.
save("story-finish-bubble", fade(load("x-water-splash-slime-sfx/bubble_01.ogg",0.03,0.6),0.01,0.15))
# It pops: a round pop, and one small drop falling after.
burst=load("x-pop/pop1.ogg",0.0,0.2)
rain=fade(load("x-water-splash-slime-sfx/splash_10.ogg",0.0,0.3),0.0,0.1)
save("story-finish-pop", fade(mix((burst,0,1),(rain,0.15,0.6)),0.0,0.05))
# Prismell's lamp comes on and her rainbow grows: a small bell runs up C, E, G
# and the octave, softer each time but the last.
ding=load("x-bell/bell_ding3.wav",0.03,1.2)
run=[speed(ding,2.0**(n/12)) for n in (8,12,15,20)]
save("story-finish-curtain", fade(mix(*[(y,0.085*i,g) for i,(y,g) in enumerate(zip(run,(0.8,0.7,0.65,0.9)))])[:int(0.85*SR)],0.0,0.45))
# Roses land on boards: three soft pats of cloth.
pat=fade(load("x-RPGsounds_Kenney/OGG/cloth3.ogg",0.04,0.2),0.005,0.1)
save("story-finish-roses", mix((pat,0,1),(speed(pat,1.12),0.07,0.8),(speed(pat,0.92),0.14,0.9)))
# Inkpurr's copies come out of the ink: a wet flop.
save("story-finish-splat", fade(load("x-water-splash-slime-sfx/slime_05.ogg",0.0,0.44),0.0,0.15))
# Two of them blame each other: a small mew, and a higher one over its end.
mew=fade(load("x-mew/kitten_mew-1.wav",0.05,0.42),0.02,0.16)
save("story-finish-mew", mix((speed(mew,0.94),0,1),(speed(mew,1.12),0.2,0.7)))
# Lumiwick blows: one breath of air.
save("story-finish-blow", fade(load("x-air/whoosh2_0.wav",0.2,0.66),0.12,0.26))
# The twins' spark crosses: one crackle.
save("story-finish-zap", fade(load("x-spark/spark.wav",0.08,0.33),0.0,0.08))
# Snoozaku's nap: one small snore.
save("story-finish-snore", fade(load("x-snore/Actions/Sleep Snorf.wav",0.25,0.72),0.06,0.14))
