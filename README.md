# Larry — Interactive SVG Cloth Puppet Studio

An interactive, fully articulated **SVG cloth puppet** that runs entirely in the browser. Larry has a jointed skeleton, a wardrobe of costumes, expressive face controls and lip-sync, extended here with a voice, microphone puppeteering and a script director.

**Developed by MD. Atiqul Islam (Atik)** · [atik.cmttiu1001@gmail.com](mailto:atik.cmttiu1001@gmail.com)

> The original rig, artwork and narration come from Wuppet Workshop's "Larry — Complete SVG Cloth Puppet Rig" (MIT). This version adds the Atik's Studio features listed below.

---

## Features

### Original rig
- Layered felt-texture SVG puppet with a two-segment limb solver for elbows and knees
- 9 costumes (polo, flannel, tuxedo, drum major, bandmaster, conductor, movie director, Santa, base felt)
- 22 body moves (wave, dance, march, conduct, bow, and more)
- 38 facial expressions, 11 mouth shapes, eye, eyelid and eyebrow sliders
- Recorded narration with timed captions and lip-sync
- Skeleton view, playboard (waist-up) mode and spotlight shadow

### Added in Atik's Studio
| Feature | What it does |
| --- | --- |
| **Real voice + lip-sync** | Type text and Larry speaks it using the Web Speech API, with voice, speed and pitch controls |
| **Mic lip-sync** | Larry's mouth follows your live microphone input |
| **Script Director** | Write `cue: line` rows and Larry performs them in order |
| **Show reel** | One-click performance that introduces the developer |
| **Dev jokes** | Programming jokes with a mischievous face, laugh and applause |
| **Eye follow** | Larry's eyes track your cursor or finger |
| **Poke Larry** | Click him for a random reaction |
| **Stage lights** | Six lighting themes: warm, cool blue, neon pink, forest green, gold, dim |
| **Confetti** | Canvas particle celebration with a ta-da |
| **Surprise costume** | Random outfit change |

## Getting started

The page loads its wardrobe and show scripts from `files.wuppetworkshop.com`, so you need an internet connection. Serve the folder over HTTP instead of opening the file directly:

```bash
cd dist            # or src
python3 -m http.server 8000
# open http://localhost:8000
```

Or use any static server, for example `npx serve`.

Press **Play** to hear the original screen test, then open **Backstage** to direct Larry.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1`–`9` | Play the first nine moves (wave, hello, tada, shrug, point, think, clap, dance, march) |
| `J` | Larry tells a dev joke |
| `R` | Random costume |
| `Esc` | Close the Backstage drawer |

Shortcuts are ignored while you are typing in a field.

## Script Director

Each line is `cue: dialogue`. The cue is optional and can be a **move**, a **costume** or an **expression** (case-insensitive). Larry applies the cue, then speaks the dialogue. A line with a cue and no dialogue just performs the cue.

```text
Happy: Hi, I'm Larry!
wave: Welcome to my stage.
director: Today I'm a movie director.
action: Lights, camera... action!
conductor: Now I conduct the orchestra.
conduct: One, two, three, four.
bow: Thank you, you've been wonderful.
```

- **Moves:** wave, hello, tada, shrug, point, think, clap, dance, march, walk, kick, jump, tap, parade, conduct, action, bow, armR, armL, legR, legL, runaway
- **Costumes:** base, polo, flannel, tux, drumMajor, bandmaster, conductor, director, santa
- **Expressions:** Friendly, Curious, Happy, Delighted, Surprised, Mischievous, Smug, Sad, Angry, Shy, Scared, Sleepy, and more (see the Expressions section in Backstage)

Use **Cut!** to stop a running script.

## Project structure

```text
larry-complete-svg-cloth-puppet-rig/
├── README.md
├── LICENSE.txt
├── src/                 # editable source
│   ├── index.html       # SVG stage + Backstage controls + Atik's Studio panel
│   ├── style.css        # stage and drawer styles
│   ├── script.js        # rig: face, skeleton, costumes, moves, lip-sync
│   ├── extras.js        # Atik's Studio features (voice, mic, script director, jokes...)
│   ├── extras.css       # Studio styles
│   ├── images/          # felt, fabric, face and mouth WebP artwork
│   └── New Larry narration.mp3
└── dist/                # built copy (same files plus README.html)
```

All additions live in `extras.js` and `extras.css`. `extras.js` uses the rig's own globals (`mouth`, `applyExpression`, `playMove`, `dress`, `MOVES`, `COSTUMES`, `expressions`), so it needs no build step.

## Tech stack

- Vanilla JavaScript (ES6+), HTML5, CSS3
- SVG for the puppet, Canvas for confetti
- Web Speech API (speech synthesis) and Web Audio API (microphone analysis)

## Browser support

Current Chrome, Edge, Firefox and Safari. Notes:
- Available voices depend on your browser and operating system.
- Mic lip-sync needs microphone permission and a secure context (`localhost` or HTTPS).

## Ideas for next steps

- Export a performance as a video with `MediaRecorder`
- Save and load scripts with `localStorage`
- Add more reels and joke packs
- Hook speech events to caption highlighting

## Credits and license

- Original Larry rig, artwork and narration: Wuppet Workshop (MIT License).
- Studio features, developer credit and documentation: **MD. Atiqul Islam (Atik)**.

Released under the MIT License. See `LICENSE.txt`.
