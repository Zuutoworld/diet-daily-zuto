// ZutoFit - Application State and Interactive Logic
// Created by Maul for King Zuto 👑

// Initial/Default State
const DEFAULT_STATE = {
  user: "King Zuto",
  targets: {
    run: 30, // minutes
    pushup: 50, // reps
    situp: 50, // reps
    caloriesIn: 2000, // kcal limit
    caloriesBurn: 500, // kcal active burn target
    water: 3000, // ml target
  },
  progress: {
    run: 0,
    pushup: 0,
    situp: 0,
    water: 0,
    meals: [], // array of { id, name, calories, category, time }
    workouts: [], // array of { id, name, value, duration, calories, time, type }
  },
  streak: 0,
  lastActiveDate: "",
};

let appState = {};

// Quotes list for motivation
const MOTIVATIONAL_QUOTES = [
  "Kesehatan adalah investasi terbaik untuk masa depan kekuasaanmu, King!",
  "Satu langkah lari hari ini adalah fondasi stamina tak terkalahkan, King Zuto!",
  "Push-up hari ini membuat dada semakin bidang dan gagah, King!",
  "Bakar kalori, bangun disiplin raja. Mulai latihan sekarang!",
  "Air mineral adalah cairan kekuasaan, jangan lupa hidrasi hari ini King!",
  "Kunci diet sukses bukan kelaparan, tapi memilih makanan berkualitas!",
  "Disiplin hari ini adalah kenyamanan hari esok. Lakukan push-up Anda, King!",
  "Maul selalu mendukung setiap tetes keringat perjuangan King Zuto!",
];

// Database Kalori Makanan Khas Indonesia untuk Estimasi Otomatis
const FOOD_CALORIE_DATABASE = {
  "nasi putih": 200,
  "nasi goreng": 500,
  "nasi padang": 700,
  "nasi uduk": 400,
  "nasi kuning": 350,
  "ayam goreng": 260,
  "ayam bakar": 200,
  "sate ayam": 400, // per porsi isi 10
  bakso: 400, // per mangkok
  "mie ayam": 450,
  indomie: 350,
  "mie goreng": 400,
  "telur dadar": 120,
  "telur ceplok": 90,
  "tahu goreng": 75,
  "tempe goreng": 85,
  "gading sapi": 250,
  rendang: 300,
  "soto ayam": 300,
  "gado-gado": 350,
  "bubur ayam": 250,
  "pisang goreng": 150,
  "martabak manis": 350, // per potong
  "martabak telur": 200, // per potong
  kerupuk: 100,
};

// Fungsi untuk mendeteksi nama makanan secara real-time dan mengisi estimasi kalori
function autoEstimateCalorie(foodName) {
  const calorieInput = document.getElementById("meal-calories");
  if (!calorieInput) return;

  const nameLower = foodName.toLowerCase().trim();

  // Cari kecocokan kata kunci di database
  let foundCalorie = "";

  for (const [key, val] of Object.entries(FOOD_CALORIE_DATABASE)) {
    if (nameLower.includes(key)) {
      foundCalorie = val;
      break;
    }
  }

  // Jika ditemukan, isi otomatis kolom kalori
  if (foundCalorie !== "") {
    calorieInput.value = foundCalorie;
    // Opsional: Berikan tanda visual atau teks kecil bahwa ini estimasi
    calorieInput.classList.add("border-amber-500/50", "bg-amber-500/5");
    setTimeout(() => {
      calorieInput.classList.remove("border-amber-500/50", "bg-amber-500/5");
    }, 1000);
  }
}

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  checkDailyRollover();
  setupDateDisplay();
  displayRandomQuote();
  updateUI();

  // Auto initialize navigation states
  switchTab("dashboard");
});

// Load State from LocalStorage
function loadState() {
  const saved = localStorage.getItem("zutofit_state");
  if (saved) {
    try {
      appState = JSON.parse(saved);
      // Ensure schema safety if user had old data
      if (!appState.targets || !appState.progress) {
        appState = { ...DEFAULT_STATE };
      }
    } catch (e) {
      console.error("Error parsing state, resetting to default.", e);
      appState = { ...DEFAULT_STATE };
    }
  } else {
    appState = { ...DEFAULT_STATE };
  }
}

