S=/tmp/claude-0/s/569699189147/scratchpad
while pgrep -f "[/]final.sh" >/dev/null; do sleep 3; done
$S/rr.sh $S/snap/c1 c1 24 hard; $S/rr.sh $S/snap/c1 c1 24 human
for t in main c1; do d=$S/snap/c1; [ $t = main ] && d=$S/main; cd $d
for i in 0 1 2 3; do npx tsx scripts/balance/spire-floors.ts 47,68 60 halcyra $((1001+60*i)) > $S/raw/spire/fresh-$t-$i.txt & done; wait
echo "fresh $t"; cat $S/raw/spire/fresh-$t-?.txt; done
bash $S/pushdata.sh; echo ALL2 DONE
