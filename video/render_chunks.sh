#!/usr/bin/env bash
# Renders the cut one shot at a time (resumable). A hung shot is killed after 15 min and named in chunks/status.log,
# instead of one 23-hour hang that loses everything. Then concatenates the chunks losslessly.
cd "$(dirname "$0")"
mkdir -p out/chunks
: >> out/chunks/status.log
grep -v TOTAL out/shot_frames.txt | while read id a b; do
  [ -f "out/chunks/$id.mp4" ] && continue
  s=$(date +%s)
  timeout 900 npx remotion render src/index.tsx Main "out/chunks/$id.part.mp4" --frames="$a-$b" \
    --concurrency=4 --timeout=120000 --crf=20 > "out/chunks/$id.log" 2>&1 < /dev/null
  rc=$?
  [ $rc -eq 0 ] && mv "out/chunks/$id.part.mp4" "out/chunks/$id.mp4"
  echo "$(date +%T) $id frames $a-$b rc=$rc $(( $(date +%s)-s ))s" >> out/chunks/status.log
done
n=$(ls out/chunks/vo*.mp4 2>/dev/null | grep -vc part)
total=$(grep -vc TOTAL out/shot_frames.txt)
echo "$n/$total chunks" >> out/chunks/status.log
if [ "$n" -eq "$total" ]; then
  grep -v TOTAL out/shot_frames.txt | awk '{print "file '\''chunks/" $1 ".mp4'\''"}' > out/concat.txt
  ffmpeg -loglevel error -y -f concat -safe 0 -i out/concat.txt -c copy out/first-cut-silent.mp4 \
    && echo "DONE $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/first-cut-silent.mp4)s" >> out/chunks/status.log
fi
