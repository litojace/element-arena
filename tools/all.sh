S=/tmp/claude-0/s/602880262297/scratchpad; ids="$(cat $S/ch4ids | tr -d '\n ')"
for l in en vi es zh-Hans ja ko; do rm -rf $S/set-$l; mkdir -p $S/set-$l; [ $l = en -o $l = vi ] && one= || one=1; ONE=$one LANG2=$l bash $S/pages.sh "$ids" 2 > $S/set-$l/log 2>&1; cp $S/pages/ch4.*.png $S/set-$l/; echo $l $(ls $S/set-$l/*667x375.png | wc -l) $(ls $S/set-$l/*844x390.png 2>/dev/null | wc -l) >> $S/all.out; done
SIZES=667,852,1280 bash $S/feet.sh; cp $S/feet.log $S/feet-all.log; echo feet $(ls $S/feet | wc -l) >> $S/all.out; echo DONE >> $S/all.out
