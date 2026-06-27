const workouts = {
  1: {
    title: "Monday - Power Day",
    note: "Keep every jump explosive. Stop before your jumps get slow.",
    exercises: [
      "Warm-up: 1 minute jump rope or imaginary rope",
      "20 bodyweight squats",
      "Leg swings: 10 front/back and 10 side/side each leg",
      "Box jumps: 5 reps x 6 sets. Step down. Do not jump down.",
      "Reverse lunges: 10 each leg x 3 sets",
      "Slow calf raises: 15 reps x 3 sets",
      "Wall sit: 30 seconds x 3 sets",
      "Max vertical jumps: 5 jumps x 3 sets with full rest"
    ]
  },
  3: {
    title: "Wednesday - Strength Day",
    note: "Build the engine. Controlled reps. No rushing.",
    exercises: [
      "Bulgarian split squats: 10-15 each leg x 4 sets",
      "Glute bridges: 15 reps x 4 sets",
      "Single-leg calf raises: 15-20 each leg x 4 sets",
      "Side plank: 30 seconds each side x 3 sets",
      "Broad jumps: 5 jumps x 5 sets. Walk back and reset."
    ]
  },
  5: {
    title: "Friday - Quickness Day",
    note: "Short, sharp, athletic. This should feel like basketball movement.",
    exercises: [
      "Jump rope: 30 seconds x 5 rounds",
      "Lateral skater jumps: 10 each side x 4 sets",
      "Burpees: 8-10 reps x 3 sets",
      "Mountain climbers: 20 reps x 4 sets",
      "Defensive slides: 20 seconds hard / 40 seconds rest x 6"
    ]
  },
  6: {
    title: "Saturday - Basketball Day",
    note: "Warm up before you ask your body to be explosive.",
    exercises: [
      "Light jog or jump rope for 3 minutes",
      "10 bodyweight squats",
      "10 calf raises",
      "5 controlled jumps",
      "Play basketball. Focus on staying springy, not just grinding."
    ]
  }
};

const recoveryWorkout = {
  title: "Recovery / Desk Reset Day",
  note: "The goal today is to undo sitting and keep your legs awake.",
  exercises: [
    "10 bodyweight squats every hour while working",
    "10 calf raises every hour while working",
    "Walk for 1 minute every hour",
    "Stretch hips, calves, and ankles for 5-10 minutes"
  ]
};

let timerSeconds = 60;
let timerInterval = null;
let deferredPrompt = null;

const todayTitle = document.querySelector("#todayTitle");
const todayDescription = document.querySelector("#todayDescription");
const showWorkoutBtn = document.querySelector("#showWorkoutBtn");
const installBtn = document.querySelector("#installBtn");
const workoutSection = document.querySelector("#workoutSection");
const workoutTitle = document.querySelector("#workoutTitle");
const workoutNote = document.querySelector("#workoutNote");
const exerciseList = document.querySelector("#exerciseList");
const completeWorkoutBtn = document.querySelector("#completeWorkoutBtn");
const streakCount = document.querySelector("#streakCount");
const weekSelect = document.querySelector("#weekSelect");
const weightInput = document.querySelector("#weightInput");
const rimInput = document.querySelector("#rimInput");
const legsInput = document.querySelector("#legsInput");
const saveProgressBtn = document.querySelector("#saveProgressBtn");
const progressLog = document.querySelector("#progressLog");
const timerDisplay = document.querySelector("#timerDisplay");
const startTimerBtn = document.querySelector("#startTimerBtn");
const resetTimerBtn = document.querySelector("#resetTimerBtn");
const resetAllBtn = document.querySelector("#resetAllBtn");

function getTodayWorkout() {
  const day = new Date().getDay();
  return workouts[day] || recoveryWorkout;
}

function setupWeekSelect() {
  weekSelect.innerHTML = "";
  for (let i = 1; i <= 12; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = "Week " + i;
    weekSelect.appendChild(option);
  }
}

function showToday() {
  const workout = getTodayWorkout();
  todayTitle.textContent = workout.title;
  todayDescription.textContent = workout.note;
}

function showWorkout() {
  const workout = getTodayWorkout();
  workoutTitle.textContent = workout.title;
  workoutNote.textContent = workout.note;
  exerciseList.innerHTML = "";

  workout.exercises.forEach((exercise, index) => {
    const row = document.createElement("div");
    row.className = "exercise";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = "exercise-" + index;

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.textContent = exercise;

    checkbox.addEventListener("change", () => {
      row.classList.toggle("done", checkbox.checked);
    });

    row.appendChild(checkbox);
    row.appendChild(label);
    exerciseList.appendChild(row);
  });

  workoutSection.classList.remove("hidden");
  workoutSection.scrollIntoView({ behavior: "smooth" });
}

function getProgress() {
  return JSON.parse(localStorage.getItem("bl_progress")) || {};
}

function saveProgress() {
  const progress = getProgress();
  const week = weekSelect.value;

  progress[week] = {
    week,
    weight: weightInput.value,
    rim: rimInput.value,
    legs: legsInput.value,
    date: new Date().toLocaleDateString()
  };

  localStorage.setItem("bl_progress", JSON.stringify(progress));
  renderProgress();
}

function renderProgress() {
  const progress = getProgress();
  progressLog.innerHTML = "";

  const weeks = Object.keys(progress).sort((a, b) => Number(a) - Number(b));

  if (weeks.length === 0) {
    progressLog.innerHTML = "<p>No progress saved yet.</p>";
    return;
  }

  weeks.forEach(week => {
    const item = progress[week];
    const div = document.createElement("div");
    div.className = "progress-item";
    div.innerHTML = `
      <strong>Week ${item.week}</strong><br>
      Weight: ${item.weight || "-"}<br>
      Rim/Dunk: ${item.rim || "-"}<br>
      Legs felt: ${item.legs || "-"}<br>
      Saved: ${item.date}
    `;
    progressLog.appendChild(div);
  });
}

function completeWorkout() {
  const completions = JSON.parse(localStorage.getItem("bl_completions")) || [];
  completions.push({
    date: new Date().toLocaleDateString(),
    workout: getTodayWorkout().title
  });
  localStorage.setItem("bl_completions", JSON.stringify(completions));
  updateStreak();
  alert("Workout complete. Nice work.");
}

function updateStreak() {
  const completions = JSON.parse(localStorage.getItem("bl_completions")) || [];
  streakCount.textContent = completions.length;
}

function updateTimerDisplay() {
  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const seconds = String(timerSeconds % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timerSeconds--;

    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerSeconds = 0;
      if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
    }

    updateTimerDisplay();
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  timerSeconds = 60;
  updateTimerDisplay();
}

function resetAll() {
  if (confirm("Clear all saved progress and completions?")) {
    localStorage.removeItem("bl_progress");
    localStorage.removeItem("bl_completions");
    renderProgress();
    updateStreak();
  }
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredPrompt = event;
  installBtn.classList.remove("hidden");
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add("hidden");
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

showWorkoutBtn.addEventListener("click", showWorkout);
completeWorkoutBtn.addEventListener("click", completeWorkout);
saveProgressBtn.addEventListener("click", saveProgress);
startTimerBtn.addEventListener("click", startTimer);
resetTimerBtn.addEventListener("click", resetTimer);
resetAllBtn.addEventListener("click", resetAll);

setupWeekSelect();
showToday();
renderProgress();
updateStreak();
updateTimerDisplay();
