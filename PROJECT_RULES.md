# PROJECT_RULES.md — Chirp

These engineering, design, pedagogy, and accessibility rules govern every change in **Chirp**.

## 1. Purpose & Audience
- **Product**: Chirp — a complete interactive journey for learning music, music theory, and the standard 10-hole C diatonic harmonica (Richter tuning) from beginner to expert.
- **Mascot**: Chirp — a cheerful, cool golden-yellow and sky-blue cartoon songbird featured across every section illustration, logo, icon, and interactive badge.
- **Audience**: Complete beginners, younger learners, hobbyists, and developing musicians across smartphones, tablets, and desktops.
- **Tone**: Warm, encouraging, clear English with short, actionable instructions and musical concepts explained cleanly without clutter.

## 2. Curriculum & Pedagogy
- **4 Progressive Courses · 16 Units · 80 Lessons** with woven-in music theory:
  1. **First Breaths** (Beginner, Units 1–4): Sound, breath, posture, single notes, pulse, pitch contour, solfège, musical staff, audiation & ear echo.
  2. **Melody Maker** (Elementary, Units 5–8): Scales, intervals, triads, major vs. minor color, dynamics, phrasing, rhythmic chugging & groove.
  3. **Blues & Expression** (Intermediate, Units 9–12): Tongue blocking, draw/blow bends, 2nd position (Cross Harp), blues scale, turnarounds & 12-bar soloing.
  4. **Master Musician** (Expert, Units 13–16): Minor & modal positions, overblows/overdraws, chromaticism, jazz guide tones, reed gapping & live stage craft.
- **Research-backed blend**: Kodály (solfège & rhythm syllables), Orff Schulwerk (playful pattern improvisation), Dalcroze (steady pulse & movement), Suzuki (ear before eye), and Gordon MLT (audiation & call-and-response).
- **Practice & Repertoire**: 60 guided drills, 24 rhythm patterns, 28 skill challenges, 44 tips & pro tricks, 6 musical games, and 18 classic public-domain songs.

## 3. Visual & UX Standards
- **Aesthetic**: Playful cartoon sketchbook — warm ivory dotted paper (Light) and cozy midnight slate (Dark), vibrant marker accents (`#ffd43b`, `#2f80ed`, `#ff5a7e`, `#10b981`, `#8b5cf6`, `#ff8a4c`), crisp charcoal outlines, **zero heavy box/drop shadows**.
- **Typography**: `Fredoka` (display & buttons), `Nunito` (body & reading), `JetBrains Mono` (tabular numerals). Body text `>= 16px`; strict floor `12px` (`text-xs`) everywhere.
- **Responsive layout**: Zero horizontal overflow and zero internal scrollbars across `320px`, `390px`, `768px`, `1024px`, and `1440px+`.
- **Auto-scroll**: Navigating to any new page, lesson, lesson step, song, course, or practice tab snaps smoothly to the top of content.
- **Fast loading**: Lightweight compressed WebP Chirp illustrations (`~245 KB` total), lazy-loaded routes, procedural Web Audio synthesis, and offline service worker caching.

## 4. Accessibility & Privacy
- **Target**: WCAG 2.2 AA contrast in both Light and Dark modes, skip link, semantic landmarks, one `<h1>` per view, visible focus outlines, keyboard shortcuts (`1–0` Blow, `Shift+1–0` Draw), `prefers-reduced-motion`, and large-text / high-contrast settings.
- **Privacy**: Local-only browser storage (`localStorage`), no accounts, no tracking, and safe fallback if storage is unavailable.
- **Granular resets**: Learners can reset a single unit, an entire course, or all device progress without losing unrelated progress.

## 5. Credit
- **Developer**: MULWA
