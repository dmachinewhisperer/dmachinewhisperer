#!/bin/sh
# Runs a command in the video container as this user. The repo is mounted at /work, so web.sh can write to public/.
# Build the image once: docker build -t portfolio-video .
cd "$(dirname "$0")" && exec docker run --rm --network host --ipc host --user "$(id -u):$(id -g)" \
  -e HOME=/work/video/.home -e npm_config_cache=/work/video/.home/.npm -v "$PWD/..:/work" -w "/work/video/${CWD:-}" portfolio-video "$@"
