# MindSynk

Think. Play. Grow. — Know Your Mind • Play • Reflect • Grow.

MindSynk is a responsive React + Vite prototype for a multiplayer mind assessment and connection game. The browser demo includes navigation for the project’s main experiences, a 100-question prompt library, local matching, room setup previews, sample chat, mini games, safety controls, and an interactive 3D brain.

## Run locally

```sh
npm install
npm run dev
```

Vite runs the app at `http://localhost:5173` by default.

## Demo boundaries

This is a front-end preview. Login, rooms, friend requests, messages, notifications, and profile data are local to the browser. Sample profiles and community metrics are labeled as demo data. Real-time rooms, authentication, persistent accounts, AI API calls, and moderation need a secured backend before production use. The matching fallback compares submitted answers, interests, and selected preferences; it does not read thoughts or measure scientific compatibility.

## 3D asset

`public/assets/brain.glb` is the CC0 brain model from Innerscene’s [3D Parts Library](https://www.innerscene.com/tools/library/3d-parts/brain-10d8f88f), adapted from MakeHuman/MPFB CC0 assets. CC0 permits reuse without attribution; the source is recorded here for provenance.
