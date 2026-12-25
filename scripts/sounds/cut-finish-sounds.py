"""Cut the knockout finishes' recorded sounds (apps/client/src/sounds/) from
CC0 files. Sources, authors and licences: apps/client/src/sounds/CREDITS.md.
Download those files (unchanged) into one folder and unpack each zip into
x-<its name> there, then:

    python3 scripts/sounds/cut-finish-sounds.py <downloads> <out>"""
import sys

from sound_cut import Cutter, fade, mix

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
