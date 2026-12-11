#!/bin/sh
# Makes the wood and paper surfaces that the film uses, in media/props/. Run it once on a new machine.
set -e
cd "$(dirname "$0")/../anim"
for name in Wood Paper; do
  npx remotion still "$name" "../media/props/$(echo "$name" | tr A-Z a-z).jpg" --image-format=jpeg --scale=1 --log=error
done
