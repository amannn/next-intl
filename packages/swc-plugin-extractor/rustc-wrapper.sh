#!/bin/sh
# Cargo mixes the host from `rustc -vV` into the hashes of all crates, which
# changes the layout of the Wasm binary. Reporting the same host everywhere
# (the one releases are built on) gives the same binary on every machine.
rustc="$1"
shift
if [ "$1" = "-vV" ]; then
  "$rustc" -vV | sed 's/^host: .*/host: x86_64-unknown-linux-gnu/'
else
  exec "$rustc" "$@"
fi
