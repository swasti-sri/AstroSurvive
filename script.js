let day = 1;
    const maxDays = 5;
    let oxygen = 60;
    let battery = 60;
    const maxTime = 40;
    let timeLeft = maxTime;
    let timerId = null;
    let currentPuzzle = null;
    let usedIndexes = [];
    let nextResource = "oxygen";
    const puzzles = [
      {
        resource: "oxygen",
        question: "What comes next in the air-vent sequence: 3, 6, 12, 24, ?",
        answer: "48"
      },
      {
        resource: "battery",
        question: "You have 25 solar cells and pack them in boxes of 4. How many cells are left over?",
        answer: "1"
      },
      {
        resource: "oxygen",
        question: "2 tanks give 18 units of oxygen each. You use 11 units. How many units remain?",
        answer: "25"
      },
      {
        resource: "battery",
        question: "If x + 7 = 19, what is 2x?",
        answer: "24"
      },
      {
        resource: "oxygen",
        question: "Binary 1010 represents what decimal number?",
        answer: "10"
      },
      {
        resource: "battery",
        question: "A battery charges 6% per minute for 5 minutes, then drains 8%. Final charge %?",
        answer: "22"
      },
      {
        resource: "oxygen",
        question: "Next number in pattern: 2, 5, 10, 17, ?",
        answer: "26"
      },
      {
        resource: "battery",
        question: "Airlock opens if Battery > 30 AND Day >= 2. Today is Day 3 and Battery is 45. Type YES or NO.",
        answer: "YES"
      }
    ];
    const introScreen = document.getElementById("intro-screen");
    const gameScreen = document.getElementById("game-screen");
    const startBtn = document.getElementById("start-btn");
    const dayText = document.getElementById("day-text");
    const rescueEtaText = document.getElementById("rescue-eta-text");
    const timerText = document.getElementById("timer-text");
    const timerCard = document.getElementById("timer-card");
    const timerBar = document.getElementById("timer-bar");
    const oxygenCard = document.getElementById("oxygen-card");
    const oxygenText = document.getElementById("oxygen-text");
    const oxygenBar = document.getElementById("oxygen-bar");
    const batteryCard = document.getElementById("battery-card");
    const batteryText = document.getElementById("battery-text");
    const batteryBar = document.getElementById("battery-bar");
    const alertLabel = document.getElementById("alert-label");
    const questionText = document.getElementById("question-text");
    const answerInput = document.getElementById("answer-input");
    const submitBtn = document.getElementById("submit-btn");
    const statusMsg = document.getElementById("status-msg");
    const puzzleArea = document.getElementById("puzzle-area");
    const restartBtn = document.getElementById("restart-btn");
    function updateStatsUI() {
      if (oxygen > 100) oxygen = 100;
      if (battery > 100) battery = 100;
      if (oxygen < 0) oxygen = 0;
      if (battery < 0) battery = 0;
      dayText.textContent = day;
      const daysRemaining = maxDays - day + 1;
      if(rescueEtaText){
      rescueEtaText.textContent =
        daysRemaining === 1
          ? "Rescue Shuttle ETA: Final Day"
          : `Rescue Shuttle ETA: ${daysRemaining} Days`;
      }
      oxygenText.textContent = oxygen + "%";
      oxygenBar.style.width = oxygen + "%";
      oxygenCard.classList.toggle("low-resource", oxygen <= 25);
      batteryText.textContent = battery + "%";
      batteryBar.style.width = battery + "%";
      batteryCard.classList.toggle("low-resource", battery <= 25);
    }
    function pickBalancedPuzzle() {
      let available = puzzles
        .map((p, index) => ({ ...p, index }))
        .filter((p) => p.resource === nextResource && !usedIndexes.includes(p.index));
      if (available.length === 0) {
        available = puzzles
          .map((p, index) => ({ ...p, index }))
          .filter((p) => !usedIndexes.includes(p.index));
      }
      const chosen = available[Math.floor(Math.random() * available.length)];
      usedIndexes.push(chosen.index);
      nextResource = nextResource === "oxygen" ? "battery" : "oxygen";
      return chosen;
    }
    function startTimer() {
      clearInterval(timerId);
      timeLeft = maxTime;
      timerText.textContent = timeLeft;
      timerBar.style.width = "100%";
      timerCard.classList.remove("urgent");
      timerId = setInterval(function () {
        timeLeft--;
        timerText.textContent = Math.max(0, timeLeft);
        timerBar.style.width = Math.max(0, (timeLeft / maxTime) * 100) + "%";
        if (timeLeft <= 10) {
          timerCard.classList.add("urgent");
        }
        if (timeLeft <= 0) {
          clearInterval(timerId);
          handleOutcome(false, "Time expired! System glitch caused -10% damage.");
        }
      }, 1000);
    }
    function startDay() {
      if (day > 1) {
      oxygen -= 15;
      battery -= 15;
      }
      updateStatsUI();
      if (checkGameOver()) {
        return;
      }
      currentPuzzle = pickBalancedPuzzle();
      if (currentPuzzle.resource === "oxygen") {
        alertLabel.textContent = "OXYGEN ALERT (+20% Oxygen if solved)";
        alertLabel.className = "alert-pill oxygen-alert";
      } else {
        alertLabel.textContent = "BATTERY ALERT (+20% Battery if solved)";
        alertLabel.className = "alert-pill battery-alert";
      }
      questionText.textContent = currentPuzzle.question;
      answerInput.value = "";
      answerInput.focus();
      startTimer();
    }
    function checkGameOver() {
      if (oxygen <= 0 || battery <= 0) {
        clearInterval(timerId);
        const failedSystem = oxygen <= 0 ? "Oxygen" : "Battery";
        finishGame(false, `${failedSystem} depleted to 0%! Life support failed before rescue.`);
        return true;
      }
      return false;
    }
    function finishGame(won, message) {
      puzzleArea.classList.add("hidden");
      restartBtn.classList.remove("hidden");
      timerCard.classList.remove("urgent");
      statusMsg.textContent = message;
      statusMsg.className = won ? "status-msg good" : "status-msg bad";
    }
    function handleOutcome(isCorrect, reasonText) {
      const target = currentPuzzle.resource;
      if (isCorrect) {
        if (target === "oxygen") {
          oxygen += 20;
        } else {
          battery += 20;
        }
        statusMsg.textContent = "Reboot accepted! " + reasonText;
        statusMsg.className = "status-msg good";
      } else {
        if (target === "oxygen") {
          oxygen -= 10;
        } else {
          battery -= 10;
        }
        statusMsg.textContent = reasonText;
        statusMsg.className = "status-msg bad";
      }
      updateStatsUI();
      if (checkGameOver()) {
        return;
      }
      if (day >= maxDays) {
        clearInterval(timerId);
        finishGame(true, "Day 5 complete! The rescue shuttle docked safely at your spaceship.");
      } else {
        day++;
        startDay();
      }
    }
    function submitAnswer() {
      const userAns = answerInput.value.trim().toUpperCase();
      if (userAns === "") {
        statusMsg.textContent = "Please enter a value before transmitting.";
        statusMsg.className = "status-msg bad";
        return;
      }
      clearInterval(timerId);
      const correctAns = currentPuzzle.answer.trim().toUpperCase();
      const isRight = userAns === correctAns;
      const resourceName = currentPuzzle.resource === "oxygen" ? "Oxygen" : "Battery";

      if (isRight) {
        handleOutcome(true, `System restored (+20% ${resourceName}).`);
      } else {
        handleOutcome(
          false,
          `Incorrect reboot (expected ${currentPuzzle.answer}). Lost 10% ${resourceName}.`
        );
      }
    }
    function resetGame() {
      day = 1;
      oxygen = 60;
      battery = 60;
      usedIndexes = [];
      nextResource = "oxygen";
      statusMsg.textContent = "";
      statusMsg.className = "status-msg";
      puzzleArea.classList.remove("hidden");
      restartBtn.classList.add("hidden");
      updateStatsUI();
      startDay();
    }
    startBtn.addEventListener("click", function () {
      introScreen.classList.add("hidden");
      gameScreen.classList.remove("hidden");
      resetGame();
    });
    submitBtn.addEventListener("click", submitAnswer);
    answerInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        submitAnswer();
      }
    });
    restartBtn.addEventListener("click", resetGame);
