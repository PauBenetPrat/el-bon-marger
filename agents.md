# Pedra a Pedra — Agent Instructions

## Project Overview

A single-page geolocation game built with vanilla HTML, CSS, and JavaScript. No build tools, no frameworks, no bundler. Opens directly in a browser.

## Tech Stack

- **HTML5** — semantic markup
- **CSS3** — plain CSS, mobile-first responsive design
- **Vanilla JavaScript (ES6+)** — no frameworks, no dependencies
- **Geolocation API** — browser native
- **localStorage** — optional, for persisting progress

## File Structure

```
index.html    — Main page, all game screens
style.css     — All styles, mobile-first
app.js        — Game logic, state machine, scoring
routes.js     — Route data (routes with barraques, coordinates, questions, links)
agents.md     — This file
spec.md       — Full specification
```

## Conventions

- **Language**: UI text in Catalan. Code comments and identifiers in English.
- **No build step**: files are served as-is. No npm, no bundler, no transpiler.
- **Mobile-first**: the game is played outdoors on a phone. Touch targets ≥ 44px. Readable at arm's length in sunlight.
- **Offline-friendly**: all assets are local. No external CDN dependencies.
- **Accessible**: semantic HTML, sufficient contrast, ARIA labels where needed.

## Game State Machine

```
ROUTES → START → GO_TO_BARRACA → VALIDATE_LOCATION → ANSWER_QUESTION → [next barraca or END]
                                                                                           ↓
                                                                           SHOW_RESULTS → START / ROUTES
```

States:
- `routes` — Main menu, list of available routes (also the landing page when no `?route=` param)
- `start` — Route intro screen with description and "Començar" button
- `go_to` — "Ves a la barraca N" with "He arribat" button
- `validate` — Geolocation check, show result, option to revalidate
- `question` — Show question, collect answer, don't reveal correctness
- `results` — Final score and failed-question summary
- Player can press "Finalitzar" at any point during the game
- URL routing: `?route=routeId` goes directly to the start screen of that route (for QR codes)

## Scoring Formula

```
finalScore = (answerScore + completionScore + locationScore) / 3

answerScore     = correctAnswers / totalAnswered (0–1)
completionScore = answeredBarraques / totalBarraques (0–1; skipped barraques stay incomplete until answered)
locationScore   = correctLocations / totalLocationChecks (0–1, or excluded if never shared)
```

If location was never shared, `locationScore` is excluded and the average is computed over the remaining two factors.

## Data Format

Each route in `routes.js`:

```js
{
  id: "sector3-guixola",           // URL-friendly identifier (used in ?route=xxx)
  name: "Sector 3 - La Guíxola",   // Display name
  subtitle: "Barraques de Pedra Seca", // Subtitle shown in header during game
  description: "...",              // Route description for the start screen
  area: "...",                     // Area info / tips
  wikilocUrl: "https://...",       // Wikiloc route link
  wikilocLabel: "...",             // Link label
  gpxFile: "ruta-barraques-pedra-seca-2026.gpx", // GPX file for map
  barraques: [...]                 // Array of barraques (see below)
}
```

Each barraca inside a route's `barraques` array:

```js
{
  id: 1,
  name: "Barraca de [name]",
  lat: 39.XXXXX,
  lng: 2.XXXXX,
  toleranceMeters: 100,   // acceptable GPS error radius
  question: "Question text?",
  options: ["A", "B", "C", "D"],
  correctOption: 0,       // index into options
  infoUrl: "https://..."  // "+ info" link
}
```

## Key Implementation Notes

- Use `navigator.geolocation.getCurrentPosition()` with `enableHighAccuracy: true`
- Haversine formula for distance between two lat/lng points
- GPS can fail or be denied — always handle gracefully
- Questions are shown one at a time, answers are stored but not revealed until the end
- "+ info" button opens the barraca's link in a new tab
- Progress bar segments are tappable `<button>`s (44px touch target): a completed (green) segment reopens that barraca's question, the current (dark green) segment returns to the frontier, future segments are disabled
- `currentBarracaIndex` is the game frontier (first unanswered barraca); `viewedBarracaIndex` is the barraca shown on screen. Revisits only re-render the question screen, so the frontier's go-to DOM (validation result, buttons) survives a round trip
- Re-answering a revisited barraca upserts into `answers` by `barracaId` (never appends a duplicate); unsubmitted option selections live in `drafts` keyed by barraca id
- Skipping (defer semantics): "Saltar aquesta barraca" on the go-to/question screens advances the frontier without recording an answer; skipped steps render hatched amber and stay tappable, so the player can answer later and restore completion
- No per-barraca "skipped" flag is stored — it is derived in `updateProgress`/`showResults` as frontier-passed with no submitted answer
