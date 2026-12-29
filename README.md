# Training: Stretch Timer, Pilates Mat and Mobility (web app)

This folder is one installable app with four parts. Opening the site shows a home screen to choose from:

1. **Stretch Timer**: Nick Program 2, interval timer, tempo timer and custom programs (`timer.html`).
2. **Pilates Mat**: the 34 original mat exercises (`pilates/`).
3. **Mobility**: progressive hip, spine and hamstring sessions (`mobility/`).
4. **Flexibility**: Mobility & Flexibility Toolkit course progress, programs, timed workouts, measurements and goals (`flexibility/`).

Tap the title at the top of any app to switch to another app or go back to **All apps**. On a wide screen (desktop browser, tablet in landscape, desktop app) the apps use a two-column layout with a large timer. If a workout is running, the app asks before leaving it. Each app keeps its own settings and history. The home screen marks the last app used and shows progress for Pilates, Mobility and Flexibility.

## Sync between iPhone and computer

Pilates, Mobility and Flexibility progress (session history, Mobility levels and the Flexibility data) can be shared between devices through a private GitHub gist. Settings and Stretch Timer programs stay on each device.

1. On the home screen, select **Set up** under *Sync between devices*.
2. Follow the link to create a GitHub token with the *gist* permission (a free GitHub account is enough), paste it and select **Connect**.
3. Do the same on the other device, with the same token or a new one.

Sync then runs by itself when an app opens and after each workout or check-in; **Sync now** runs it straight away. Sessions from both devices are combined, deleted sessions stay deleted, and for each Mobility track the most recent level change wins. The token is stored only on the device and sent only to GitHub. A secret gist is not listed publicly, but anyone with its address can read it. **Options → Disconnect** removes the token from a device.

It's a *web app* (PWA): you put these files on a free website once, then add the site to your iPhone home screen. It then opens full-screen with its own icon like a normal app, and it works offline: the first visit stores all four apps on the phone.

## 1. Put it online with GitHub Pages (free, about 5 minutes)

