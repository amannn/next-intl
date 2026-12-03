#!/bin/sh
# Checks that the Wasm binary of a published version is identical to a build
# of the current checkout (check out the version's tag first).
# Usage: pnpm verify [version], defaults to the version in package.json
set -e
cd "$(dirname "$0")"

version=${1:-$(node -p "require('./package.json').version")}
wasm=wasm32-wasip1/release/swc_plugin_extractor.wasm
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

npm pack "next-intl-swc-plugin-extractor@$version" --pack-destination "$tmp" --silent > /dev/null
tar -xzf "$tmp"/*.tgz -C "$tmp" "package/target/$wasm"
RUSTC_WRAPPER=./rustc-wrapper.sh cargo build --locked --release --target wasm32-wasip1 --target-dir "$tmp/target"

if cmp -s "$tmp/target/$wasm" "$tmp/package/target/$wasm"; then
  echo "The build matches next-intl-swc-plugin-extractor@$version"
else
  echo "The build differs from next-intl-swc-plugin-extractor@$version" >&2
  exit 1
fi
