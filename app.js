// El Bon Marger — Game Logic
// State machine: start → go_to → validate → question → [next barraca | results]

(function () {
  "use strict";

  // ---- Game State ----
  let currentBarracaIndex = 0;
  let answers = []; // { barracaId, selectedIndex, isCorrect }
  let locationResults = []; // { barracaId, status: 'correct' | 'incorrect' | 'not_checked' }
  let currentLocationStatus = null;
  let selectedOptionIndex = null;
  let barraquesVisited = 0;

  // ---- DOM References ----
  const screens = {
    start: document.getElementById("screen-start"),
    goTo: document.getElementById("screen-go-to"),
    question: document.getElementById("screen-question"),
    results: document.getElementById("screen-results"),
  };

  // ---- Utility: Show/Hide Screens ----
  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");

    // Initialize map when entering game screens
    if (name === "goTo") {
      GameMap.setCurrentView("goTo");
      GameMap.init();
      GameMap.highlightCurrent(currentBarracaIndex);
    } else if (name === "question") {
      GameMap.setCurrentView("question");
      GameMap.init();
      GameMap.highlightCurrent(currentBarracaIndex);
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

  // ---- Utility: Update Progress Bar ----
  function updateProgress() {
    const steps = document.querySelectorAll(".progress-step");
    steps.forEach((step, i) => {
      step.classList.remove("completed", "current");
      if (i < currentBarracaIndex) {
        step.classList.add("completed");
      } else if (i === currentBarracaIndex) {
        step.classList.add("current");
      }
    });
  }

  // ---- Screen: Start ----
  document.getElementById("btn-start").addEventListener("click", () => {
    currentBarracaIndex = 0;
    answers = [];
    locationResults = [];
    barraquesVisited = 0;
    goToBarraca();
  });

  // ---- Screen: Go To Barraca ----
  function goToBarraca() {
    const barraca = barraques[currentBarracaIndex];
    barraquesVisited++;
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
        handleLocationResult("error", null, error.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  document.getElementById("btn-arrived").addEventListener("click", () => {
    requestLocation();
  });

  function handleLocationResult(status, distance, errorMsg) {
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
        validateContent.innerHTML = `
          <div class="validation-result error">
            📍 No hem pogut verificar la teva ubicació.
            <div class="muted" style="margin-top: 4px; font-weight: 400;">
              ${errorMsg || "Assegura't d'activar la localització al teu dispositiu."}
            </div>
          </div>
        `;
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

    // Show buttons
    document.getElementById("validate-buttons").classList.remove("hidden");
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
    showQuestion();
  });

  // ---- Screen: Question ----
  function showQuestion() {
    const barraca = barraques[currentBarracaIndex];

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

    selectedOptionIndex = null;
    document.getElementById("btn-answer").disabled = true;

    showScreen("question");
  }

  function selectOption(index) {
    selectedOptionIndex = index;
    document.querySelectorAll(".option-item").forEach((item) => {
      item.classList.toggle("selected", parseInt(item.dataset.index) === index);
    });
    document.getElementById("btn-answer").disabled = false;
  }

  // Answer and proceed
  document.getElementById("btn-answer").addEventListener("click", () => {
    if (selectedOptionIndex === null) return;

    const barraca = barraques[currentBarracaIndex];
    const isCorrect = selectedOptionIndex === barraca.correctOption;

    answers.push({
      barracaId: barraca.id,
      selectedIndex: selectedOptionIndex,
      isCorrect: isCorrect,
    });

    // Move to next barraca or show results
    currentBarracaIndex++;
    if (currentBarracaIndex >= barraques.length) {
      showResults();
    } else {
      goToBarraca();
    }
  });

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
    const completionScore = barraquesVisited / totalBarraca;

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
      `${barraquesVisited}/${barraques.length}`;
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
  }

  // ---- Restart ----
  document.getElementById("btn-restart").addEventListener("click", () => {
    currentBarracaIndex = 0;
    answers = [];
    locationResults = [];
    barraquesVisited = 0;
    currentLocationStatus = null;
    selectedOptionIndex = null;
    showScreen("start");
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
  showScreen("start");
})();
