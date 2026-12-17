# Home Fit · تمرین خانگی

Home fitness, boxing academy and nutrition app. Persian (RTL) with an English toggle, 3D exercise figures with highlighted muscles, and it works offline once loaded.

## Features

- **Home:** today's session, streak, sessions, minutes trained, water count.
- **Programs:** warm-up, abs and core, chest and arms, shoulders and back, legs and glutes, full-body fat burn, cool-down. Plus a library of every move.
- **30-day challenge:** three phases (10 days each) with gradual progression. Days 7, 14, 21 and 28 are active recovery. Completing a day unlocks the next.
- **Session runner:** 5-second prep, work and rest countdowns, rep counter, pause, skip, beeps, and a figure that matches the current move.
- **Boxing academy:** stance, footwork, jab, cross, hooks, uppercuts, slip, duck, shadowboxing, with 3D demos. Round timer (rounds, length, rest adjustable) with voice callouts when a Persian or English voice exists on the device.
- **Nutrition:** BMR (Mifflin-St Jeor), TDEE, calorie target by goal, protein, carbs and fat. Home-food meal plan at 1500, 1800 or 2200 kcal. Water tracker and food log.
- **Progress:** 30-day calendar, streak, recent sessions, reset.

All data is stored locally in the browser (`localStorage`). Nothing is sent anywhere.

## Run it

It is a static site (HTML, CSS, JS). Any static host or a local server works. Opening `index.html` directly from disk works for most features, but the service worker (offline mode) needs `http://` or `https://`.

```bash
cd fitness-app
python -m http.server 8080
# open http://localhost:8080
```

## Install

- **Windows:** in Edge or Chrome, open the ⋯ menu and choose *Install app*. Or use the *نصب برنامه* button in the top bar. It then runs in its own window with its own icon.
- **Android:** Chrome menu → *Install app*.
- **iPhone:** Safari → Share → *Add to Home Screen*.

The app must be served over HTTPS (for example GitHub Pages) to install from a remote URL.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Layout, install prompt |
| `css/app.css` | Dark athletic theme, responsive layout |
| `js/figure.js` | 3D mannequin engine (Three.js), keyframe poses, highlights |
| `js/data.js` | Exercises (bilingual), programs, 30-day plan generator, boxing lessons, meals |
| `js/app.js` | UI, timers, boxing rounds, nutrition, progress |
| `js/vendor/three.min.js` | Three.js r149 (MIT), vendored so the app works offline |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA: offline cache and install |

## Later: Android APK

The app is plain web code, so it can be wrapped as an Android app with [Capacitor](https://capacitorjs.com/) (`npx cap add android`) without rewriting it. A Flutter rewrite is not needed for that.

## Medical note

Training and nutrition figures are general guidance. If you have a condition, pain, an injury or are pregnant, check with a doctor or physiotherapist before starting.
