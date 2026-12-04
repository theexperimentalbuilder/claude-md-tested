#!/usr/bin/env bash
# Records all 36 benchmark runs (4 tasks x 3 setups x 3 rounds), rotating setup order each round. Skips runs already recorded.
cd "$(dirname "$0")"
tasks="t1-hexcolor t2-suggest t3-suffix t4-duration"
orders=("A B C" "B C A" "C A B")
for n in 1 2 3; do
  for t in $tasks; do
    for s in ${orders[$((n-1))]}; do
      [ -f "rec/$t-$s-$n.mp4" ] && { echo "skip $t $s $n"; continue; }
      echo "=== $(date +%T) $t $s $n"
      python rec.py "$t" "$s" "$n"
      sleep 5
    done
  done
done
python analyze.py
