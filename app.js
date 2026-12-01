// Pedra a Pedra — Game Logic
// State machine: routes → start → go_to → validate → question → [next barraca | results]

(function () {
  "use strict";

  // ---- Current Route & Barraques ----
  let currentRoute = null;
  let barraques = []; // alias of currentRoute.barraques, for map.js compat

  // ---- Game State ----
  let currentBarracaIndex = 0; // frontier: first barraca without a submitted answer
  let viewedBarracaIndex = 0; // barraca whose form is on screen (may be a revisit)
  let frontierPhase = "goTo"; // frontier's in-flow screen: "goTo" | "question"
  let drafts = {}; // barracaId -> selected option index, not yet submitted
  let currentScreenName = "routes";
  let answers = []; // { barracaId, selectedIndex, isCorrect }
  let locationResults = []; // { barracaId, status: 'correct' | 'incorrect' | 'not_checked' }
  let currentLocationStatus = null;
  let selectedOptionIndex = null;

  // ---- DOM References ----
  const screens = {
    routes: document.getElementById("screen-routes"),
    start: document.getElementById("screen-start"),
    goTo: document.getElementById("screen-go-to"),
    question: document.getElementById("screen-question"),
    results: document.getElementById("screen-results"),
  };

  // ---- Utility: Show/Hide Screens ----
  function showScreen(name) {
    currentScreenName = name;
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");

    // Show/hide progress bar and subtitle
    const progressBar = document.getElementById("progress-bar");
    const subtitle = document.getElementById("header-subtitle");

    if (name === "routes") {
      progressBar.classList.add("hidden");
      subtitle.textContent = "Descobreix les barraques de pedra seca a peu de ruta";
    } else if (name === "start") {
      progressBar.classList.add("hidden");
      subtitle.textContent = currentRoute ? currentRoute.subtitle : "";
    } else {
      progressBar.classList.remove("hidden");
      subtitle.textContent = currentRoute ? currentRoute.name : "";
    }

    // Initialize map when entering game screens
    if (name === "goTo") {
      GameMap.setCurrentView("goTo");
      GameMap.init();
      GameMap.highlightCurrent(viewedBarracaIndex);
    } else if (name === "question") {
      GameMap.setCurrentView("question");
      GameMap.init();
      GameMap.highlightCurrent(viewedBarracaIndex);
    }
  }

  // ---- Utility: Haversine Distance (meters) ----
  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ---- Utility: Build Progress Bar Dynamically ----
  function buildProgressBar() {
    const progressBar = document.getElementById("progress-bar");
    progressBar.innerHTML = "";
    for (let i = 0; i < barraques.length; i++) {
      const step = document.createElement("button");
      step.type = "button";
      step.className = "progress-step";
      step.dataset.index = String(i);
      progressBar.appendChild(step);
    }
  }

  // ---- Utility: Update Progress Bar ----
  // Steps before the frontier are "completed" (answered) or "skipped" (passed
  // without answering) — both tappable revisits; the frontier step is "current",
  // future steps stay locked, and all steps lock on results.
  function updateProgress() {
    const onResults = currentScreenName === "results";
    const steps = document.querySelectorAll(".progress-step");
    steps.forEach((step, i) => {
      step.classList.remove("completed", "skipped", "current");
      const isCurrent = i === currentBarracaIndex;
      let statusClass = null;
      let statusLabel = "pendent";
      if (isCurrent) {
        statusClass = "current";
        statusLabel = "actual";
      } else if (i < currentBarracaIndex) {
        const answered = answers.some((a) => a.barracaId === barraques[i].id);
        statusClass = answered ? "completed" : "skipped";
        statusLabel = answered ? "completada" : "saltada";
      }
      if (statusClass) step.classList.add(statusClass);
      step.disabled = onResults || i > currentBarracaIndex;
      step.setAttribute("aria-current", isCurrent ? "step" : "false");
      step.setAttribute(
        "aria-label",
        `Barraca ${i + 1} de ${barraques.length}: ${statusLabel}`
      );
    });
  }

  // ---- Screen: Route List ----
  function renderRouteList() {
    const list = document.getElementById("routes-list");
    list.innerHTML = "";

    routes.forEach((route) => {
      const card = document.createElement("div");
      card.className = "card route-card";
      card.innerHTML = `
        <h2>${route.name}</h2>
        <p class="route-subtitle">${route.subtitle}</p>
        <p class="muted">${route.description}</p>
        <p class="muted" style="margin-top: 8px;">
          📍 ${route.barraques.length} barraques
        </p>
        <div class="btn-group" style="margin-top: 16px;">
          <button class="btn btn-primary btn-route" data-route-id="${route.id}">
            Jugar →
          </button>
        </div>
      `;
      list.appendChild(card);
    });

    // Attach click handlers
    list.querySelectorAll(".btn-route").forEach((btn) => {
      btn.addEventListener("click", () => {
        const routeId = btn.dataset.routeId;
        selectRoute(routeId);
      });
    });
  }

  // ---- Select a Route ----
  function selectRoute(routeId) {
    currentRoute = routes.find((r) => r.id === routeId);
    if (!currentRoute) {
      console.error("Route not found:", routeId);
      return;
    }

    // Set global references for map.js
    barraques = currentRoute.barraques;
    window.barraques = barraques;
    window.currentRoute = currentRoute;

    // Reset map instances so they rebuild with new data
    GameMap.resetAll();

    // Build progress bar for this route
    buildProgressBar();

    // Populate start screen
    document.getElementById("start-title").textContent = currentRoute.name;
    document.getElementById("start-description").textContent = currentRoute.description;
    document.getElementById("start-area").textContent = currentRoute.area;

    const wikilocLink = document.getElementById("start-wikiloc-link");
    if (currentRoute.wikilocUrl) {
      wikilocLink.href = currentRoute.wikilocUrl;
      wikilocLink.textContent = currentRoute.wikilocLabel || "Veure ruta a Wikiloc";
      document.getElementById("start-wikiloc").classList.remove("hidden");
    } else {
      document.getElementById("start-wikiloc").classList.add("hidden");
    }

    // Update URL to reflect selected route
    const url = new URL(window.location);
    url.searchParams.set("route", currentRoute.id);
    window.history.replaceState({}, "", url);

    showScreen("start");
  }

  // ---- URL Routing: Check for ?route= param ----
  function checkUrlRoute() {
    const params = new URLSearchParams(window.location.search);
    const routeId = params.get("route");
    if (routeId) {
      const route = routes.find((r) => r.id === routeId);
      if (route) {
        selectRoute(routeId);
        return true;
      }
    }
    return false;
  }

  // ---- Screen: Start → Begin Game ----
  document.getElementById("btn-start").addEventListener("click", () => {
    currentBarracaIndex = 0;
    answers = [];
    locationResults = [];
    drafts = {};
    goToBarraca();
  });

  document.getElementById("btn-back-routes").addEventListener("click", () => {
    showScreen("routes");
  });

  // ---- Screen: Go To Barraca ----
  function goToBarraca() {
    const barraca = barraques[currentBarracaIndex];
    viewedBarracaIndex = currentBarracaIndex;
    frontierPhase = "goTo";
    updateProgress();

    // Set barraca image with fallback
    const goToImage = document.getElementById("go-to-image");
    const imagePath = `images/${barraca.id}.jpg`;
    goToImage.onerror = function () { this.src = "images/placeholder.svg"; };
    goToImage.src = imagePath;
    goToImage.alt = barraca.name;

    document.getElementById("go-to-title").textContent =
      `Ves a la ${barraca.name}`;
    document.getElementById("go-to-description").textContent =
      `Barraca ${currentBarracaIndex + 1} de ${barraques.length}. Ves fins a la ubicació i prem "He arribat".`;

    const infoLink = document.getElementById("go-to-info");
    infoLink.href = barraca.infoUrl;

    // Reset UI state for this barraca
    currentLocationStatus = null;
    selectedOptionIndex = null;
    locationRequested = false;
    document.getElementById("btn-arrived").classList.remove("hidden");
    document.getElementById("validate-section").classList.add("hidden");
    document.getElementById("validate-content").innerHTML = "";
    document.getElementById("validate-buttons").classList.add("hidden");

    showScreen("goTo");
  }

  // ---- Screen: Validate Location ----
  let locationRequested = false;

  function requestLocation() {
    const validateSection = document.getElementById("validate-section");
    const validateContent = document.getElementById("validate-content");

    // Show loading state
    validateSection.classList.remove("hidden");
    validateContent.innerHTML =
      '<p><span class="spinner"></span>Comprovant la teva ubicació...</p>';

    // Hide the "He arribat" button once first request is made
    if (!locationRequested) {
      document.getElementById("btn-arrived").classList.add("hidden");
      locationRequested = true;
    }

    if (!navigator.geolocation) {
      handleLocationResult("unsupported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const barraca = barraques[currentBarracaIndex];
        const distance = haversine(
          position.coords.latitude,
          position.coords.longitude,
          barraca.lat,
          barraca.lng
        );

        if (distance <= barraca.toleranceMeters) {
          handleLocationResult("correct", distance);
        } else {
          handleLocationResult("incorrect", distance);
        }
      },
      (error) => {
        handleLocationResult("error", null, error.message, error.code);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  document.getElementById("btn-arrived").addEventListener("click", () => {
    requestLocation();
  });

  function handleLocationResult(status, distance, errorMsg, errorCode) {
    const validateContent = document.getElementById("validate-content");
    const barraca = barraques[currentBarracaIndex];

    // Store result
    let storedStatus = "not_checked";

    switch (status) {
      case "correct":
        storedStatus = "correct";
        currentLocationStatus = "correct";
        validateContent.innerHTML = `
          <div class="validation-result success">
            ✅ Ets a la barraca! Has arribat correctament.
            <div class="muted" style="margin-top: 4px; font-weight: 400;">
              Distància: ~${Math.round(distance)}m
            </div>
          </div>
        `;
        break;

      case "incorrect":
        storedStatus = "incorrect";
        currentLocationStatus = "incorrect";
        validateContent.innerHTML = `
          <div class="validation-result warning">
            ⚠️ Sembla que no ets exactament a la barraca.
            <div class="muted" style="margin-top: 4px; font-weight: 400;">
              Ets a ~${Math.round(distance)}m de la ubicació (marge: ${barraca.toleranceMeters}m).
              Estàs segur que hi ets?
            </div>
          </div>
        `;
        break;

      case "error":
        storedStatus = "not_checked";
        currentLocationStatus = null;
        if (errorCode === 1) {
          // PERMISSION_DENIED — browser remembers the denial; guide the user
          validateContent.innerHTML = `
            <div class="validation-result error">
              📍 Has rebutjat compartir la ubicació.
              <div class="muted" style="margin-top: 4px; font-weight: 400;">
                El navegador recorda aquesta decisió i no tornarà a demanar-te-la.
                Per reactivar-la:
              </div>
              <ul style="margin-top: 8px; padding-left: 20px; font-weight: 400; line-height: 1.6;">
                <li><strong>Chrome / Edge:</strong> toca la icona 🔒 a la barra d'adreces → Configuració del lloc → Ubicació → Permetre</li>
                <li><strong>Safari (macOS):</strong> Safari → Configuració → Llocs web → Ubicació → triar aquest lloc</li>
                <li><strong>Safari (iOS):</strong> Configuració → Safari → Ubicació → Permitir</li>
              </ul>
              <div class="muted" style="margin-top: 8px; font-weight: 400;">
                Un cop activada, recarrega la pàgina i torna a començar.
              </div>
            </div>
          `;
        } else {
          validateContent.innerHTML = `
            <div class="validation-result error">
              📍 No hem pogut verificar la teva ubicació.
              <div class="muted" style="margin-top: 4px; font-weight: 400;">
                ${errorMsg || "Assegura't d'activar la localització al teu dispositiu."}
              </div>
            </div>
          `;
        }
        break;

      case "unsupported":
        storedStatus = "not_checked";
        currentLocationStatus = null;
        validateContent.innerHTML = `
          <div class="validation-result error">
            📍 El teu navegador no suporta geolocalització.
          </div>
        `;
        break;
    }

    locationResults.push({
      barracaId: barraca.id,
      status: storedStatus,
    });

    // Show buttons (hide "Revalidate" on permission denied — it would fail again)
    const validateButtons = document.getElementById("validate-buttons");
    validateButtons.classList.remove("hidden");
    document.getElementById("btn-revalidate").classList.toggle(
      "hidden",
      status === "error" && errorCode === 1
    );
  }

  // Revalidate location
  document.getElementById("btn-revalidate").addEventListener("click", () => {
    // Remove the last location result for this barraca before re-checking
    const barracaId = barraques[currentBarracaIndex].id;
    const lastResult = locationResults[locationResults.length - 1];
    if (lastResult && lastResult.barracaId === barracaId) {
      locationResults.pop();
    }

    document.getElementById("validate-content").innerHTML = "";
    document.getElementById("validate-buttons").classList.add("hidden");
    requestLocation();
  });

  // Continue to question
  document.getElementById("btn-continue").addEventListener("click", () => {
    document.getElementById("validate-section").classList.add("hidden");
    document.getElementById("validate-buttons").classList.add("hidden");
    frontierPhase = "question";
    showQuestion(currentBarracaIndex);
  });

  // ---- Screen: Question ----
  // Shows the question for the given barraca index: the frontier during normal
  // flow, or a completed barraca revisited through the progress bar.
  function showQuestion(barracaIndex) {
    viewedBarracaIndex = barracaIndex;
    const barraca = barraques[viewedBarracaIndex];
    const isRevisit = viewedBarracaIndex < currentBarracaIndex;

    // Set barraca image with fallback
    const questionImage = document.getElementById("question-image");
    const imagePath = `images/${barraca.id}.jpg`;
    questionImage.onerror = function () { this.src = "images/placeholder.svg"; };
    questionImage.src = imagePath;
    questionImage.alt = barraca.name;

    document.getElementById("question-title").textContent = barraca.question;

    const optionsContainer = document.getElementById("options-container");
    optionsContainer.innerHTML = "";

    barraca.options.forEach((option, index) => {
      const li = document.createElement("li");
      li.className = "option-item";
      li.textContent = option;
      li.dataset.index = index;
      li.addEventListener("click", () => selectOption(index));
      optionsContainer.appendChild(li);
    });

    // Restore the previous selection: unsubmitted draft first, then the
    // submitted answer, so navigating back and forth never loses state
    const submitted = answers.find((a) => a.barracaId === barraca.id);
    const draftIndex = drafts[barraca.id];
    selectedOptionIndex =
      draftIndex !== undefined
        ? draftIndex
        : submitted
          ? submitted.selectedIndex
          : null;

    if (selectedOptionIndex !== null) {
      const selectedItem = optionsContainer.querySelector(
        `.option-item[data-index="${selectedOptionIndex}"]`
      );
      if (selectedItem) selectedItem.classList.add("selected");
      document.getElementById("btn-answer").disabled = false;
    } else {
      document.getElementById("btn-answer").disabled = true;
    }

    document.getElementById("btn-answer").textContent = submitted
      ? "Actualitzar resposta"
      : "Respondre";

    const revisitHint = document.getElementById("question-revisit-hint");
    if (!isRevisit) {
      revisitHint.classList.add("hidden");
    } else if (submitted) {
      revisitHint.textContent =
        "Barraca ja completada: pots actualitzar la teva resposta. Per continuar el joc on l'has deixat, toca l'indicador de la barraca actual a la barra de progrés.";
      revisitHint.classList.remove("hidden");
    } else {
      revisitHint.textContent =
        "Barraca saltada: encara no l'has contestat. Respon-la per comptar com a completada; per tornar al teu punt del joc, toca l'indicador de la barraca actual.";
      revisitHint.classList.remove("hidden");
    }

    // Skipping only makes sense at the frontier (a revisit is already past it)
    document
      .getElementById("btn-skip-question")
      .classList.toggle("hidden", isRevisit);
    document.getElementById("question-status").classList.add("hidden");

    showScreen("question");
  }

  function selectOption(index) {
    selectedOptionIndex = index;
    document.querySelectorAll(".option-item").forEach((item) => {
      item.classList.toggle("selected", parseInt(item.dataset.index) === index);
    });
    document.getElementById("btn-answer").disabled = false;
    drafts[barraques[viewedBarracaIndex].id] = index;
  }

  // Answer and proceed. On the frontier this advances the game; on a revisit
  // it replaces the stored answer instead of double-counting it.
  document.getElementById("btn-answer").addEventListener("click", () => {
    if (selectedOptionIndex === null) return;

    const barraca = barraques[viewedBarracaIndex];
    const isCorrect = selectedOptionIndex === barraca.correctOption;

    const existing = answers.find((a) => a.barracaId === barraca.id);
    if (existing) {
      existing.selectedIndex = selectedOptionIndex;
      existing.isCorrect = isCorrect;
    } else {
      answers.push({
        barracaId: barraca.id,
        selectedIndex: selectedOptionIndex,
        isCorrect: isCorrect,
      });
    }
    delete drafts[barraca.id];

    if (viewedBarracaIndex !== currentBarracaIndex) {
      // Revisit: stay on screen, confirm, and refresh the step (e.g. skipped
      // flips to completed once the late answer is stored)
      document.getElementById("question-status").classList.remove("hidden");
      updateProgress();
      return;
    }

    // Move to next barraca or show results
    currentBarracaIndex++;
    if (currentBarracaIndex >= barraques.length) {
      showResults();
    } else {
      goToBarraca();
    }
  });

  // ---- Skip Barraca (defer semantics) ----
  // Skips the frontier barraca: the game advances without recording an answer,
  // so the barraca stays incomplete (hatched amber step) until answered later.
  function skipCurrentBarraca() {
    if (viewedBarracaIndex !== currentBarracaIndex) return;

    currentBarracaIndex++;
    if (currentBarracaIndex >= barraques.length) {
      showResults();
    } else {
      goToBarraca();
    }
  }

  document
    .getElementById("btn-skip-go-to")
    .addEventListener("click", skipCurrentBarraca);
  document
    .getElementById("btn-skip-question")
    .addEventListener("click", skipCurrentBarraca);

  // ---- Progress Bar Navigation ----
  // Tap a completed step to revisit that barraca's question; tap the current
  // step to return to the frontier. Future steps stay locked.
  document.getElementById("progress-bar").addEventListener("click", (e) => {
    const step = e.target.closest(".progress-step");
    if (!step || step.disabled) return;

    const index = parseInt(step.dataset.index, 10);
    if (isNaN(index) || index < 0 || index > currentBarracaIndex) return;

    if (index === currentBarracaIndex) {
      returnToFrontier();
      return;
    }

    showQuestion(index);
  });

  // Return to the frontier barraca, restoring its in-flow screen
  function returnToFrontier() {
    if (viewedBarracaIndex === currentBarracaIndex) return;
    viewedBarracaIndex = currentBarracaIndex;

    if (frontierPhase === "question") {
      showQuestion(currentBarracaIndex);
    } else {
      // The go-to screen still holds the frontier's in-progress state
      // (image, validation result, buttons) — only show it again
      showScreen("goTo");
    }
  }

  // ---- End Game (available at any point) ----
  const confirmEndModal = document.getElementById("confirm-end-modal");
  
  document.querySelectorAll(".btn-end-game").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmEndModal.classList.add("active");
    });
  });

  document.getElementById("btn-confirm-end").addEventListener("click", () => {
    confirmEndModal.classList.remove("active");
    showResults();
  });

  document.getElementById("btn-cancel-end").addEventListener("click", () => {
    confirmEndModal.classList.remove("active");
  });

  // Close modal when clicking outside
  confirmEndModal.addEventListener("click", (e) => {
    if (e.target === confirmEndModal) {
      confirmEndModal.classList.remove("active");
    }
  });

  // ---- Screen: Results ----
  function showResults() {
    const totalBarraca = barraques.length;
    const totalAnswered = answers.length;
    const correctAnswers = answers.filter((a) => a.isCorrect).length;

    // Calculate scores
    const answerScore = totalAnswered > 0 ? correctAnswers / totalAnswered : 0;
    // Completion counts answered barraques only: skipped ones stay incomplete
    const completionScore = totalAnswered / totalBarraca;

    // Location score: only count barraca where location was actually checked
    const locationChecks = locationResults.filter(
      (l) => l.status === "correct" || l.status === "incorrect"
    );
    const correctLocations = locationChecks.filter(
      (l) => l.status === "correct"
    ).length;
    const hasLocationData = locationChecks.length > 0;
    const locationScore = hasLocationData
      ? correctLocations / locationChecks.length
      : null;

    // Final score
    let finalScore;
    if (locationScore !== null) {
      finalScore = (answerScore + completionScore + locationScore) / 3;
    } else {
      finalScore = (answerScore + completionScore) / 2;
    }
    const finalPercent = Math.round(finalScore * 100);

    // Render results
    document.getElementById("score-percent").textContent = `${finalPercent}%`;

    document.getElementById("score-answers").textContent =
      `${correctAnswers}/${totalAnswered}`;
    document.getElementById("score-completion").textContent =
      `${totalAnswered}/${totalBarraca}`;
    document.getElementById("score-locations").textContent = hasLocationData
      ? `${correctLocations}/${locationChecks.length}`
      : "—";

    // Failed questions review
    const reviewContainer = document.getElementById("review-container");
    const failedAnswers = answers.filter((a) => !a.isCorrect);

    if (failedAnswers.length === 0) {
      reviewContainer.innerHTML =
        '<p style="text-align: center; padding: 24px 0; color: var(--color-success); font-weight: 600;">🎉 Totes les respostes correctes!</p>';
    } else {
      reviewContainer.innerHTML = "";
      failedAnswers.forEach((ans) => {
        const barraca = barraques.find((b) => b.id === ans.barracaId);
        const userAnswer = barraca.options[ans.selectedIndex];
        const correctAnswer = barraca.options[barraca.correctOption];

        const div = document.createElement("div");
        div.className = "review-item";
        div.innerHTML = `
          <div class="barraca-name">${barraca.name}</div>
          <div class="question-text">${barraca.question}</div>
          <div class="answer-row wrong">
            ✗ La teva resposta: ${userAnswer}
          </div>
          <div class="answer-row correct">
            ✓ Resposta correcta: ${correctAnswer}
          </div>
        `;
        reviewContainer.appendChild(div);
      });
    }

    showScreen("results");
    // Lock every step and show the full progress on the results screen
    updateProgress();
  }

  // ---- Restart (same route) ----
  document.getElementById("btn-restart").addEventListener("click", () => {
    currentBarracaIndex = 0;
    answers = [];
    locationResults = [];
    drafts = {};
    currentLocationStatus = null;
    selectedOptionIndex = null;
    showScreen("start");
  });

  // ---- Go to Route List ----
  document.getElementById("btn-go-routes").addEventListener("click", () => {
    showScreen("routes");
  });

  // ---- Map Expansion ----
  function openFullscreenMap() {
    const mapOverlay = document.getElementById("map-overlay");
    mapOverlay.classList.add("active");
    GameMap.openFullscreen();
  }

  function closeFullscreenMap() {
    const mapOverlay = document.getElementById("map-overlay");
    mapOverlay.classList.remove("active");
    GameMap.closeFullscreen();
  }

  // Expand buttons on thumbnails
  document.getElementById("btn-expand-map-go-to").addEventListener("click", openFullscreenMap);
  document.getElementById("btn-expand-map-question").addEventListener("click", openFullscreenMap);

  // Close button on fullscreen
  document.getElementById("btn-close-map").addEventListener("click", closeFullscreenMap);

  // "Centrar en mi" button on fullscreen
  document.getElementById("btn-map-center").addEventListener("click", () => {
    GameMap.centerOnUser("fullscreen");
  });

  // ---- Init ----
  renderRouteList();

  // Check URL for direct route access (QR scan)
  if (!checkUrlRoute()) {
    showScreen("routes");
  }
})();
