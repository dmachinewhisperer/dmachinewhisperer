# Demo videos

The portfolio's demo videos are made here: real screen recordings of each live project, composed into a short film with [HyperFrames](https://github.com/heygen-com/hyperframes).

Each project has its own folder, such as `kanta/`:

| File | What it is |
|---|---|
| `record.mjs` | Drives the live app in a headless browser and records each scene |
| `plan.json` | The film: brand, captions, the camera moves and covers for each scene |
| `film/assets/clips/` | The recorded scenes, kept in git so the film can be remade without recording again |

Shared by every project:

| File | What it does |
|---|---|
| `lib/recorder.mjs` | Records every frame Chrome paints, with its time; draws and moves a cursor |
| `encode.mjs` | Turns a scene's frames into an MP4 that keeps the real timing; waits marked fast play at 4x |
| `compose.mjs` | Writes `film/index.html` from `plan.json` and the clips |
| `web.sh` | Makes the site's copy of a render, and its poster, in `public/assets/videos/` |
| `Dockerfile`, `run.sh` | A container with Chromium, ffmpeg and Node, so it runs the same anywhere |

## Remaking a video

On a Linux machine with Docker, from this folder:

```sh
docker build -t portfolio-video .
./run.sh npm install
```

To change the captions, timing, camera or covers only, edit `plan.json`, then:

```sh
./run.sh node compose.mjs kanta
CWD=kanta/film ./run.sh npm run check
CWD=kanta/film ./run.sh npm run render
./run.sh sh web.sh kanta
```

`npx hyperframes snapshot --at 5,12,30` in `kanta/film` shows still frames before a full render, which takes about five minutes.

To record again, sign in first (below), then:

```sh
./run.sh node kanta/record.mjs export link price soldout restore
./run.sh node encode.mjs kanta chow-export kanta-link chow-instock kanta-price chow-price kanta-soldout chow-soldout
```

Then compose and render as above. Check the new clip lengths against the `duration` of each scene in `plan.json`.

## Signing in

Logins go in `.secrets/`, which git ignores. Delete them when done.

### Kanta

- `kanta-session.sh`, run on the Kanta server, signs in as the owner of `test-shop`.
- `record.mjs` films that shop and its Chowdeck store. Its `restore` step puts back the price and stock it changed.

To sign out afterwards, delete the session in the Kanta admin.

- `chowdeck-login.mjs`, run on a desktop, opens Chowdeck for you to log in. Copy `.secrets/` to the machine that records.
- Log out of Chowdeck when done.
- The recorder covers the store name in `plan.json`. Keep the business settings page, which shows its email, address and phone, out of any scene.
