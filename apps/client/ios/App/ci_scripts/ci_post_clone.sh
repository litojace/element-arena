#!/bin/bash
# Xcode Cloud runs this after it clones the repo, before it builds the app
# (it finds ci_scripts/ next to App.xcodeproj). The Xcode project needs what
# `npm run ios:build` makes on a Mac (docs/ios-app.md): the Capacitor
# packages in node_modules that CapApp-SPM/Package.swift points at, and the
# built game in App/App/public. Without them every Xcode Cloud build failed
# with "Could not resolve package dependencies" (Dec 2026).
#
# The app's settings (VITE_SERVER_URL, VITE_SITE_URL, VITE_SUPABASE_URL,
# VITE_SUPABASE_ANON_KEY, VITE_APPLE_SIGN_IN) come from the workflow's
# environment variables in App Store Connect; scripts/check-native-env.mjs
# stops the build with a clear message if one is missing.
set -euo pipefail

# Node.js itself, from nodejs.org: one fixed version, checked against its
# published SHA-256 (https://nodejs.org/dist/v22.23.5/SHASUMS256.txt). Not
# Homebrew's: on 22 Dec 2026 its Node 22 wanted a library Homebrew no longer
# shipped and could not start, which stopped the 1.1 build. To update, change
# the version and both checksums together.
NODE_VERSION=v22.23.5
case "$(uname -m)" in
  arm64)
    NODE_ARCH=arm64
    NODE_SHA256=e7131995759b61a0170b646010d2ad35a5d37b4cb0d471f3e8317eac6f742f3d
    ;;
  x86_64)
    NODE_ARCH=x64
    NODE_SHA256=c53383238206b9ae4db23c5d8a63645e2e753bec8ab51a49cc81939aa64e9422
    ;;
  *)
    echo "error: ci_post_clone.sh has no Node.js download for a $(uname -m) Mac." >&2
    exit 1
    ;;
esac
NODE_NAME="node-$NODE_VERSION-darwin-$NODE_ARCH"
NODE_DIR="$(mktemp -d)"

# Downloads, checks and unpacks Node, and starts it once.
fetch_node() {
  local archive="$NODE_DIR/$NODE_NAME.tar.gz"
  curl -fsSL --connect-timeout 20 --max-time 300 -o "$archive" \
    "https://nodejs.org/dist/$NODE_VERSION/$NODE_NAME.tar.gz" || return 1
  echo "$NODE_SHA256  $archive" | shasum -a 256 -c - || return 1
  tar -xzf "$archive" -C "$NODE_DIR" || return 1
  [ "$("$NODE_DIR/$NODE_NAME/bin/node" --version)" = "$NODE_VERSION" ]
}

# Up to three tries, for a download that breaks off.
install_node() {
  local try
  for try in 1 2 3; do
    if fetch_node; then return 0; fi
    echo "warning: try $try of 3: no working Node.js $NODE_VERSION from nodejs.org."
    [ "$try" -eq 3 ] || sleep 10
  done
  echo "error: ci_post_clone.sh could not get Node.js $NODE_VERSION from nodejs.org in 3 tries. The reason is above." >&2
  return 1
}

install_node
export PATH="$NODE_DIR/$NODE_NAME/bin:$PATH"
node --version

cd "${CI_PRIMARY_REPOSITORY_PATH:-$(cd "$(dirname "$0")/../../../../.." && pwd)}"
npm ci --include=dev --no-audit --no-fund
npm run ios:build

# Xcode Cloud builds with automatic package resolution off, so the Swift
# packages' versions must be pinned in Package.resolved (committed under
# App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm). Resolving here
# refreshes it if `cap sync` changed Package.swift (a Capacitor update); if
# Xcode refuses, the committed file is used as it is.
xcodebuild -resolvePackageDependencies -project apps/client/ios/App/App.xcodeproj ||
  echo "warning: package resolution failed; building with the committed Package.resolved"