// Save State to LocalStorage and refresh UI
function saveState() {
  localStorage.setItem("zutofit_state", JSON.stringify(appState));
  updateUI();
}

// Check if a day has passed since last active to rollover progress
function checkDailyRollover() {
  const todayStr = getTodayDateString();

  if (!appState.lastActiveDate) {
    // First run
    appState.lastActiveDate = todayStr;
    appState.streak = 1;
    saveState();
    return;
  }

  if (appState.lastActiveDate !== todayStr) {
    // A new day has started!
    const yesterdayStr = getYesterdayDateString();

    // Check if yesterday they completed at least one workout activity to keep streak alive
    const completedSomethingYesterday =
      appState.progress.run > 0 ||
      appState.progress.pushup > 0 ||
      appState.progress.situp > 0 ||
      appState.progress.workouts.length > 0;

    if (
      appState.lastActiveDate === yesterdayStr &&
      completedSomethingYesterday
    ) {
      appState.streak += 1;
    } else if (appState.lastActiveDate !== yesterdayStr) {
      // Missed more than a day, streak resets to 1 (or 0 if they don't work out today)
      appState.streak = 1;
    }

    // Reset progress for the new day
    appState.progress.run = 0;
    appState.progress.pushup = 0;
    appState.progress.situp = 0;
    appState.progress.water = 0;
    appState.progress.meals = [];
    appState.progress.workouts = [];

    appState.lastActiveDate = todayStr;
    saveState();
    showToast(
      "Hari Baru, King!",
      "Semangat baru untuk meraih goals diet dan fitness Anda hari ini!",
    );
  }
}

// Get standard date strings
function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getYesterdayDateString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Set up UI Date Displays
function setupDateDisplay() {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const dateStr = new Date().toLocaleDateString("id-ID", options);

  const desktopDate = document.getElementById("current-date-string");
  const mobileDate = document.getElementById("current-date-string-mobile");

  if (desktopDate) desktopDate.innerText = dateStr;
  if (mobileDate) mobileDate.innerText = dateStr;
}

// Display Random Quote
function displayRandomQuote() {
  const quoteEl = document.getElementById("daily-quote");
  if (quoteEl) {
    const index = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    quoteEl.innerText = `"${MOTIVATIONAL_QUOTES[index]}"`;
  }
}

// Switch Tabs Smoothly
function switchTab(tabName) {
  // Hide all tab contents
  const contents = document.querySelectorAll(".tab-content");
  contents.forEach((el) => el.classList.remove("active"));

  // Show active tab
  const activeContent = document.getElementById(`tab-${tabName}`);
  if (activeContent) activeContent.classList.add("active");

  // Update navigation states (Desktop)
  const navButtons = document.querySelectorAll("aside nav button");
  navButtons.forEach((btn) => {
    if (btn.id === `nav-${tabName}`) {
      btn.className =
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 bg-brand-500 text-zinc-950 font-bold shadow-lg shadow-brand-500/10";
    } else {
      btn.className =
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50";
    }
  });

  // Update bottom navigation states (Mobile)
  const mobileButtons = document.querySelectorAll(
    "nav[class*='md:hidden'] button",
  );
  mobileButtons.forEach((btn) => {
    if (btn.id === `mobile-nav-${tabName}`) {
      btn.classList.remove("text-zinc-500");
      btn.classList.add("text-brand-400");
    } else {
      btn.classList.remove("text-brand-400");
      btn.classList.add("text-zinc-500");
    }
  });

  // Scroll to top of container
  document.querySelector("main div.overflow-y-auto").scrollTop = 0;
}

// Calculate Active Calories Burned Based on logged activities
function calculateActiveCaloriesBurned() {
  let burned = 0;

  // Direct exercise estimates
  burned += appState.progress.run * 8; // 8 kcal per min running
  burned += appState.progress.pushup * 0.5; // 0.5 kcal per pushup
  burned += appState.progress.situp * 0.5; // 0.5 kcal per situp

  // Custom workouts logged
  appState.progress.workouts.forEach((w) => {
    if (w.type === "custom") {
      burned += Number(w.calories);
    }
  });

  return Math.round(burned);
}

// Calculate Total Intake Calories
function calculateTotalIntake() {
  let intake = 0;
  appState.progress.meals.forEach((m) => {
    intake += Number(m.calories);
  });
  return Math.round(intake);
}

