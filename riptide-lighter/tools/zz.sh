# zz.sh TREE OLD : put the wave's old files (at commit OLD) and those in work beside each other in TREE; zz.sh TREE off removes them
T=/home/user/$1/apps/client/src/ultimate-fx; rm -f $T/zz-*; [ "$2" = off ] && exit
F="riptide-wave breaking-wave wave-slices wet-sheet foam-lace lip-foam"
for side in before after; do for f in $F; do
  if [ $side = before ]; then git -C /home/user/work show $2:apps/client/src/ultimate-fx/$f.ts 2>/dev/null > $T/zz-$side-$f.ts; else cp /home/user/work/apps/client/src/ultimate-fx/$f.ts $T/zz-$side-$f.ts; fi
  for q in $F; do sed -i "s#\"\./$q\"#\"./zz-$side-$q\"#" $T/zz-$side-$f.ts; done
  sed -i -E 's/^function (foot|surge|wake|zone|windup|shade)\(/export function \1(/' $T/zz-$side-$f.ts
done; done
