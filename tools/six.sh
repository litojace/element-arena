S=/tmp/claude-0/s/215315732532/scratchpad; export S
sed -i '/^G6 CLIPS/d;/^G6 SHEETS/d' $S/clips/done.txt
bash $S/refilm.sh flurry entrance:winter-entrance 6
bash $S/refilm.sh key entrance:steamworks-entrance 6
bash $S/refilm.sh rainbow entrance:rainbow-entrance 6
for x in "rainbow-frostbite-lake-old 4183 entrance:rainbow-entrance frostbite-lake CHAMPION=glacelle" "rainbow-neon-rooftop-old 4183 entrance:rainbow-entrance neon-rooftop CHAMPION=lumoth"; do $S/job.sh $x < /dev/null & done; wait
cd $S/clips; python3 ../whole.py portal cracker flurry key rainbow
bash $S/build456.sh 6; echo SIX BUILT
