export SPIRE_WEEKLY_PICKS=person; cd /tmp/claude-0/s/284782621138/scratchpad
run(){ echo "## $*"; bash mr2.sh "$@"; }
{ run U-human-n1 human 1 4 normal 5001; run U-human-h1 human 1 4 hard 5001; run U-human-h2 human 2 2 hard 5001; run U-human-h3 human 3 1 hard 5001; run U-human-h4 human 4 1 hard 5001; run U-human-n3 human 3 1 normal 5001; run U-human-n4 human 4 1 normal 5001; run U-expert-n1 expert 1 2 normal 5001; run U-hard-n1 hard 1 2 normal 5001; run U-expert-h1 expert 1 2 hard 5001; run U-hard-h1 hard 1 2 hard 5001; echo DONE; } > table2.txt 2>&1