// Update UI Elements based on appState
function updateUI() {
  // Calculations
  const activeBurn = calculateActiveCaloriesBurned();
  const totalIntake = calculateTotalIntake();
  const netCalories = totalIntake - activeBurn;

  // Percentages
  const burnPercent =
    Math.min(
      100,
      Math.round((activeBurn / appState.targets.caloriesBurn) * 100),
    ) || 0;
  const waterPercent =
    Math.min(
      100,
      Math.round((appState.progress.water / appState.targets.water) * 100),
    ) || 0;
  const intakePercent =
    Math.min(
      100,
      Math.round((totalIntake / appState.targets.caloriesIn) * 100),
    ) || 0;

  const runPercent =
    Math.min(
      100,
      Math.round((appState.progress.run / appState.targets.run) * 100),
    ) || 0;
  const pushupPercent =
    Math.min(
      100,
      Math.round((appState.progress.pushup / appState.targets.pushup) * 100),
    ) || 0;
  const situpPercent =
    Math.min(
      100,
      Math.round((appState.progress.situp / appState.targets.situp) * 100),
    ) || 0;

  // --- DASHBOARD UPDATES ---
  setText(
    "dash-calories-burned",
    `${activeBurn} / ${appState.targets.caloriesBurn}`,
  );
  setStyleWidth("dash-calories-burned-progress", `${burnPercent}%`);
  setText("dash-calories-burned-percent", `${burnPercent}%`);

  setText(
    "dash-water",
    `${appState.progress.water} / ${appState.targets.water}`,
  );
  setStyleWidth("dash-water-progress", `${waterPercent}%`);
  setText("dash-water-percent", `${waterPercent}%`);

  setText(
    "dash-calories-intake",
    `${totalIntake} / ${appState.targets.caloriesIn}`,
  );
  setStyleWidth("dash-calories-intake-progress", `${intakePercent}%`);
  setText("dash-calories-intake-percent", `${intakePercent}%`);

  setText("dash-streak", appState.streak);

  // Dashboard Exercises Rows
  setText("dash-run-target", appState.targets.run);
  setText(
    "dash-run-progress-text",
    `${appState.progress.run} / ${appState.targets.run} m`,
  );
  setExerciseStatusBadge("dash-run-status", runPercent);

  setText("dash-pushup-target", appState.targets.pushup);
  setText(
    "dash-pushup-progress-text",
    `${appState.progress.pushup} / ${appState.targets.pushup} x`,
  );
  setExerciseStatusBadge("dash-pushup-status", pushupPercent);

  setText("dash-situp-target", appState.targets.situp);
  setText(
    "dash-situp-progress-text",
    `${appState.progress.situp} / ${appState.targets.situp} x`,
  );
  setExerciseStatusBadge("dash-situp-status", situpPercent);

  // --- FITNESS TAB UPDATES ---
  setText("fit-active-burn-target", `${appState.targets.caloriesBurn} kcal`);

  setText("fit-run-badge", `${runPercent}% Terpenuhi`);
  setText("fit-run-progress-val", `${appState.progress.run} `);
  const runTargetLabel = document.querySelector("#fit-run-progress-val span");
  if (runTargetLabel) runTargetLabel.innerHTML = `/ ${appState.targets.run} m`;

  setText("fit-pushup-badge", `${pushupPercent}% Terpenuhi`);
  setText("fit-pushup-progress-val", `${appState.progress.pushup} `);
  const pushupTargetLabel = document.querySelector(
    "#fit-pushup-progress-val span",
  );
  if (pushupTargetLabel)
    pushupTargetLabel.innerHTML = `/ ${appState.targets.pushup} x`;

  setText("fit-situp-badge", `${situpPercent}% Terpenuhi`);
  setText("fit-situp-progress-val", `${appState.progress.situp} `);
  const situpTargetLabel = document.querySelector(
    "#fit-situp-progress-val span",
  );
  if (situpTargetLabel)
    situpTargetLabel.innerHTML = `/ ${appState.targets.situp} x`;

  // --- DIET TAB UPDATES ---
  setText("diet-water-percent-badge", `${waterPercent}% Terpenuhi`);
  setText("diet-water-progress-val", `${appState.progress.water} `);
  const waterTargetLabel = document.querySelector(
    "#diet-water-progress-val span",
  );
  if (waterTargetLabel)
    waterTargetLabel.innerHTML = `/ ${appState.targets.water} ml`;

  // Water glass virtual filling representation
  setStyleHeight("water-fill-animation", `${waterPercent}%`);
  setText("water-fill-percent", `${waterPercent}%`);

  setText("diet-cal-target-in", `${appState.targets.caloriesIn} kcal`);
  setText("diet-cal-current-in", `${totalIntake} kcal`);
  setText("diet-cal-burned", `${activeBurn} kcal`);

  const netCaloriesEl = document.getElementById("diet-cal-net");
  if (netCaloriesEl) {
    netCaloriesEl.innerText = `${netCalories} kcal`;
    if (netCalories <= appState.targets.caloriesIn - 200) {
      netCaloriesEl.className = "font-black text-lg text-emerald-400";
      setText("diet-calorie-status", "Defisit OK ✅");
    } else if (netCalories > appState.targets.caloriesIn) {
      netCaloriesEl.className = "font-black text-lg text-red-500";
      setText("diet-calorie-status", "Melebihi Target ⚠️");
    } else {
      netCaloriesEl.className = "font-black text-lg text-amber-500";
      setText("diet-calorie-status", "Mendekati Batas 💡");
    }
  }

  // --- SETTINGS TAB PREPOPULATION ---
  setInputValue("settings-target-run", appState.targets.run);
  setInputValue("settings-target-pushup", appState.targets.pushup);
  setInputValue("settings-target-situp", appState.targets.situp);
  setInputValue("settings-target-calories-in", appState.targets.caloriesIn);
  setInputValue("settings-target-water", appState.targets.water);
  setInputValue("settings-target-calories-burn", appState.targets.caloriesBurn);

  // --- RENDER DYNAMIC LISTS ---
  renderActivityHistory();
  renderMealList();
  renderWorkoutList();
}

