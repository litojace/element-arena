# sh three.sh <every> <dsf>: the three entrances on 2.0 bodies in a match
S=/tmp/claude-0/s/215315732532/scratchpad; cd $S/two
f() { env CLOSE=1 DSF=$DSF EVERY=$EVERY FILM_SECONDS=$7 OUT=$S/clips/$1 PIECE=entrance:$2 CHAMPION=$3 SKIN=$4 COURT=$5 ${6:+AT=$6} PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=4207 npx playwright test --config scripts/effect-sheets/playwright.config.ts clips --trace off --reporter=line </dev/null 2>&1 | grep -E "passed|failed|Error" ; }
EVERY=$1 DSF=$2
f two-hv winter-entrance voltkit voltkit-hon-viet frostbite-lake "" 3.6
f two-sd festival-entrance terradon terradon-sun-dynasty ${SDC:-frostbite-lake} "$SDA" 3.6
f two-sp garden-entrance lumoth lumoth-sky-pirates frostbite-lake "" 3.6
