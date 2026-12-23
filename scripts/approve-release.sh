#!/bin/sh
# Run manually after a release to approve the staged npm versions and publish
# the draft GitHub release, if there is one. Needs `npm login` and
# `gh auth login`. See https://github.com/amannn/next-intl/blob/main/CONTRIBUTORS.md#stable-releases
set -e

# Approving publishes the staged versions, so first check that the SWC plugin's
# Wasm binary was built from its source
git fetch --tags --quiet
response=$(pnpm stage list @eloqnt/swc-plugin-extractor --json) || {
  printf '%s\n' "$response" >&2
  echo "Couldn't list the staged versions. If you're not logged in, run \`npm login\` and try again." >&2
  exit 1
}
staged=$(printf '%s' "$response" | node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).map((item) => `${item.id}@${item.version}`).join(" ")')
for item in $staged; do
  packages/swc-plugin-extractor/verify.sh "${item#*@}" "${item%%@*}"
done

# Pick the versions to approve, one OTP for all
echo
echo "The staged versions are listed below for confirmation."
echo "Please make sure to select all of them, as packages depend on each other's latest versions."
echo
pnpm stage approve

# Only reached if approving succeeded (`set -e`)
for tag in $(gh release list --json tagName,isDraft --jq '.[] | select(.isDraft) | .tagName'); do
  gh release edit "$tag" --draft=false
done
