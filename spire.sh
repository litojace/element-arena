S=/tmp/claude-0/s/569699189147/scratchpad; mkdir -p $S/raw/spire; cd $1
for i in 0 1 2 3; do npx tsx scripts/balance/spire-floors.ts champion:sunbara 24 halcyra $((1+24*i)) > $S/raw/spire/$2-$i.txt & done; wait
echo "spire $2:"; cat $S/raw/spire/$2-?.txt | awk -F'[ :/]+' '/^floor/{w[$2]+=$3;n[$2]+=$4} /^all/{W+=$2;N+=$3} END{for(f in w)printf "%s:%d/%d ",f,w[f],n[f];print "all",W"/"N}'
