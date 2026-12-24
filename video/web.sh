#!/bin/sh
# Makes the portfolio's copy of a project's render: a 1080p MP4 small enough for the web, and its poster.
# Usage, from video/: ./run.sh sh web.sh <project>
set -e
out=../public/assets/videos
mkdir -p "$out"
ffmpeg -y -loglevel error -i "$1/film/renders/$1.mp4" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$out/$1.mp4"
ffmpeg -y -loglevel error -ss 1.6 -i "$1/film/renders/$1.mp4" -frames:v 1 -q:v 3 "$out/$1.jpg"
ls -l "$out/$1.mp4" "$out/$1.jpg"
