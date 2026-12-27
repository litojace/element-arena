S=/tmp/claude-0/s/569699189147/scratchpad
while pgrep -f "[/]q4.sh|[/]q5.sh|[/]spire2.sh" >/dev/null; do sleep 5; done
m(){ O=$S/raw/multi/$2; mkdir -p $O; cd $1; shift 2; RR_ONLY=sunbara RR_COURTS=1 npx tsx scripts/balance/measure-ffa.ts "$@" --mode ffa --out $O > $O/log.txt 2>&1; echo "$O $(grep -i '^sunbara' $O/log.txt)"; }
for f in 0.70 0.75; do m $S/snap/b3 b3-f$f-hard 1600 --levels hard --seed 4242 --factors $S/f$f.json; done
m $S/main main-ffa3-hard 1600 --players 3 --levels hard --seed 4242
m $S/snap/b3 b3-ffa3-hard 1600 --players 3 --levels hard --seed 4242
for f in 0.70 0.75; do m $S/snap/b3 b3-f$f-human 1600 --levels human --seed 4242 --factors $S/f$f.json; done
bash $S/pushdata.sh
