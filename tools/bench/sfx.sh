S=/tmp/claude-0/s/215315732532/scratchpad
for p in skyfall nova supernova meteor curtain; do for c in frostbite-lake neon-rooftop; do echo $p-$c-new; done; echo $p-low; done | xargs -P3 -L1 $S/sound.sh
