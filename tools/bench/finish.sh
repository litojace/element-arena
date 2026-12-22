S=/tmp/claude-0/s/215315732532/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
until grep -q ALL5 $S/clips/done.txt && [ -f $S/v.done ]; do sleep 3; done
cd $S/frozen; PLACES=$S/places VISUAL_PORT=4181 npx playwright test --config scripts/effect-sheets/playwright.config.ts --output $S/pwout/places --trace off --workers=3 zz-places > $S/places.log 2>&1; touch $S/places.done
C=$S/clips; O=$S/pics/step3
sed -e 's/^for f in .*; do echo \$f; done/for f in flare-$L-new flare-$D-new flare-low flare-kindled flare-reduced; do echo $f; done/' -e '/1-star-tunnel/d;/2-tidal/d' $S/build.sh > $S/build3.sh; bash $S/build3.sh > $S/build3.log 2>&1; echo OK > $S/finish.done
