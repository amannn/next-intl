#!/bin/sh
# Cargo mixes the host from `rustc -vV` into the hashes of all crates, which
# changes the layout of the Wasm binary. Reporting the same host everywhere
# (the one releases are built on) gives the same binary on every machine.
# Only for the Wasm build: build scripts that compile for the host (e.g. in
# `cargo test`) would target the wrong platform.
rustc="$1"
shift
if [ "$1" = "-vV" ]; then
  info=$("$rustc" -vV) || exit
  echo "$info" | sed 's/^host: .*/host: x86_64-unknown-linux-gnu/'
else
  exec "$rustc" "$@"
fi
