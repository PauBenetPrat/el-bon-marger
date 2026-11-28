# El Bon Marger — Agent Instructions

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
data.js       — Barraques data (coordinates, questions, links)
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
START → GO_TO_BARRACA → VALIDATE_LOCATION → ANSWER_QUESTION → [next barraca or END]
                                                                              ↓
                                                              SHOW_RESULTS → START (restart)
```

States:
- `start` — Welcome screen, "Començar" button
- `go_to` — "Ves a la barraca N" with "He arribat" button
- `validate` — Geolocation check, show result, option to revalidate
- `question` — Show question, collect answer, don't reveal correctness
- `results` — Final score and failed-question summary
- Player can press "Finalitzar" at any point during the game

## Scoring Formula

```
finalScore = (answerScore + completionScore + locationScore) / 3

answerScore     = correctAnswers / totalAnswered (0–1)
completionScore = barraquesVisited / totalBarraques (0–1)
locationScore   = correctLocations / totalLocationChecks (0–1, or excluded if never shared)
```

If location was never shared, `locationScore` is excluded and the average is computed over the remaining two factors.

## Data Format

Each barraca in `data.js`:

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
