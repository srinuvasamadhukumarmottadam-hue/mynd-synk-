# Mind Synk Mobile (React Native + Expo + TypeScript)

THINK • CONNECT • PLAY • BELONG

This is the standalone **React Native + Expo** mobile companion app alongside the **Mind Synk** web app.

## Features included
- **Onboarding & Auth Demo** — Welcome screen with dual animated stylized avatars, phone/email + demo OTP flow, age confirmation, and Guest mode.
- **5-Tab Bottom Navigation** — `Home`, `Friends`, `Synk`, `Chat`, and `Profile`.
- **Animated Stylized 3D-Shaded Cartoon Avatars** — Floating/breathing aura animations with customizable skin, hair, outfit, aura, accessories (`glasses`, `headphones`, `halo`, `crown`), and expressions.
- **Mind Synk Arena** — Dual animated avatars linked by a glowing brain/heart pulse arc, countdown timer, Synk Energy Meter, and 4 interactive modes (**Mind Match**, **Memory Synk**, **Emotion Match**, **Quick Synk**).
- **AI Friendship Assistant (`Synk Helper`)** — Bilingual conversation starters, shared-interest friend recommendations, 2-player game picks, and quick EN ↔ తెలుగు phrases.
- **Find Friends** — Search, language filters, mutual interest highlights, smart match %, Connect, Chat, and Block.
- **Private Chat & Live Rooms** — One-to-one chat + Live Voice Room preview tabs.
- **Profile, Rewards & Safety Centre** — Avatar builder, XP/streaks, achievements, block list, local data reset, and instant **`EN` / `తెలుగు`** switcher persisted via `AsyncStorage`.

## Run locally
```bash
cd mobile
npm install
npx expo start
```
Scan the QR code with **Expo Go** on Android or iOS, or press `a` / `i` / `w` for emulator or web preview.

## Demo boundaries
All accounts, OTP checks, friends, messages, voice rooms, XP, and AI suggestions run locally on the device (`AsyncStorage`). Game compatibility scores are playful game indicators — not scientific measurements of personality, emotions, or relationships.
