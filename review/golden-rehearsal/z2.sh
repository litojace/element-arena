cd /tmp/claude-0/s/284782621138/scratchpad/wt; W=../wk; export SPIRE_WEEKLY_PICKS=person
n=0; fs=""; for i in $(seq 0 55); do [ $((i%7)) = $OFF ] || continue; npx tsx scripts/balance/spire-weekly.ts human ${2:-1} $3 $i-$i hard $4 > $W/$1-$i.jsonl & fs="$fs,$W/$1-$i.jsonl"; n=$((n+1)); [ $((n%2)) = 0 ] && wait; done; wait
npx tsx scripts/balance/spire-weekly-report.ts ${fs#,} | grep "zone\|all"