1. Sign up for a free account at [github.com](https://github.com) if you don't have one.
2. Click **+** (top right) → **New repository**.
   - Repository name: `stretch-timer`
   - Choose **Public**. A free account can only publish public repositories, so anyone with the link can see the files, including your program.
   - Click **Create repository**.
3. On the new repository page, click **uploading an existing file**.
4. Open this `pwa` folder in the Files app on your computer and select **everything inside it**: `index.html`, `timer.html`, `styles.css`, `sw.js`, `manifest.webmanifest`, and the `js`, `fonts`, `icons`, `pilates` and `mobility` folders. Drag them all onto the upload page. Upload the *contents*, not the `pwa` folder itself. Then click **Commit changes**.
5. Go to the repository's **Settings** → **Pages**. Under *Build and deployment*, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then click **Save**.
6. Wait about a minute and refresh that page. It shows your site's address, which looks like:
   `https://YOUR-USERNAME.github.io/stretch-timer/`

Check that the address opens in a browser on your computer. You should see the home screen with the four apps.

**If you'd rather keep it private:** Cloudflare Pages (free) lets you upload the folder directly without a public repository. Sign up at [pages.cloudflare.com](https://pages.cloudflare.com), choose **Create → Pages → Upload assets**, and drag in this folder.

## 2. Add it to your iPhone home screen

1. On your iPhone, open the site's address in **Safari**.
2. Tap the **Share** button (the square with an arrow) → **Add to Home Screen** → **Add**.
3. Open **Training** from the new home screen icon. Always open it from the icon, not from Safari.

It now runs full-screen and works offline. Your settings and custom programs are saved on the phone.

## 3. Using it on the iPhone

- **Sound starts with your first tap of Start.** iPhones don't allow sound until you tap something.
- **Silent switch:** on iOS 17 and later, the app plays sound even when the ring/silent switch is set to silent. On older iOS versions, turn silent mode off to hear it.
- **Screen stays on while the timer runs.** This needs iOS 18.4 or later when opened from the home screen. On older iOS versions, set *Settings → Display & Brightness → Auto-Lock* to a longer time while you work out.
- **Leaving the app:** if you switch apps or lock the phone, iOS pauses the app and there's no sound. The timer keeps time, though. When you come back, it jumps to where the workout should be now.
- **Sound, voice and ticks:** in Settings, under Sound. **Test voice** there speaks a phrase and reports the voice used, or why none played. Settings can be opened during a workout to change these; the other settings are available once the workout is stopped.
- **Between exercises:** during the rest before a new exercise, the screen shows that exercise (marked *Up next*) and its instructions.
- **Program menu:** tap the program name at the top to switch between Nick Program 2, Interval timer, Tempo timer and your custom programs, or to enter a new custom program.
- **Backup:** *Settings → Backup → Export* saves your settings and custom programs to a file. Use *Import* to load them on another phone, or to load the desktop app's `~/.config/stretch-timer/programs.json`.

## Exercise photos

32 Mobility exercises and 7 Stretch Timer exercises show a picture: most from Wikimedia Commons, 13 Mobility pictures supplied by the app's owner (credited as supplied, with the site shown on the picture). They appear on the main screen, in the Library and on each exercise's page (Stretch Timer: tap the photo). Each Commons photo is used under the free licence shown in its credit line (photographer, licence and a link to its Commons page), resized and in some cases cropped. The credits are kept in `mobility/js/photos.js` and `js/photos.js`; the files are in `mobility/img/` and `img/timer/`. Exercises without a photo had no freely licensed picture that clearly shows that movement.

## If an app does not load

If an app shows a message saying it did not load properly, select **Repair**. It downloads a fresh copy of the app; settings, history and levels are kept.

## Updating the app later

1. Change the files.
2. In `sw.js`, raise the version number on the `VERSION` line, for example from `stretch-timer-v1` to `stretch-timer-v2`.
3. Upload the changed files to the repository again, the same way as before (**Add file → Upload files**).

The phone downloads the new version in the background. It shows up the **second** time you open the app after the upload. Your settings and custom programs are kept.

## Testing on your computer

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765 for the home screen, http://localhost:8765/timer.html for the Stretch Timer, or http://localhost:8765/tests.html to run the 14 engine tests in the browser.

## Files

| File | What it is |
|---|---|
| `index.html` | The home screen for choosing an app |
| `js/apps.js` | The list of apps and the *switch app* entries in each app's title menu |
| `js/sync.js` | Sync through a private GitHub gist: merging, deletions, automatic syncing |
| `timer.html`, `styles.css` | The Stretch Timer page, and the look shared by the Stretch Timer, Pilates and Mobility apps |
| `js/workout.js` | Nick Program 2's exercises and tempo helpers |
| `js/programs.js` | The interval timer, tempo timer and custom programs |
| `js/engine.js` | The timer: builds the segments and keeps time from the clock |
| `js/sound.js` | Wood-block sounds (Web Audio) and voice (speech synthesis) |
| `js/store.js` | Saving settings, custom programs and backups on the phone |
| `js/app.js` | The screen, program menu, Settings and custom program editor |
| `sw.js`, `manifest.webmanifest`, `icons/` | What makes the combined app installable and work offline. Its cache lists every file of all four apps, so add new files there too. |
| `fonts/` | Bebas Neue, the timer font (SIL Open Font License, see `fonts/LICENSE.txt`) |
| `tests.html` | Browser tests for the engine. It isn't needed on the phone, but uploading it does no harm. |

---

# Pilates Mat (the `pilates` folder)

A second app in the same site that guides you through the 34 original Pilates mat exercises, in the order Joseph Pilates published them in *Return to Life Through Contrology* (1945). It uses the Stretch Timer's timer engine and wood-block sounds, so it is uploaded alongside the Stretch Timer files rather than on its own.

## Opening it

After uploading, it is at `https://YOUR-USERNAME.github.io/stretch-timer/pilates/`. It is also on the **Training** home screen. To install it as a separate icon instead, open that address in Safari and use **Share → Add to Home Screen**; it then works offline on its own, but switching to another app opens it with a browser bar.

## What it does

1. **Workout length:** tap the title at the top (or Settings) to choose 15, 25 or 45 minutes.
   - 15 min: the 10 fundamental exercises.
   - 25 min: adds the intermediate exercises (21 in total).
   - 45 min: all 34.
   - Repetitions and the time between exercises are adjusted so the workout fits the length. Settings → Exercises → *All 34 every time* keeps every exercise in every length with fewer repetitions (15 minutes then runs about 17 minutes).
2. **Pace:** Slow, Standard or Brisk breathing. Slower breathing gives fewer repetitions in the same time.
3. **Rep exercises at your own pace:** exercises done for a number of repetitions have no countdown. The screen shows the reps, the breath tempo (breathe in · pause · breathe out · pause, in the four coloured cells) and the exercise's steps. When you finish, tap or click the timer area, or press Space, to move on to the next side or exercise. The voice names each exercise and its reps.
4. **Timed exercises:** The Hundred (10 breaths of 5 counts in and 5 counts out, a tick for each arm pump) and Swimming are done to a breath count, so they keep the timer, with a different wood-block sound for each part of the breath. A short timed transition comes before each of them. Settings → *Rep exercises* → *Timed by tempo* times every exercise instead, as before. Settings → *Speak breath cues* also says "Breathe in" and "Breathe out" on timed exercises.
5. **Time left** is an estimate at the breath tempo, including change-over time, when rep exercises are done at your own pace.
6. **Photos:** each exercise shows four photos of Joseph Pilates performing it, numbered 1–4 in sequence, from the *Return to Life* poster (© Pilates Guild, used with permission). Tap the photos for step-by-step instructions, the breathing pattern, focus and cautions. During the transition before each exercise its steps are shown on screen.
7. **Library:** Settings → Library: all 34 exercises with photos. From an exercise's page you can exclude it from your workouts (for example, for an injury) or jump to it.
8. **Progress:** sessions this week, day streak, total sessions and time, a 5-week calendar (green = complete, dark green = partial), recent sessions, and how many times you have completed each exercise. A session is saved as you go, so closing the app mid-workout keeps what you did. Sessions shorter than 1 minute with no finished exercise are not saved.
9. **Backup:** Settings → Backup → *Export* saves your settings and history to a file; *Import* loads it on another phone.

Controls: Space starts and pauses, and during a rep exercise moves on to the next step. ◀ ▶ and the list jump between exercises (the session continues), ■ Stop ends the session.

## Testing on your computer

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/pilates/ for the app, or http://localhost:8765/pilates/tests.html to run its 13 tests.

## Files

| File | What it is |
|---|---|
| `pilates/index.html`, `pilates/pilates.css` | The page; it also uses the Stretch Timer's `styles.css` and font |
| `pilates/js/data.js` | The 34 exercises: level, repetitions, breath tempo, steps and cautions |
| `pilates/img/` | One 2×2 photo card per exercise, cropped from the *Return to Life* poster |
| `pilates/js/plan.js` | Fits the workout to 15, 25 or 45 minutes and builds the segments (timed, or tap-to-advance for rep exercises) |
| `pilates/js/store.js` | Settings, workout history and progress figures |
| `pilates/js/app.js` | The screen, Settings, Library and Progress |
| `pilates/sw.js`, `pilates/manifest.webmanifest`, `pilates/icons/` | Installable and offline. Raise `VERSION` in `pilates/sw.js` when you change its files. |
| `pilates/tests.html` | Browser tests |

The instructions and cautions are short coaching notes. Seek medical advice before starting if you have an injury, osteoporosis or are pregnant; the advanced exercises load the neck and spine.

---

# Mobility (the `mobility` folder)

A third app in the same site: guided hip, spine and hamstring mobility sessions that get harder as you meet benchmarks. Exercises are drawn from yoga, Pilates and rehabilitation exercise. It uses the Stretch Timer's timer engine, wood-block sounds and styles, so it is uploaded alongside the Stretch Timer files.

## Opening it

After uploading, it is at `https://YOUR-USERNAME.github.io/stretch-timer/mobility/`. It is also on the **Training** home screen. To install it as a separate icon instead, open that address in Safari and use **Share → Add to Home Screen**.

## What it does

1. **12 movement tracks**, each a ladder of 6 levels. Levels 1–4 need little or no equipment; levels 5 and 6 add equipment (yoga blocks, bands, sliding pads, 2 kg ankle weights, kettlebells, the hamstring stretch tool) and unlock once level 4's benchmark has been met. The aim is to own each position: the early levels build passive range, the middle levels hold that range with your own muscles, and the top levels add load at the end of the range (for example, the Cossack squat with 16–20 kg, the reverse Nordic, the hip airplane and slider split slides), because strength training improves range of motion about as much as stretching:

   | Region | Tracks |
   |---|---|
   | Hip | Flexion, extension, abduction (adductor length), adduction (inner-thigh strength), external rotation, internal rotation |
   | Spine | Flexion, extension, lateral flexion, rotation |
   | Hamstrings | Active and loaded (nerve glide → deficit kettlebell Romanian deadlift), length (strap stretch → slider split slides) |

2. **Sessions:** tap the title at the top (or Settings) to choose *Full* (all 12 tracks, about 18 minutes at level 1), *Hips* or *Spine + Hamstrings*. Each track contributes the exercise at your current level. One-sided exercises run left, then right, with 5 s to switch sides. Exercises that take longer to get into position (couch stretch, Copenhagen plank, pigeon, splits, kettlebell and ankle-weight exercises) get a longer change-over, 6–15 s, before the exercise and between sides; the time between exercises is never shorter than the Settings choice. An exercise's page shows its change-over.
3. **Equipment:** pressing Start on a new session first lists everything the session needs (each item with the exercises that use it, and a box to tick as you gather it), so the session runs without stopping. Settings → *Show the equipment needed before each session* turns this off.
4. **Tempo:** exercises done in reps are timed part by part, for example *Lift 2 s · Hold 1 s · Lower 2 s*. A tempo row shows the parts with the current one lit, each part has its own wood-block sound, and voice counts the reps (Settings → *Speak each part of a rep* also says each part).
5. **Benchmarks:** every exercise has a benchmark shown on the main screen, for example *"Straight leg reaches 80° or more with the other leg flat, 45 s each side."* Tap the card for steps and cautions. Passive holds also show an optional end-range contraction for the last 20 s (press into the stretch for 10 s, then lift out of it for 10 s). Cautions were checked against published sources (physiotherapy, yoga and Pilates references) and say when to stop, back off or avoid an exercise.
6. **Check-in and progression:** at the end of a session (or after **■ Stop** if any exercise was finished), mark each exercise:
   - **Met:** benchmark achieved at the full dose. Meeting it in 3 sessions in a row moves the track up a level (Settings → Progression: 2, 3 or 4 sessions). Meeting level 4 moves the track on to the equipment levels; at level 6 it marks the track *mastered*. Tracks already mastered at level 4 move to level 5 automatically.
   - **Not yet:** the count starts again at this level.
   - **Too hard:** pain, or it could not be done with control. The track steps back a level.
   Choose **Later** to check in from Progress afterwards (most recent session only).
   The counts are rebuilt from the check-ins saved in your session history whenever the app opens or syncs, so check-ins made on different devices all count.
7. **Library:** Settings → Library: all 72 exercises by track, with their source (yoga, Pilates, rehab or strength) and equipment. From an exercise's page you can choose that level manually, or exclude the whole track from sessions (for example, for an injury).
8. **Progress:** mobility score (levels gained across all tracks; 100% = every track mastered at level 6), sessions this week, day streak, level ups, a ladder for every track, and recent sessions.
9. **Backup:** Settings → Backup → *Export* saves settings, levels and history to a file; *Import* loads it on another phone. *Reset levels* returns every track to level 1.

## Testing on your computer

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/mobility/ for the app, or http://localhost:8765/mobility/tests.html to run its 25 tests.

## Files

| File | What it is |
|---|---|
| `mobility/index.html`, `mobility/mobility.css` | The page; it also uses the Stretch Timer's `styles.css` and font |
| `mobility/js/data.js` | The 12 tracks and 72 exercises: source, dose, equipment, steps, benchmark and caution |
| `mobility/js/plan.js` | Builds a session from your levels and turns it into timed segments |
| `mobility/js/store.js` | Settings, levels, the progression rules, history and progress figures |
| `mobility/js/app.js` | The screen, check-in, Settings, Library and Progress |
| `mobility/sw.js`, `mobility/manifest.webmanifest`, `mobility/icons/` | Installable and offline. Raise `VERSION` in `mobility/sw.js` when you change its files. |
| `mobility/tests.html` | Browser tests |

Stretch to mild tension, never pain. Stop any exercise that causes sharp, pinching or nerve-like pain and mark it *Too hard*. Seek medical advice before starting if you have an injury, recent surgery, osteoporosis or hypermobility, or are pregnant.

# Flexibility (the `flexibility` folder)

A fourth app for Matt Smith's *Mobility & Flexibility Toolkit* course (bought separately). It tracks course lessons, builds and edits training programs (including the side split, pike and shoulder Phase 1 builders), times workouts with each drill's tempo, holds and rests, and keeps a training log, measurements and goals. It was previously the separate Flexibility Tracker app.

## Opening it

It is at `https://YOUR-USERNAME.github.io/stretch-timer/flexibility/` and on the **Training** home screen.

## The course

No course files are in this repository or on the website. To see the lessons, choose the course zip (`Matt.Smith.The.Mobility.Flexibility.Toolkit.zip`) under **Dashboard → Choose course zip**:

1. The app reads the zip on the device and uploads nothing. The lesson list is kept in the browser's storage; Drive documents open as Google Drive previews.
2. Browsers do not keep access to a chosen file, so the app asks for the zip again once per visit, the first time a video, PDF or picture is opened.
3. Lesson ids match the old Flexibility Tracker, so lesson progress carries over.

## Moving data from the old Flexibility Tracker

1. Phone (same github.io site): the data is picked up automatically the first time the app opens.
2. Old desktop app: **Dashboard → Import**, then choose `~/.local/share/flexibility-tracker/data.json`.

With sync on, the Flexibility data syncs as a whole: the copy saved most recently wins, so finish a change on one device before making another on a second device.

| File | What it is |
|---|---|
| `flexibility/index.html` | The page: dashboard, course, program editor and builders, training log with the workout timer, measurements, goals |
| `flexibility/js/course.js` | Reads the course zip on the device and indexes its lessons |
| `flexibility/js/bridge.js` | Connects the page to the shared app switcher, sync and offline support |
| `flexibility/sw.js`, `flexibility/manifest.webmanifest`, `flexibility/icons/` | Installable and offline. Raise `VERSION` in `flexibility/sw.js` when you change its files. |
| `flexibility/tests.html` | Browser tests |

---

# Desktop app (the `desktop` folder)

The same four apps (home screen, Stretch Timer, Pilates Mat, Mobility and Flexibility) as a Linux desktop app. It opens in its own window, works offline and keeps its own settings and history (separate from the phone).

## Installing

Use either file from a build (see below):

1. **AppImage** (any distribution): `chmod +x Training-1.0.13.AppImage`, then run `./Training-1.0.13.AppImage`. To add it to the applications menu, use a tool such as AppImageLauncher or Gear Lever.
2. **.deb** (Debian, Ubuntu, Mint, Pop!_OS): `sudo apt install ~/Downloads/training-desktop_1.0.13_amd64.deb` (use the folder the file is in; the path must start with `./`, `~/` or `/`). Training then appears in the applications menu. Remove it with `sudo apt remove training-desktop`.

The .deb installs an AppArmor profile (`/etc/apparmor.d/training-desktop`) that Ubuntu 23.10 and later need before Electron apps can start; removing the package removes it.

If the AppImage does not start on Ubuntu 22.04 or later, install FUSE 2 with `sudo apt install libfuse2` (Ubuntu 24.04: `libfuse2t64`). On Ubuntu 23.10 and later it also needs to be started with `--no-sandbox`, because the AppArmor profile only covers the installed .deb; prefer the .deb there.

## Getting a build

1. On github.com, open **Actions → Desktop app → Run workflow**. When it finishes (about 5 minutes), download `training-linux` under **Artifacts**.
2. Or push a tag such as `desktop-v1.0.0` to publish the files on a Releases page.
3. Or build it yourself (below).

## Using it

1. **Apps** menu: All apps (Ctrl+0), Stretch Timer (Ctrl+1), Pilates Mat (Ctrl+2), Mobility (Ctrl+3). It asks before leaving a running workout. The title menu inside each app switches apps as on the phone.
2. **Full screen:** press F11 (or **View → Full Screen**); F11 or Shift+Esc leaves it. In a wide window or full screen the apps switch to a two-column layout, with the exercise and controls on the left and the large timer on the right, and everything scales to the screen size (designed for 1600 × 900, enlarged on bigger screens). Ctrl+= and Ctrl+- make it larger or smaller; **View → Normal size** resets. The window size, full screen and zoom are remembered. Press Alt to show the menu bar.
3. Space starts and pauses, the ◀ ▶ arrow keys move between exercises, Esc stops.
4. Backups: Export on the phone and Import on the desktop (or the other way round) to move history and levels across.
5. Voice cues use the system speech engine (speech-dispatcher, installed with Ubuntu and recommended by the .deb). Settings → Sound → **Test voice** speaks a phrase and reports the voice used. If it reports no voices, install them with `sudo apt install speech-dispatcher espeak-ng speech-dispatcher-espeak-ng`, then restart the app.

## Building it yourself

Needs [Node.js](https://nodejs.org) 20 or later.

```bash
cd desktop
npm install
npm start            # run it
npm run dist         # AppImage and .deb in desktop/dist
npm run dist:standalone   # the same without sync between devices (for sharing)
```

`npm start` and `npm run dist` copy the web app from the repository root into `desktop/web` first, so changes to the phone app are picked up by the next desktop build.

| File | What it is |
|---|---|
| `desktop/main.js` | Opens the window, serves the bundled web app and builds the Apps menu |
| `desktop/scripts/copy-web.js` | Copies the web app into `desktop/web` before running or building; with `STANDALONE=1` it swaps in `sync-stub.js` and removes the sync panel |
| `desktop/scripts/sync-stub.js` | Do-nothing replacement for `js/sync.js` in the standalone build, which never contacts GitHub |
| `desktop/package.json` | Electron and package settings |
| `desktop/build/icon.png` | App icon |
| `.github/workflows/desktop.yml` | Builds the AppImage and .deb on GitHub |
