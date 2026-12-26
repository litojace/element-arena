# bash eleven.sh <every> <dsf>: six entrances, five victories, on 2.0 bodies in a match, two at a time
S=/tmp/claude-0/s/215315732532/scratchpad; cd $S/two; export EVERY=$1 DSF=$2
curl -s -o /dev/null localhost:4207 || { VISUAL_PORT=4207 nohup npx vite --config tests/visual/vite.config.ts </dev/null >$S/vite-two.log 2>&1 & sleep 8; }
f() { env CLOSE=$([ "${2%%:*}" = victory ] && echo 1.32 || echo 1) FILM_SECONDS=$4 OUT=$S/clips/$1 PIECE=$2 CHAMPION=${3%%-*} SKIN=$3 COURT=frostbite-lake PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=4207 npx playwright test --config scripts/effect-sheets/playwright.config.ts clips --trace off --reporter=line --output $S/pwout/$1 </dev/null 2>&1 | grep -E "passed|failed|Error" | sed "s/^/$1 /"; }
export -f f; export S
grep "${ONLY:-.}" <<L | xargs -P 2 -L 1 bash -c 'f "$@"' _
e-wa entrance:retro-entrance lumoth-wa-no-kokoro 3.5
e-ar entrance:seaside-entrance voltkit-arirang 3.5
e-al entrance:bubble-entrance terradon-alma-mexicana 3.5
e-hu entrance:smoke-entrance lumoth-hua-yun 3.5
e-ss entrance:candy-entrance voltkit-stars-stripes 3.5
e-nv entrance:steamworks-entrance terradon-nova-vanguard 3.5
v-sd victory:festival-victory terradon-sun-dynasty 4
v-nv victory:steamworks-victory voltkit-nova-vanguard 4
v-ar victory:seaside-victory lumoth-arirang 4
v-hv victory:winter-victory voltkit-hon-viet 4
v-sp victory:garden-victory lumoth-sky-pirates 4
L
