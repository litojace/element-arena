#!/bin/bash
# allpages.sh <out> <runs> [comics...]: every chapter 5 comic's pages and problems
O=$1; R=$2; shift 2
L=${@:-opening dojo pond mirrors photo picture court shade doorstep window atrium gray dusk night}
for c in $L; do echo "##### $c"; T=400 ./pages.sh ch5.$c ../$O/$c $R | grep -v "zz-pages\|Running\|agent-proxy\|gvt1\|allowed officially\|README\|connection through\|connect_rej"; done
echo ALLDONE
