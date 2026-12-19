#!/usr/bin/env bash
# Print the package version. On a `bada9w-v*` tag build it is the tag (prefix
# stripped); otherwise the gem version plus the short commit SHA.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/.." && pwd)"   # bada_ruby

if [[ "${GITHUB_REF:-}" == refs/tags/* ]]; then
  v="${GITHUB_REF_NAME#bada9w-v}"
  v="${v#v}"
else
  gemv="$(ruby -e "require '$root/lib/bada/version'; print Bada::VERSION")"
  sha="${GITHUB_SHA:-}"
  sha="${sha:0:7}"
  if [[ -n "$sha" ]]; then v="${gemv}-${sha}"; else v="$gemv"; fi
fi
printf '%s' "$v"
