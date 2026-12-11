#!/bin/sh
# Shows the camera moves: the start, middle and end of every shot, one page per act in renders/moves/.
# Usage: sh scripts/moves.sh
set -e
cd "$(dirname "$0")/../anim"
mkdir -p ../renders/moves
tmp=$(mktemp -d)
last=$(node -p "require('./src/film/shots.json').length * 3 - 1")
npx remotion render Moves "$tmp/seq" --sequence --image-format=jpeg --frames=0-"$last" --scale=0.5 --concurrency=2 --log=error
node -e "
const shots = require('./src/film/shots.json');
for (const [i, act] of [...new Set(shots.map((s) => s.act))].entries()) {
  const own = shots.map((s, n) => [s.act, n]).filter(([a]) => a === act).map(([, n]) => n);
  console.log(i, own[0] * 3, own.length);
}" | while read -r i first rows; do
  ffmpeg -v error -y -framerate 1 -start_number "$first" -i "$tmp/seq/element-%03d.jpeg" -vf "scale=640:-2,tile=3x$rows" -frames:v 1 -q:v 3 "../renders/moves/$i.jpg" </dev/null
done
rm -r "$tmp"