// Helpers for updating DOM elements safely
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}

function setInputValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function setStyleWidth(id, widthStr) {
  const el = document.getElementById(id);
  if (el) el.style.width = widthStr;
}

function setStyleHeight(id, heightStr) {
  const el = document.getElementById(id);
  if (el) el.style.height = heightStr;
}

function setExerciseStatusBadge(id, percent) {
  const el = document.getElementById(id);
  if (!el) return;

  if (percent === 0) {
    el.innerText = "Belum Mulai";
    el.className =
      "text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-bold";
  } else if (percent < 100) {
    el.innerText = "Berjalan";
    el.className =
      "text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-bold";
  } else {
    el.innerText = "Selesai! 🎉";
    el.className =
      "text-[10px] px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 font-bold";
  }
}

// Format Date / Hours helper
function getFormattedTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// LOGGING WORKOUT FUNCTIONS
function logRunning() {
  const input = document.getElementById("input-run-val");
  if (!input || !input.value || input.value <= 0) return;

  const minutes = Number(input.value);
  const calories = minutes * 8;
  const time = getFormattedTime();

  // Check if goal is being completed for the first time
  const completedBefore = appState.progress.run >= appState.targets.run;

  appState.progress.run += minutes;

  // Log as workout
  appState.progress.workouts.unshift({
    id: "run-" + Date.now(),
    name: "Lari Pagi/Sore",
    value: `${minutes} Menit`,
    calories: calories,
    time: time,
    type: "run",
  });

  const completedAfter = appState.progress.run >= appState.targets.run;

  input.value = "";
  saveState();

  if (!completedBefore && completedAfter) {
    showToast(
      "Hebat, King Zuto! 🎉",
      "Target lari harian Anda telah terpenuhi sempurna!",
    );
  } else {
    showToast(
      "Berhasil Dicatat!",
      `Latihan lari selama ${minutes} menit berhasil dicatat.`,
    );
  }
}

