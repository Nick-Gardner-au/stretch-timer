# Project notes

Training: four web apps (PWA) plus a Linux desktop wrapper.

1. `index.html`: home screen. `timer.html` + `js/`: Stretch Timer. `pilates/`: Pilates Mat. `mobility/`: Mobility. `flexibility/`: Flexibility (Mobility & Flexibility Toolkit course companion; a single page with its own styles, linked to the shared modules through `flexibility/js/bridge.js`).
2. Shared code: `js/engine.js` (timer), `js/sound.js` (sounds, voice), `js/apps.js` (app switcher), `js/controls.js` (Settings sound section, up-next steps), `js/sync.js` (GitHub gist sync of Pilates/Mobility history, Mobility levels and the whole Flexibility state, newest `updated` wins), `styles.css`.
   Session records need string `id` and ISO `start`/`end`; Mobility exercises may set `setup` (seconds to get into position; lengthens the transition before them and the side switch). Mobility level states carry `updated` (ms) so sync keeps the latest change, and `reconcileStored()` rebuilds counts from checked-in sessions (`results`, `levels`, `toProgress`) so check-ins from every device count. Record deletions with `recordDeleted` (via the stores' `deleteSession`/`clearHistory`).
3. `desktop/`: Electron app, Linux only (AppImage, .deb). `npm run dist` builds; `npm run dist:standalone` builds a copy without sync (js/sync.js is replaced by `scripts/sync-stub.js`, so keep the stub's exports in step with sync.js). Bump `version` in `desktop/package.json`.
4. When changing web files, raise `VERSION` in the matching `sw.js` (root, `pilates/`, `mobility/`, `flexibility/`) and list new files there. Service workers install with `cache: "reload"` so an update never mixes old and new files; `js/recover.js` shows a Repair prompt if an app fails to start.
5. Tests: `python3 -m http.server 8765`, then `tests.html`, `pilates/tests.html`, `mobility/tests.html`, `flexibility/tests.html`.
8. Never add course files (videos, PDFs, Drive links) from the Mobility & Flexibility Toolkit to the repository: the repository is public. The Flexibility app reads the course zip on the device.
6. Australian English and metric units in all text.
7. Exercise photos come from Wikimedia Commons under free licences, or were supplied by the owner (`supplied: true`, `source` = site shown on the picture). Credits live in `mobility/js/photos.js` and `js/photos.js` and must stay shown wherever a photo appears. Add new photo files to the matching `sw.js`.

## Equipment available for exercises

New or changed exercises may use any of these (and bodyweight):

1. Yoga blocks (4)
2. Yoga strap
3. Ankle weights, 2 kg
4. Broomstick (dowel)
5. Squat board, adjustable angle (slant board)
6. Sliding pads (2)
7. Kettlebells, pairs: 6, 8, 12, 16 and 20 kg
8. Foam roller
9. Hamstring stretch tool: two wooden rods joined by a fabric loop; sitting with legs straight, the feet go in the loop and the hands hold the rods to draw the torso forward
10. Lacrosse ball
11. Resistance bands, various thicknesses
