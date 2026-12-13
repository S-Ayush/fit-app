#!/bin/sh
# Publishes the built app to the gh-pages branch.
set -e
npm run build
remote=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
tmp=$(mktemp -d)
cp -R dist/. "$tmp"
touch "$tmp/.nojekyll"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -qm "Publish app"
git push -qf "$remote" gh-pages
rm -rf "$tmp"