function logPushup() {
  const input = document.getElementById("input-pushup-val");
  if (!input || !input.value || input.value <= 0) return;

  const reps = Number(input.value);
  const calories = reps * 0.5;
  const time = getFormattedTime();

  const completedBefore = appState.progress.pushup >= appState.targets.pushup;

  appState.progress.pushup += reps;

  appState.progress.workouts.unshift({
    id: "pushup-" + Date.now(),
    name: "Latihan Push-Up",
    value: `${reps} Kali`,
    calories: calories,
    time: time,
    type: "pushup",
  });

  const completedAfter = appState.progress.pushup >= appState.targets.pushup;

  input.value = "";
  saveState();

  if (!completedBefore && completedAfter) {
    showToast(
      "Luar Biasa, King! 💪",
      "Target push-up hari ini selesai dilakukan!",
    );
  } else {
    showToast(
      "Berhasil Dicatat!",
      `Latihan push-up sebanyak ${reps} reps berhasil dicatat.`,
    );
  }
}

function logSitup() {
  const input = document.getElementById("input-situp-val");
  if (!input || !input.value || input.value <= 0) return;

  const reps = Number(input.value);
  const calories = reps * 0.5;
  const time = getFormattedTime();

  const completedBefore = appState.progress.situp >= appState.targets.situp;

  appState.progress.situp += reps;

  appState.progress.workouts.unshift({
    id: "situp-" + Date.now(),
    name: "Latihan Sit-Up",
    value: `${reps} Kali`,
    calories: calories,
    time: time,
    type: "situp",
  });

  const completedAfter = appState.progress.situp >= appState.targets.situp;

  input.value = "";
  saveState();

  if (!completedBefore && completedAfter) {
    showToast(
      "Kerja Bagus, King! 🔥",
      "Target sit-up Anda berhasil ditaklukkan!",
    );
  } else {
    showToast(
      "Berhasil Dicatat!",
      `Latihan sit-up sebanyak ${reps} reps berhasil dicatat.`,
    );
  }
}

// Quick Log Buttons (+5, +10, etc.)
function quickLogExercise(type, amount) {
  const time = getFormattedTime();
  if (type === "run") {
    const calories = amount * 8;
    const completedBefore = appState.progress.run >= appState.targets.run;

    appState.progress.run += amount;
    appState.progress.workouts.unshift({
      id: "run-" + Date.now(),
      name: "Lari Terjadwal",
      value: `${amount} Menit`,
      calories: calories,
      time: time,
      type: "run",
    });

    saveState();
    if (!completedBefore && appState.progress.run >= appState.targets.run) {
      showToast(
        "Hebat, King Zuto! 🎉",
        "Target lari harian Anda telah terpenuhi sempurna!",
      );
    } else {
      showToast(
        "Progres Lari Ditambahkan!",
        `Latihan lari +${amount} menit berhasil dicatat.`,
      );
    }
  } else if (type === "pushup") {
    const calories = amount * 0.5;
    const completedBefore = appState.progress.pushup >= appState.targets.pushup;

    appState.progress.pushup += amount;
    appState.progress.workouts.unshift({
      id: "pushup-" + Date.now(),
      name: "Latihan Push-Up",
      value: `${amount} Kali`,
      calories: calories,
      time: time,
      type: "pushup",
    });

    saveState();
    if (
      !completedBefore &&
      appState.progress.pushup >= appState.targets.pushup
    ) {
      showToast(
        "Luar Biasa, King! 💪",
        "Target push-up hari ini selesai dilakukan!",
      );
    } else {
      showToast(
        "Push-Up Ditambahkan!",
        `+${amount} repetisi push-up berhasil dicatat.`,
      );
    }
  } else if (type === "situp") {
    const calories = amount * 0.5;
    const completedBefore = appState.progress.situp >= appState.targets.situp;

    appState.progress.situp += amount;
    appState.progress.workouts.unshift({
      id: "situp-" + Date.now(),
      name: "Latihan Sit-Up",
      value: `${amount} Kali`,
      calories: calories,
      time: time,
      type: "situp",
    });

    saveState();
    if (!completedBefore && appState.progress.situp >= appState.targets.situp) {
      showToast(
        "Kerja Bagus, King! 🔥",
        "Target sit-up Anda berhasil ditaklukkan!",
      );
    } else {
      showToast(
        "Sit-Up Ditambahkan!",
        `+${amount} repetisi sit-up berhasil dicatat.`,
      );
    }
  }
}

