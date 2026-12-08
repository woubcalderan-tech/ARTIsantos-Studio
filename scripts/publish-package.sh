#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  storefront|admin) branch="deploy-$1" ;;
  *) printf '%s\n' 'Expected storefront or admin.' >&2; exit 1 ;;
esac
package=$(cd "${2:?Pass the static package directory.}" && pwd)
test -s "$package/index.html"
test -s "$package/.htaccess"
test -d "$package/assets"
git_dir=$(git rev-parse --absolute-git-dir)
ref="refs/heads/$branch"

parent=()
if git ls-remote --exit-code --refs origin "$ref" >/dev/null; then
  git fetch --no-tags origin "$ref"
  parent=(-p "$(git rev-parse FETCH_HEAD)")
else
  status=$?
  if [[ "$status" -ne 2 ]]; then exit "$status"; fi
fi

export GIT_INDEX_FILE="$git_dir/hostinger-$branch-$$.index"
trap 'rm -f -- "$GIT_INDEX_FILE"' EXIT
git -C "$package" --git-dir="$git_dir" --work-tree="$package" add --all
tree=$(git write-tree)
commit=$(git -c user.name='GitHub Actions' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
  commit-tree "$tree" "${parent[@]}" -m "Deploy $1 from $(git rev-parse --short HEAD)")
git push origin "$commit:$ref"
