#!/bin/sh
# Build the site and publish dist/ to the `deploy` branch, which GitHub Pages
# serves at https://felixmo42.github.io/protest_calendar/. Each deploy is a new commit on
# top of the branch; nothing is force-pushed.
set -eu

branch=deploy
root=$(git rev-parse --show-toplevel)
cd "$root"

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit or stash your changes first, so the deploy matches a commit." >&2
  exit 1
fi

npm run data:check
npm run build

source_commit=$(git rev-parse --short HEAD)
worktree=$(mktemp -d)
trap 'git worktree remove --force "$worktree" 2>/dev/null || true; rm -rf "$worktree"' EXIT

git fetch --quiet origin "$branch"
git worktree add --quiet --detach "$worktree" "origin/$branch"

# Replace everything on the branch with the fresh build.
git -C "$worktree" rm -r --quiet --ignore-unmatch .
cp -R dist/. "$worktree/"
# Serve files as they are, without GitHub's Jekyll processing.
touch "$worktree/.nojekyll"

git -C "$worktree" add --all
if git -C "$worktree" diff --cached --quiet; then
  echo "Nothing changed since the last deploy."
  exit 0
fi
git -C "$worktree" commit --quiet -m "Deploy $source_commit"
git -C "$worktree" push --quiet origin "HEAD:$branch"
echo "Deployed $source_commit to $branch. Live in a minute or two at https://felixmo42.github.io/protest_calendar/"
