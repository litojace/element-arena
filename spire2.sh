S=/tmp/claude-0/s/569699189147/scratchpad
while pgrep -f "[/]q5.sh" >/dev/null; do sleep 5; done
for t in main b3; do d=$S/snap/b3; [ $t = main ] && d=$S/main; cd $d
for i in 0 1 2 3; do npx tsx scripts/balance/spire-floors.ts 47,68 60 halcyra $((1001+60*i)) > $S/raw/spire/fresh-$t-$i.txt & done; wait
echo "fresh $t"; cat $S/raw/spire/fresh-$t-?.txt; done
bash $S/pushdata.sh
