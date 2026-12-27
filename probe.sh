export OUT=$PWD/zz-out; mkdir -p $OUT
pw() { npx playwright test --config tests/visual/playwright.config.ts --trace off --retries=0 --workers=2 --reporter=line "$@" 2>&1 | tail -40; }
pw tests/visual/zz-ka.spec.ts
for f in $OUT/crop-*.b64; do [ -f "$f" ] && echo "CROP $(basename $f .b64) $(cat $f)"; done
rm -rf test-results
pw tests/visual/story-trail-comic.spec.ts --repeat-each=3 --workers=1
find test-results -name error-context.md | head -2 | while read -r f; do echo "== $f"; head -c 6000 "$f"; done
export SIZES=667,1440 FEW=1
AT=ch4.dome:prove-me-wrong pw tests/visual/zz-tune.spec.ts
AT=ch4.edge:bring-them-back pw tests/visual/zz-tune.spec.ts
REPLY=whosTheGardener AT=ch4.bridge:home pw tests/visual/zz-tune.spec.ts
AT=ch4.morning:cant-shake pw tests/visual/zz-tune.spec.ts
AT=ch4.captain:keep-moving pw tests/visual/zz-tune.spec.ts
cat $OUT/result.txt
