"""Cut Dozy Heights' recorded sounds (story chapter 4) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-heights-sounds.py <downloads> <out>
"""
import sys

from sound_cut import Cutter, fade, lowpass, mix, shift, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save
CREATURE = "x-80-CC0-creature-SFX_0"
WOOD = "x-100-CC0-wood-metal-SFX"

# Snoozaku asleep: a snore drawn in at half speed, let out in a whistle.
drawn_in = fade(speed(load("x-actions/Actions/Snorf.wav", 0.08, 0.95), 0.55), 0.35, 0.3)
let_out = fade(speed(load("x-actions/Actions/Sleep Snorf.wav", 1.35, 2.1), 0.6), 0.25, 0.35)
save("story-great-snore", mix((drawn_in, 0.0, 1.0), (let_out, 1.55, 0.8)))
# It wakes: a yawn, then a smack of the lips.
save("story-yawn", fade(shift(load("x-sound/sound/as_d_yawn.wav", 0.05, 2.5), 3), 0.1, 0.7))
smack = load(f"{CREATURE}/eat_03.ogg", 0.0, 0.2)
save("story-smack", mix((fade(smack, 0.0, 0.06), 0.0, 1.0), (fade(speed(smack, 1.1), 0.0, 0.06), 0.3, 0.7)))
# It eats: soft chewing, three times round.
chews = [fade(load(f"{CREATURE}/eat_0{n}.ogg", 0.0, 0.32), 0.02, 0.1) for n in (2, 4, 2)]
save("story-chew", mix(*[(lowpass(y, 3500), i * 0.42, g) for i, (y, g) in enumerate(zip(chews, (1, 0.7, 0.85)))]))
# Astrabun lands on you: a spring, and a pillow's thump under it.
spring = fade(load("boing.flac", 0.0, 1.3), 0.0, 0.9)
thump = fade(load(f"{WOOD}/wood_hit_09.ogg"), 0.0, 0.1)
save("story-boing", mix((spring, 0.0, 1.0), (thump, 0.0, 0.6)))
# It hops off: one quick swish, going up.
swish = load("x-swishes/swishes/swish-7.wav")
save("story-hop", mix((fade(swish, 0.0, 0.05), 0.0, 1.0), (fade(speed(swish, 1.6), 0.0, 0.04), 0.09, 0.7)))
# It laughs, up on a pillow roof.
save("story-giggle", fade(load("laugh.ogg", 0.15, 1.6), 0.0, 0.2))
# A sheep cloud, mostly asleep.
save("story-bleat", fade(speed(load("sheep_baa.flac"), 0.85), 0.05, 0.25))
# The mallet in the mortar.
save("story-pound", fade(speed(load(f"{WOOD}/wood_hit_07.ogg"), 0.85), 0.0, 0.12))
# Dew's hand bell, rung at last.
bell = load("bell_ding3.wav", 0.06)
save("story-hand-bell", mix((fade(speed(bell, 2.6), 0.0, 0.3), 0.0, 1.0), (fade(speed(bell, 2.6), 0.0, 0.3), 0.19, 0.8)))
# The airship bumps the balcony.
bump = fade(speed(load(f"{WOOD}/wood_hit_04.ogg"), 0.6), 0.0, 0.2)
save("story-bump", bump)
# Wombolder's nose, at work.
nose = load(f"{CREATURE}/nose.ogg", 0.0, 0.26)
save("story-sniff", mix(*[(fade(speed(nose, f), 0.02, 0.06), at, g) for at, f, g in ((0.0, 1.3, 0.8), (0.24, 1.4, 0.7), (0.48, 1.15, 1.0))]))
# A cup of tea, set down.
save("story-cup", fade(load("cup_on_table_01.ogg"), 0.0, 0.1))
# In the dark, from inside something: voices, too muffled to be words, yet
# with enough above 500 Hz for a phone's speaker to play them.
save("story-muffled", fade(lowpass(shift(load("crowd_shouting.ogg", 1.0, 3.2), -3), 620), 0.5, 0.7))
# A breath, drawn in and held.
save("story-gasp", fade(load("x-80-CC0-creature-sfx-2/breath_02.ogg", 0.0, 0.3), 0.08, 0.03))
# The Plaza's fountain: its water, falling in its own basin.
save("story-fountain", fade(load("x-sfx_100_v2/sfx100v2_loop_water_02.ogg", 2.3, 5.0), 0.4, 0.5))
