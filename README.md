# 🧘 PauseState

[PauseState](https://pausestate.net/) offers a 3D breathing timer, three landscapes and two narrated meditations. Choose **Guided sessions** to start One Breath at a Time (5 minutes) or The Art of Listening (10 minutes). Both tracks include synthesized narration, bells and optional captions.

The [original app](https://pausestate.net/v1/) retains its own history and daily goals in the same browser. The guided app keeps a separate session history.

## Original PauseState (v1)

<!-- Replace the image below with your own recording:
     1. Record a short GIF or MP4 of the app in action
     2. Place it in the repo (e.g. demo/pausestate-demo.gif)
     3. Update the path below
     You can use tools like LICEcap, Kap, or ShareX to record a GIF -->

<p align="center">
  <img src="demo/pausestate-demo.gif" alt="PauseState Demo" width="600" />
</p>

## Features

- **Guided Breathing Patterns** — Box Breathing (4-4-4-4), Relaxing 4-7-8, Deep Calm, Energizing, or fully customizable timings
- **Beautiful Visuals** — Animated breathing circle with particle effects and nature-themed backgrounds
- **Session Timer** — Set your desired meditation length (1-60 minutes) with countdown display
- **Meditation Tracking** — All sessions are saved locally and viewable in your progress dashboard
- **Daily Streaks** — Track consecutive days of practice with a streak counter
- **Daily Goals** — Set a daily minutes target and watch your progress
- **Session Summary** — After each session see your duration, pattern, streak, and goal progress
- **Privacy First** — All data stays in your browser. No accounts, no tracking, no servers.

## Breathing Patterns

| Pattern | Inhale | Hold | Exhale | Pause |
|---------|--------|------|--------|-------|
| Box Breathing | 4s | 4s | 4s | 4s |
| Relaxing 4-7-8 | 4s | 7s | 8s | - |
| Deep Calm | 6s | - | 6s | - |
| Energizing | 2s | 2s | 2s | - |
| Custom | You choose! | | | |

## Development

```bash
npm ci
npm start       # preview the guided app at http://127.0.0.1:3127
npm run start:v1 # React development server for v1
npm test        # run tests
npm run build   # assemble and validate both apps in build/
```

## Deployment

Deploys automatically to GitHub Pages on push to `main` via GitHub Actions.

1. Go to repository **Settings > Pages**
2. Set **Source** to **GitHub Actions**
3. Push to `main` -- the workflow handles the rest

## Tech Stack

The guided app in `guided/` uses Canvas, Web Audio and local MP3s. The React app in `src/` builds with a /v1 asset prefix. Pull requests build both apps without deploying.

## License

[MIT](LICENSE)
