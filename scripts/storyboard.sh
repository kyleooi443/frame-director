#!/bin/sh
# Makes the storyboard: one picture per shot, then one page per act in renders/storyboard/.
# Usage: sh scripts/storyboard.sh
set -e
cd "$(dirname "$0")/../anim"
mkdir -p ../media/board ../renders/storyboard
last=$(node -p "require('./src/film/shots.json').length - 1")
tmp=$(mktemp -d)
npx remotion render Board "$tmp/seq" --sequence --image-format=jpeg --frames=0-"$last" --scale=0.5 --concurrency=2 --log=error
# Remotion pads the numbers with zeros ("element-07.jpeg"). The page asks for "7.jpeg".
for f in "$tmp"/seq/*.jpeg; do
  n=$(basename "$f" .jpeg | sed 's/element-0*//')
  mv "$f" "../media/board/${n:-0}.jpeg"
done
rm -r "$tmp"
i=0
for act in "Opening" "Act I" "Act II" "Act III" "Act IV" "Act V"; do
  npx remotion still BoardPage "../renders/storyboard/$i.png" --props="{\"act\":\"$act\"}" --log=error
  i=$((i + 1))
done
