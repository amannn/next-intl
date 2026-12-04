#!/bin/sh
# Checks that the Wasm binary of a version is identical to a build of its
# source, i.e. the version's git tag.
# Usage: pnpm verify [version] [stage-id]
# The version defaults to the one in package.json. With a stage id, the staged
# tarball is checked instead of the published one.
set -e
cd "$(dirname "$0")"

name=$(node -p "require('./package.json').name")
version=${1:-$(node -p "require('./package.json').version")}
wasm=target/wasm32-wasip1/release/swc_plugin_extractor.wasm
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

mkdir "$tmp/source"
git archive -o "$tmp/source.tar" "$name@$version" .
tar -xf "$tmp/source.tar" -C "$tmp/source"
(cd "$tmp/source" && npm run build --silent)

if [ -n "$2" ]; then
  # `--dir` instead of `cd`, so the repo's pnpm version runs
  pnpm --dir "$tmp" stage download "$2" > /dev/null
else
  npm pack "$name@$version" --pack-destination "$tmp" --silent > /dev/null
fi
tar -xzf "$tmp"/*.tgz -C "$tmp" "package/$wasm"

if cmp -s "$tmp/source/$wasm" "$tmp/package/$wasm"; then
  echo "The build matches $name@$version"
else
  echo "The build differs from $name@$version" >&2
  exit 1
fi
