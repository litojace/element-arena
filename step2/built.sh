S=/tmp/claude-0/s/609618597061/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; P=""
for x in main:4301 new:4302 fast:4303 all:4304; do t=ea-${x%:*}; cd $S/$t; OUT=$S/dist-$t VISUAL_PORT=${x#*:} node_modules/.bin/vite preview --config tests/visual/zz-built.config.ts > $S/prev-$t.log 2>&1 & P="$P $!"; done
sleep 8; for p in 4301 4302 4303 4304; do curl -s -o /dev/null -w "$p %{http_code}\n" http://localhost:$p/; done
rm -f $S/st-B.jsonl; BUILDS=main:4301,fix:4302,head:4303,steps234:4304 N=${1:-10} START_OUT=$S/st-B.jsonl bash $S/vis.sh $S/ea-fast 4199 $S/B.log 1 zz-three.spec.ts
kill $P; echo finished
