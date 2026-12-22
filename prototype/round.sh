#!/bin/bash
# round.sh <out> <langs> <looks>: every picture panel, four chapters at once
S=$(dirname "$(readlink -f "$0")"); cd $S
P1=ch1.planA/bulldoze,ch1.goodWhile/never-me; P2=ch2.opening/reply,ch2.opening/tidefin,ch2.slide/again,ch2.ending/everybody-leaves,ch2.idol/halt
P3=ch3.maze/smudging,ch3.shadow/which-one; P4=ch4.nest/the-dreamer
for n in 1 2 3 4; do ./install.sh $n; p=P$n; TAIL=40 ./shoot.sh $n ${!p} $2 $3 $S/$1 $4 > log$n 2>&1 & done; wait; grep -h -E "passed|failed|rror" log?