// Custom Workout Submission
function logCustomWorkout(event) {
  event.preventDefault();

  const nameInput = document.getElementById("custom-workout-name");
  const durationInput = document.getElementById("custom-workout-duration");
  const caloriesInput = document.getElementById("custom-workout-calories");

  if (!nameInput || !durationInput || !caloriesInput) return;

  const name = nameInput.value;
  const duration = Number(durationInput.value);
  const calories = Number(caloriesInput.value);
  const time = getFormattedTime();

  appState.progress.workouts.unshift({
    id: "custom-" + Date.now(),
    name: name,
    value: `${duration} m`,
    calories: calories,
    time: time,
    type: "custom",
  });

  // Clear fields
  nameInput.value = "";
  durationInput.value = "";
  caloriesInput.value = "";

  saveState();
  showToast(
    "Olahraga Dicatat! 🏋️‍♂️",
    `${name} selama ${duration} menit berhasil ditambahkan.`,
  );
}

// LOGGING WATER FUNCTIONS
function quickAddWater(amount) {
  const completedBefore = appState.progress.water >= appState.targets.water;

  appState.progress.water += amount;

  // Also save in activity history for logging details
  appState.progress.workouts.unshift({
    id: "water-" + Date.now(),
    name: "Minum Air Mineral",
    value: `${amount} ml`,
    calories: 0,
    time: getFormattedTime(),
    type: "water",
  });

  const completedAfter = appState.progress.water >= appState.targets.water;

  saveState();

  if (!completedBefore && completedAfter) {
    showToast(
      "Asupan Air Sempurna! 💧",
      "Hebat! Target hidrasi harian King Zuto telah tercapai!",
    );
  } else {
    showToast(
      "Minum Air Berhasil!",
      `Ditambahkan ${amount}ml air mineral segar.`,
    );
  }
}

function logCustomWater() {
  const input = document.getElementById("input-custom-water");
  if (!input || !input.value || input.value <= 0) return;

  const amount = Number(input.value);
  quickAddWater(amount);
  input.value = "";
}

// LOGGING MEAL DIET FUNCTIONS
// LOGGING MEAL DIET FUNCTIONS
function logMeal(event) {
  event.preventDefault();

  const nameInput = document.getElementById("meal-name");
  const caloriesInput = document.getElementById("meal-calories");
  const categoryInput = document.getElementById("meal-category");

  if (!nameInput || !caloriesInput || !categoryInput) return;

  const name = nameInput.value;
  const calories = Number(caloriesInput.value);
  const category = categoryInput.value;
  const time = getFormattedTime();

  appState.progress.meals.unshift({
    id: "meal-" + Date.now(),
    name: name,
    calories: calories,
    category: category,
    time: time,
  });

  // Clear inputs
  nameInput.value = "";
  caloriesInput.value = "";

  saveState();
  showToast(
    "Makanan Dicatat! 🥗",
    `${name} (${calories} kcal) berhasil ditambahkan.`,
  );
}
// DELETE ITEM FUNCTIONS
function deleteMeal(id) {
  const itemIndex = appState.progress.meals.findIndex((m) => m.id === id);
  if (itemIndex > -1) {
    const deletedMeal = appState.progress.meals[itemIndex];
    appState.progress.meals.splice(itemIndex, 1);
    saveState();
    showToast(
      "Makanan Dihapus",
      `Menu ${deletedMeal.name} berhasil dihapus dari catatan.`,
    );
  }
}

function deleteWorkout(id) {
  const itemIndex = appState.progress.workouts.findIndex((w) => w.id === id);
  if (itemIndex > -1) {
    const deleted = appState.progress.workouts[itemIndex];

    // If it was standard exercise, adjust core progress counters
    if (deleted.type === "run") {
      const val = parseInt(deleted.value);
      appState.progress.run = Math.max(0, appState.progress.run - val);
    } else if (deleted.type === "pushup") {
      const val = parseInt(deleted.value);
      appState.progress.pushup = Math.max(0, appState.progress.pushup - val);
    } else if (deleted.type === "situp") {
      const val = parseInt(deleted.value);
      appState.progress.situp = Math.max(0, appState.progress.situp - val);
    } else if (deleted.type === "water") {
      const val = parseInt(deleted.value);
      appState.progress.water = Math.max(0, appState.progress.water - val);
    }

    appState.progress.workouts.splice(itemIndex, 1);
    saveState();
    showToast("Latihan Dihapus", `${deleted.name} berhasil dihapus.`);
  }
}

