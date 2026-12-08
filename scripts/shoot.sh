#!/usr/bin/env bash
# usage: shoot.sh <pageId> <width> <height> <lang> <outPrefix>
# Takes viewport shots down the page and writes the real scroll offsets to <outPrefix>.y
P=$1; W=$2; H=$3; LANG_=$4; OUT=$5
D=$(cygpath -u "$(dirname "$0")")/shots/$OUT
mkdir -p "$D"; rm -f "$D"/* "$D.y"
orca goto --page "$P" --url "http://localhost:4317/$LANG_/" --json >/dev/null 2>&1
orca wait --page "$P" --load load --json >/dev/null 2>&1
orca viewport --page "$P" --width "$W" --height "$H" --json >/dev/null 2>&1
sleep 2
TOTAL=$(orca eval --page "$P" --expression "document.documentElement.scrollHeight" --json | grep -o '"result": "[0-9]*' | grep -o '[0-9]*')
STEP=$((H - 120))
i=0
for y in $(seq 0 $STEP $((TOTAL - 1))); do
  ACTUAL=$(orca eval --page "$P" --expression "window.scrollTo(0,$y), window.scrollY" --json | grep -o '"result": "[0-9]*' | grep -o '[0-9]*')
  echo "$ACTUAL" >> "$D.y"
  sleep 0.5
  f=$(orca screenshot --page "$P" --json | grep -o 'C:[^"]*png' | sed 's#\\\\#\\#g')
  cp "$f" "$D/s_$(printf %02d $i).png"
  i=$((i + 1))
  # The sticky header would repeat in every shot; drop it once the first one is taken.
  orca eval --page "$P" --expression "document.querySelector('header.header').style.visibility='hidden'" --json >/dev/null 2>&1
done
echo "$W x $TOTAL, $i shots in $D"
