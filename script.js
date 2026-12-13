const DEFAULT_FOCUS_SECONDS = 25 * 60;
const DEFAULT_BREAK_SECONDS = 5 * 60;

const breakCard = document.querySelector(".break-container");
const sessionDisplay = document.querySelector(".focus-container .session");

let sessionCount = 1;

function formatUnit(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}

function preventWheelScroll(e) {
  e.preventDefault();
}

function updateSessionDisplay() {
  sessionDisplay.textContent = `#${sessionCount}`;
}

function createTimer({
  minutesInput,
  secondsInput,
  startBtn,
  pauseBtn,
  clearBtn,
  defaultSeconds,
  onComplete = null,
  onClear = null,
  syncTabTitle = false,
}) {
  let totalSeconds = defaultSeconds;
  let timerId = null;

  function updateInputsFromSeconds(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    minutesInput.value = formatUnit(mins);
    secondsInput.value = formatUnit(secs);

    if (syncTabTitle) {
      document.title = `${formatUnit(mins)}:${formatUnit(secs)} - Pomodoro Timer`;
    }
  }

  function getSecondsFromInputs() {
    const mins = Math.max(0, parseInt(minutesInput.value, 10) || 0);
    const secs = Math.min(59, Math.max(0, parseInt(secondsInput.value, 10) || 0));
    return mins * 60 + secs;
  }

  function setInputsDisabled(disabled) {
    minutesInput.disabled = disabled;
    secondsInput.disabled = disabled;
  }

  function resetToDefault() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    totalSeconds = defaultSeconds;
    setInputsDisabled(false);
    updateInputsFromSeconds(totalSeconds);
  }

  function startTimer() {
    if (timerId !== null) return;

    totalSeconds = getSecondsFromInputs();
    if (totalSeconds <= 0) return;

    updateInputsFromSeconds(totalSeconds);
    setInputsDisabled(true);

    timerId = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        updateInputsFromSeconds(totalSeconds);
      } else {
        clearInterval(timerId);
        timerId = null;
        setInputsDisabled(false);

        totalSeconds = defaultSeconds;
        updateInputsFromSeconds(totalSeconds);

        if (onComplete) onComplete();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (timerId === null) return;
    clearInterval(timerId);
    timerId = null;
    setInputsDisabled(false);
  }

  function clearTimer() {
    resetToDefault();
    if (onClear) onClear();
  }

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  clearBtn.addEventListener("click", clearTimer);

  minutesInput.addEventListener("wheel", preventWheelScroll, { passive: false });
  secondsInput.addEventListener("wheel", preventWheelScroll, { passive: false });

  updateInputsFromSeconds(totalSeconds);

  return { resetToDefault };
}

updateSessionDisplay();

const breakTimer = createTimer({
  minutesInput: document.getElementById("break-minutes-input"),
  secondsInput: document.getElementById("break-seconds-input"),
  startBtn: document.getElementById("break-start-btn"),
  pauseBtn: document.getElementById("break-pause-btn"),
  clearBtn: document.getElementById("break-clear-btn"),
  defaultSeconds: DEFAULT_BREAK_SECONDS,
  onComplete: () => {
    breakCard.classList.add("hidden");
  },
  onClear: () => {
    breakCard.classList.add("hidden");
  },
});

createTimer({
  minutesInput: document.getElementById("minutes-input"),
  secondsInput: document.getElementById("seconds-input"),
  startBtn: document.getElementById("start-btn"),
  pauseBtn: document.getElementById("pause-btn"),
  clearBtn: document.getElementById("clear-btn"),
  defaultSeconds: DEFAULT_FOCUS_SECONDS,
  syncTabTitle: true,
  onComplete: () => {
    sessionCount++;
    updateSessionDisplay();
    breakTimer.resetToDefault();
    breakCard.classList.remove("hidden");
  },
});