// SAVE TARGET CONFIGURATION
function saveTargetSettings(event) {
  event.preventDefault();

  const runIn = document.getElementById("settings-target-run");
  const pushupIn = document.getElementById("settings-target-pushup");
  const situpIn = document.getElementById("settings-target-situp");
  const calInIn = document.getElementById("settings-target-calories-in");
  const waterIn = document.getElementById("settings-target-water");
  const burnIn = document.getElementById("settings-target-calories-burn");

  if (!runIn || !pushupIn || !situpIn || !calInIn || !waterIn || !burnIn)
    return;

  appState.targets.run = Number(runIn.value);
  appState.targets.pushup = Number(pushupIn.value);
  appState.targets.situp = Number(situpIn.value);
  appState.targets.caloriesIn = Number(calInIn.value);
  appState.targets.water = Number(waterIn.value);
  appState.targets.caloriesBurn = Number(burnIn.value);

  saveState();
  showToast(
    "Target Diperbarui! ⚙️",
    "Rencana diet harian baru King Zuto telah disimpan.",
  );

  // Switch to Dashboard to view updated goals
  setTimeout(() => {
    switchTab("dashboard");
  }, 400);
}

// DANGER ZONE RESET ACTIONS
function resetDayProgress() {
  if (
    confirm(
      "Apakah Anda yakin ingin menghapus seluruh aktivitas dan log progres King hari ini?",
    )
  ) {
    appState.progress.run = 0;
    appState.progress.pushup = 0;
    appState.progress.situp = 0;
    appState.progress.water = 0;
    appState.progress.meals = [];
    appState.progress.workouts = [];

    saveState();
    showToast("Progres Direset", "Semua progres hari ini kembali menjadi nol.");
    switchTab("dashboard");
  }
}

