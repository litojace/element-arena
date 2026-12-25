#!/bin/bash
# run.sh TREE SPEC OUT : one of cost, squad, film or ab in a checkout with its own node_modules. See README.md.
set -e; here=$(cd "$(dirname "$0")" && pwd); tree=$(realpath "$1"); out=$(realpath -m "$3")
# Its copy in the checkout goes again when it is done.
trap 'rm -r "${tree:?}/scripts/effect-cost"' EXIT
mkdir -p "$tree/scripts/effect-cost" "$(dirname "$out")"; cp "$here"/*.ts "$tree/scripts/effect-cost/"; cd "$tree"
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} VISUAL_PORT=${VISUAL_PORT:-4197} COST_OUT=$out FIXED=1
# A server left over on this port would play another checkout's code.
if (exec 3<>"/dev/tcp/127.0.0.1/$VISUAL_PORT") 2>/dev/null; then echo "run.sh: port $VISUAL_PORT is taken: another checkout's server is still up" >&2; exit 1; fi
npx playwright test --config scripts/effect-cost/playwright.config.ts --trace off "$2.spec"
