#!/usr/bin/env bash
set -euo pipefail

script="$(cd "$(dirname "$0")" && pwd)/publish-package.sh"
temporary_root=$(cd "${TMPDIR:-/tmp}" && pwd -P)
scratch=$(mktemp -d "$temporary_root/artisantos-deploy.XXXXXXXX")
scratch=$(cd "$scratch" && pwd -P)
case "$scratch" in
  "$temporary_root"/artisantos-deploy.*) trap 'cd "$temporary_root"; rm -rf -- "$scratch"' EXIT ;;
  *) exit 1 ;;
esac
git init -q --bare "$scratch/remote.git"
git init -q "$scratch/source"
git -C "$scratch/source" -c user.name=Test -c user.email=test@example.invalid commit --allow-empty -qm source
git -C "$scratch/source" remote add origin "$scratch/remote.git"
cd "$scratch/source"
mkdir -p "$scratch/site/assets"
printf '%s\n' 'routing configuration' > "$scratch/site/.htaccess"
printf '%s\n' 'first html' > "$scratch/site/index.html"
printf '%s\n' 'first script' > "$scratch/site/assets/old.js"

bash "$script" storefront "$scratch/site"
remote=(git --git-dir="$scratch/remote.git")
first=$("${remote[@]}" rev-parse deploy-storefront)
test "$("${remote[@]}" ls-tree -r --name-only deploy-storefront)" = $'.htaccess\nassets/old.js\nindex.html'
rm -f -- "$scratch/site/assets/old.js"
printf '%s\n' 'next script' > "$scratch/site/assets/new.js"
bash "$script" storefront "$scratch/site"
test "$("${remote[@]}" rev-parse deploy-storefront^)" = "$first"
test "$("${remote[@]}" ls-tree -r --name-only deploy-storefront)" = $'.htaccess\nassets/new.js\nindex.html'
last=$("${remote[@]}" rev-parse deploy-storefront)
rm -f -- "$scratch/site/index.html"
if bash "$script" storefront "$scratch/site"; then exit 1; fi
test "$("${remote[@]}" rev-parse deploy-storefront)" = "$last"
printf '%s\n' 'admin html' > "$scratch/site/index.html"
bash "$script" admin "$scratch/site"
test "$("${remote[@]}" show deploy-admin:index.html)" = 'admin html'
test "$("${remote[@]}" rev-parse deploy-storefront)" = "$last"
printf '%s\n' 'Generated branch creation, updates, pruning, failure preservation and independent selection passed against a temporary local repository.'
