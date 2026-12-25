# Chirp

**Learn music theory and master the 10-hole C diatonic harmonica — from first breath to expert improvisation.**

Chirp is a fast, colorful, responsive web application built for interactive music learning in the browser. It pairs a minimalist Japanese kawaii chibi aesthetic led by **Chirp**, our plump yellow and sky-blue songbird mascot, with real-time Web Audio synthesis, structured beginner-to-expert courses, woven-in music theory, ear training games, and a full practice studio — with zero accounts, zero tracking, and offline support.

---

## Highlights

- **4 Progressive Courses · 20 Units · 100 Lessons** — Takes learners smoothly from complete beginner to expert level with **Theory Spotlights**, **Fun Facts**, **Pro Tips**, and ultra-short lesson URLs (`/l/1`–`/l/100`).
- **80 Guided Practice Drills** — Technique, theory, ear training, rhythm, blues turnaround, modal, jazz `ii–V–I`, and circular-air breath drills with adjustable speed (`Slow`, `Normal`, `Brisk`), Listen First mode, and a synced treble staff.
- **32 Rhythm Patterns & Live Metronome** — 4/4 and 3/4 meters (including Chicago train shuffle, Celtic jig, boogie bassline, reggae skank, clave, afrobeat pocket, and bossa breeze), visual beat indicators, tempo descriptions, and precision audio clicks.
- **36 Skill Challenges & 60 Tips & Pro Tricks** — Filterable tip cards covering candle-flame breath control, circular box breathing, T–K double tonguing, slap–pull groove, octave splits, hand wah-wah, throat vibrato, flutter-tongue growl, lip glissandos, draw & blow bends, overblows, mic cupping, and audiation.
- **6 Interactive Musical Games** — Follow Notes, Listen & Guess, Read the Staff, Rhythm Tap, Memory Echo, and Matching (Note / Solfa).
- **22 Classic Songs** — Public-domain repertoire including *Hot Cross Buns*, *Mary Had a Little Lamb*, *Ode to Joy*, *Twinkle Twinkle*, *Frère Jacques*, *Aura Lee*, *Red River Valley*, *Auld Lang Syne*, *Greensleeves*, *Home on the Range*, *Scarborough Fair*, *Danny Boy*, and *Simple Gifts* with synced tab + musical staff view (`/s/:id`).
- **Music Theory Lab** — Hands-on explorers for the treble staff, Piano ↔ Harmonica Bridge, Kodály solfège ladder, Major vs. Minor chords, and rhythm blocks.
- **Sound Studio & Quick-Play Note Matrix** — Responsive 10-hole C diatonic note deck (`5+5` layout on compact screens and full `10`-hole layout on desktop) powered by a custom Web Audio free-reed synthesizer with keyboard shortcuts (`1–0` Blow, `Shift + 1–0` Draw).
- **First-Visit Landing Page & Seamless Dashboard Access** — Smart **Start Learning** / **Resume Learning** landing experience with a playable 4-note demo, instant **Dashboard** link, and clean two-column unit lesson cards.
- **Granular Progress Management** — Track XP, streaks, stars, ranks, and per-course completion locally on your device. Reset a **single unit**, an **entire course**, or all device progress at any time with inline confirmations.
- **Light & Dark Modes + Accessibility** — Complete Day and Night palettes, large-text and high-contrast toggles, reduced-motion support, keyboard navigation, skip links, and responsive layouts from `320px` phones to widescreen desktops.

---

## Curriculum Overview

| Course | Tier | Units | Theory Focus |
| :--- | :--- | :---: | :--- |
| **First Breaths** | Beginner | Units 1–5 | Pulse, pitch contour, solfège, staff reading & first songs |
| **Melody Maker** | Elementary | Units 6–10 | Major scales, intervals, triads, meter, arpeggios & songwriting |
| **Blues & Expression** | Intermediate | Units 11–15 | Tongue blocking, bending, 2nd position, slap–pull groove & 12-bar blues |
| **Master Musician** | Expert | Units 16–20 | Modes, overblows, jazz `ii–V–I` lines, circular air & concert finale |

Teaching methods integrated across lessons include **Kodály** (solfège and rhythm syllables), **Orff Schulwerk** (playful pattern exploration), **Dalcroze Eurhythmics** (steady pulse and movement), **Suzuki** (ear before eye), and **Gordon Music Learning Theory** (audiation and call-and-response).

---

## Tech Stack

- **UI & State**: React 19, TypeScript, React Hooks
- **Build & Tooling**: Vite 8, Tailwind CSS v4, `lucide-react`
- **Audio Engine**: Web Audio API custom harmonica, chord, and metronome synthesizer
- **Testing**: Node built-in test runner (`node:test`) via `tsx`
- **PWA & Offline**: Web App Manifest + Service Worker (`public/sw.js`)
- **Typography**: `Fredoka`, `Nunito`, and `JetBrains Mono`

---

## Project Structure

```text
.
├── public/                 # Icons, manifest, robots.txt, sitemap.xml, service worker
├── src/
│   ├── assets/images/      # Optimized minimalist kawaii chibi WebP art (~94 KB total)
│   ├── audio/              # Web Audio free-reed synthesizer & acoustic reed profiles
│   ├── components/
│   │   ├── common/         # BrandLogo, ErrorBoundary, KawaiiDoodles, PipiMascot (Chirp), loader
│   │   ├── harmonica/      # Interactive 2D Note Matrix & HarmonicaStage
│   │   ├── learn/          # Course tabs, unit accordion, editorial 2-column lesson grid
│   │   └── music/          # DrillRunner, MetronomeWidget, MusicalStaff, PianoBridge, TheoryLab
│   ├── data/
│   │   ├── courses/        # 4 modular course definitions (20 units, 100 lessons total)
│   │   ├── curriculum.ts   # Unified lesson lookup & short numeric route resolvers
│   │   ├── drills.ts       # 80 drills, 32 rhythm patterns, 36 challenges, 60 tips & tricks
│   │   ├── harmonicaData.ts# Single source of truth for 10-hole C Richter tuning & courses
│   │   └── songs.ts        # 22 public-domain songs with note timings
│   ├── pages/              # Landing, Home, Learn, Lesson, Practice, Theory, Songs, Studio, Progress, Settings
│   ├── utils/              # Progress store, routing, path layout, formatting & unit tests
│   ├── App.tsx             # Application shell, navigation, keyboard shortcuts & theme sync
│   ├── index.css           # Design tokens, Light/Dark palettes & reusable component styles
│   ├── main.tsx            # Entry point & service worker registration
│   └── types.ts            # Shared TypeScript interfaces
├── index.html              # Metadata, font loading & zero-flash theme initialization
├── PROJECT_RULES.md        # Design, pedagogy & accessibility standards
├── vercel.json             # Single-page app routing configuration
└── vite.config.ts          # Vite configuration & build optimization
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the local development server on http://localhost:3000
npm run dev

# Run unit tests
npm test

# Type-check the codebase
npm run lint

# Create a production build in dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Deployment

Chirp is a static single-page application ready for Vercel, Netlify, or any static host:

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **SPA fallback**: Configured in `vercel.json` (`/*` → `/index.html`)

---

## Developer

**Developed by MULWA**

All included songs are traditional public-domain melodies. All learner progress is stored privately on the user's own device via `localStorage`.