function fullResetApp() {
  if (
    confirm(
      "PERINGATAN! Ini akan menghapus seluruh data Anda secara permanen termasuk target kustom dan rekor hari beruntun (streak). Lanjutkan reset total?",
    )
  ) {
    localStorage.removeItem("zutofit_state");
    appState = { ...DEFAULT_STATE };
    saveState();
    showToast(
      "Sistem Direset",
      "Aplikasi berhasil dikembalikan ke pengaturan default.",
    );
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
}

// TOAST SYSTEM NOTIFICATION
function showToast(title, message) {
  const toast = document.getElementById("toast");
  const tTitle = document.getElementById("toast-title");
  const tMessage = document.getElementById("toast-message");

  if (!toast || !tTitle || !tMessage) return;

  tTitle.innerText = title;
  tMessage.innerText = message;

  // Slide Down
  toast.className = toast.className.replace(
    "translate-y-[-150%]",
    "translate-y-0",
  );

  // Slide Up after 4 seconds
  setTimeout(() => {
    toast.className = toast.className.replace(
      "translate-y-0",
      "translate-y-[-150%]",
    );
  }, 4000);
}

// RENDER HELPER FUNCTIONS
function renderActivityHistory() {
  const tbody = document.getElementById("dash-activity-tbody");
  if (!tbody) return;

  // Combine meals and workouts for history timeline
  const activities = [];

  appState.progress.meals.forEach((m) => {
    activities.push({
      time: m.time,
      category: m.category,
      name: m.name,
      value: `+${m.calories} kcal`,
      isDiet: true,
    });
  });

  appState.progress.workouts.forEach((w) => {
    let cat = "Latihan";
    let color = "text-orange-400";
    if (w.type === "water") {
      cat = "Hidrasi";
      color = "text-blue-400";
    }

    activities.push({
      time: w.time,
      category: cat,
      name: w.name,
      value: w.calories > 0 ? `-${w.calories} kcal (${w.value})` : w.value,
      isDiet: false,
      colorClass: color,
    });
  });

  // Sort chronological (newest first, based on time string)
  activities.sort((a, b) => b.time.localeCompare(a.time));

  if (activities.length === 0) {
    tbody.innerHTML = `
            <tr>
                <td colspan="4" class="py-6 text-center text-zinc-500">
                    <i class="fa-solid fa-clipboard-list text-xl mb-2 block text-zinc-600"></i>
                    Belum ada aktivitas hari ini. Mulai latihan atau catat makananmu!
                </td>
            </tr>
        `;
    return;
  }

  let html = "";
  activities.forEach((act) => {
    const catBadge = act.isDiet
      ? `<span class="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">Diet</span>`
      : `<span class="px-2 py-0.5 rounded ${act.colorClass ? "bg-zinc-800 " + act.colorClass : "bg-orange-500/10 text-orange-400"} font-bold text-[10px]">${act.category}</span>`;

    const valueDisplay = act.isDiet
      ? `<span class="font-extrabold text-emerald-400">${act.value}</span>`
      : `<span class="font-extrabold ${act.colorClass || "text-orange-400"}">${act.value}</span>`;

    html += `
            <tr class="hover:bg-zinc-800/20 transition-colors">
                <td class="py-3 px-2 font-semibold text-zinc-400">${act.time}</td>
                <td class="py-3 px-2">${catBadge}</td>
                <td class="py-3 px-2 font-bold text-zinc-200">${act.name}</td>
                <td class="py-3 px-2 text-right">${valueDisplay}</td>
            </tr>
        `;
  });

  tbody.innerHTML = html;
}

function renderMealList() {
  const container = document.getElementById("meal-list-container");
  if (!container) return;

  const meals = appState.progress.meals;

  if (meals.length === 0) {
    container.innerHTML = `<p class="text-xs text-zinc-500 text-center py-6">Belum ada makanan tercatat untuk hari ini.</p>`;
    return;
  }

  let html = "";
  meals.forEach((meal) => {
    html += `
            <div class="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xs">
                        <i class="fa-solid fa-apple-whole"></i>
                    </div>
                    <div>
                        <h5 class="font-bold text-xs text-zinc-200">${meal.name}</h5>
                        <p class="text-[10px] text-zinc-500 font-semibold mt-0.5">${meal.category} • ${meal.time}</p>
                    </div>
                </div>
                <div class="flex items-center gap-4">
                    <span class="text-xs font-black text-emerald-400">${meal.calories} kcal</span>
                    <button onclick="deleteMeal('${meal.id}')" class="text-zinc-500 hover:text-red-400 transition-colors p-1" title="Hapus catatan">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;
  });

  container.innerHTML = html;
}

function renderWorkoutList() {
  const container = document.getElementById("workout-list-container");
  if (!container) return;

  const workouts = appState.progress.workouts;

  if (workouts.length === 0) {
    container.innerHTML = `<p class="text-xs text-zinc-500 text-center py-6">Belum ada aktivitas olahraga tercatat untuk hari ini.</p>`;
    return;
  }

  let html = "";
  workouts.forEach((w) => {
    // Decide icon & colors
    let icon = "fa-person-running";
    let colorClass = "bg-orange-500/10 text-orange-400";
    if (w.type === "pushup") {
      icon = "fa-dumbbell";
      colorClass = "bg-blue-500/10 text-blue-400";
    } else if (w.type === "situp") {
      icon = "fa-child-reaching";
      colorClass = "bg-purple-500/10 text-purple-400";
    } else if (w.type === "water") {
      icon = "fa-glass-water";
      colorClass = "bg-blue-500/20 text-blue-400";
    } else if (w.type === "custom") {
      icon = "fa-bolt";
      colorClass = "bg-amber-500/10 text-amber-400";
    }

    const kcalDisplay =
      w.calories > 0
        ? `<span class="text-xs font-black text-orange-400">-${w.calories} kcal</span>`
        : "";
    const detailDisplay =
      w.calories > 0 ? `${w.value} • ${kcalDisplay}` : w.value;

    html += `
            <div class="flex items-center justify-between p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg ${colorClass} flex items-center justify-center text-xs">
                        <i class="fa-solid ${icon}"></i>
                    </div>
                    <div>
                        <h5 class="font-bold text-xs text-zinc-200">${w.name}</h5>
                        <p class="text-[10px] text-zinc-500 font-semibold mt-0.5">${detailDisplay} • ${w.time}</p>
                    </div>
                </div>
                <button onclick="deleteWorkout('${w.id}')" class="text-zinc-500 hover:text-red-400 transition-colors p-1" title="Hapus catatan">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
  });

  container.innerHTML = html;
}
