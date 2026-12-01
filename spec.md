# El Bon Marger — Specification

## 1. Overview

"El Bon Marger" is a geolocation-based game that guides players through 5 traditional dry-stone huts (barraques) in Guardiola. At each location, the player validates their position via GPS and answers a trivia question about dry-stone construction (marges). The game tracks accuracy, completion, and location verification, then presents a final score and review of missed questions.

## 2. Screens and Flow

### 2.1 Start Screen

- Title: "El Bon Marger"
- Brief description of the game
- Single button: **"Començar"**
- Pressing it transitions to `go_to` for barraca 1

### 2.2 Go To Barraca Screen

- Message: **"Ves a la barraca N"** (where N is 1–5)
- Barraca name displayed
- **"+ info"** button → opens `infoUrl` in a new tab
- **"He arribat"** button → triggers geolocation request
- **"Saltar aquesta barraca"** button → skips to the next barraca without recording an answer
- **"Finalitzar"** button → ends the game immediately

### 2.3 Validate Location Screen

- After pressing "He arribat", request GPS position
- Three outcomes:

| Outcome | Message |
|---------|---------|
| **Within tolerance** | "Ets a la barraca! ✅" |
| **Outside tolerance** | "Sembla que no ets exactament a la barraca. Estàs segur? (±Xm)" |
| **GPS denied/error** | "No hem pogut verificar la teva ubicació. Vols tornar-ho a intentar?" |

- Buttons after validation:
  - **"Revalidar ubicació"** → re-runs geolocation
  - **"Continuar"** → proceeds to the question regardless of location result
- Location result is recorded (correct / incorrect / not checked) but the user is not told if their answer is right

### 2.4 Question Screen

- Question text displayed
- Multiple-choice options (radio buttons or tap-to-select)
- **"Respondre"** button → stores the answer and moves to the next barraca
- **"Saltar aquesta barraca"** button → skips to the next barraca without recording an answer
- **"Finalitzar"** button → ends the game
- No feedback on correctness during the game

### 2.5 Results Screen

Shown when:
- The player completes barraca 5's question, OR
- The player presses "Finalitzar" at any point

Content:
1. **Congratulations message**: "Enhorabona! Has acabat el joc d'El Bon Marger 🎉"
2. **Final score** (0–100%) with breakdown:
   - Respostes correctes: X/Y
   - Joc completat: N/9 barraques
   - Ubicacions verificades: M/P
3. **Summary of failed questions**: for each wrong answer, show:
   - Barraca name
   - Question text
   - User's answer (marked ✗)
   - Correct answer (marked ✓)
4. **"Tornar a jugar"** button → resets the game

## 3. Geolocation

- Use `navigator.geolocation.getCurrentPosition()` with `enableHighAccuracy: true`
- Distance calculation: Haversine formula
- Tolerance: defined per barraca in data (default ~100m)
- If geolocation is denied or unavailable, the game continues without location data
- Location checks that were never performed (denied) are excluded from the location score

## 4. Scoring

```
answerScore     = correctAnswers / totalAnswered     (0.0 – 1.0)
completionScore = answeredBarraques / totalBarraques (0.0 – 1.0)
locationScore   = correctLocations / totalLocationChecks (0.0 – 1.0)

finalScore = average of available factors × 100
```

If no location was ever verified: `finalScore = (answerScore + completionScore) / 2 × 100`

A barraca only counts toward completion once its question is answered. Skipping a barraca (defer semantics) leaves it incomplete — the score can be fully recovered by going back and answering it later via its progress-bar step.

## 5. Data

9 barraques with:
- Name
- GPS coordinates (lat, lng)
- Tolerance in meters
- Trivia question about dry-stone construction / marges
- 4 answer options (one correct)
- External link for "+ info"

## 6. UI / UX Requirements

- **Mobile-first**: designed for phone screens, played outdoors
- **Large touch targets**: buttons ≥ 44px height
- **High contrast**: readable in direct sunlight
- **No external dependencies**: everything loads locally
- **Catalan language**: all user-facing text in Catalan
- **No build step**: open `index.html` directly in a browser

## 7. Future Considerations (out of scope for v1)

- PWA with service worker for offline play
- Leaderboard with localStorage
- More barraca routes
- Sound effects
- Share results on social media
