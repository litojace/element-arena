#!/bin/bash
# ci.sh "<message>" files...   commit with trailers
m="$1"; shift; cd /home/user/element-arena; git add -- "$@" && git commit -q -m "$m [skip ci]" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01DkYiJqbqb5ojbHnGxQMMbv" && git log --oneline -1
