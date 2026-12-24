# Playwright's Chromium plus ffmpeg: everything the recorder, encoder and HyperFrames render need.
FROM mcr.microsoft.com/playwright:v1.66.1-noble
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /work
