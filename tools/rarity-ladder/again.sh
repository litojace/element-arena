S=/tmp/claude-0/s/215315732532/scratchpad; cd $S/two; export EVERY=$1 DSF=$2
curl -s -o /dev/null localhost:4207 || { VISUAL_PORT=4207 nohup npx vite --config tests/visual/vite.config.ts </dev/null >$S/vite-two.log 2>&1 & sleep 10; }
f() { env CLOSE=$([ "${2%%:*}" = victory ] && echo 1.32 || echo ${NEAR:-1}) FILM_SECONDS=$4 OUT=$S/clips/$1 PIECE=$2 CHAMPION=${3%%-*} SKIN=$3 COURT=frostbite-lake PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=4207 npx playwright test --config scripts/effect-sheets/playwright.config.ts clips --trace off --reporter=line --output $S/pwout/$1 </dev/null 2>&1 | grep -E "passed|failed|Error" | sed "s/^/$1 /"; }
export -f f; export S
grep "${ONLY:-.}" <<L | xargs -P 2 -L 1 bash -c 'f "$@"' _
e-sd entrance:festival-entrance terradon-sun-dynasty 3.5
e-hv entrance:winter-entrance voltkit-hon-viet 3.4
e-sp entrance:garden-entrance lumoth-sky-pirates 3.5
e-wa entrance:retro-entrance lumoth-wa-no-kokoro 3.4
e-hu entrance:smoke-entrance lumoth-hua-yun 3.4
e-ss entrance:candy-entrance voltkit-stars-stripes 3.4
e-al entrance:bubble-entrance lumoth-alma-mexicana 3.4
e-a2 entrance:bubble-entrance astrabun-alma-mexicana 3.4
e-a3 entrance:bubble-entrance terradon-alma-mexicana 3.4
v-sd victory:festival-victory terradon-sun-dynasty 3.6
v-nv victory:steamworks-victory voltkit-nova-vanguard 3.6
v-ar victory:seaside-victory lumoth-arirang 3.6
v-hv victory:winter-victory voltkit-hon-viet 3.6
v-sp victory:garden-victory lumoth-sky-pirates 3.7
v-hu victory:candy-victory voltkit-hua-yun 4.1
v-al victory:retro-victory lumoth-alma-mexicana 3.9
L
