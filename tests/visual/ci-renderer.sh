#!/bin/bash
# The cloud container's Chromium, drawing as CI's does: pages and 2D canvases
# on one GPU, emulated on the processor. CORES=0 (or 0,1) keeps it to that many
# of the container's processors: one is about CI's pace.
#   CORES=0 PW_CHROMIUM=$PWD/tests/visual/ci-renderer.sh npx playwright test …
shell=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | tail -1)
exec ${CORES:+taskset -c "$CORES"} "$shell" \
  --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
  --ignore-gpu-blocklist --enable-gpu-rasterization \
  --enable-features=Vulkan --use-vulkan=swiftshader "$@"
