const shell = document.querySelector(".os-shell");
const phaseLabel = document.querySelector("#phaseLabel");
const timeLine = document.querySelector("#timeLine");
const dateLine = document.querySelector("#dateLine");
const phaseProgress = document.querySelector("#phaseProgress");
const phaseHint = document.querySelector("#phaseHint");
const focusToggle = document.querySelector("#focusToggle");
const glitchButton = document.querySelector("#glitchButton");
const soundToggle = document.querySelector("#soundToggle");
const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const taskCount = document.querySelector("#taskCount");
const clearDone = document.querySelector("#clearDone");
const calendarGrid = document.querySelector("#calendarGrid");
const monthLabel = document.querySelector("#monthLabel");
const prevMonth = document.querySelector("#prevMonth");
const nextMonth = document.querySelector("#nextMonth");
const playTrack = document.querySelector("#playTrack");
const prevTrack = document.querySelector("#prevTrack");
const nextTrack = document.querySelector("#nextTrack");
const trackName = document.querySelector("#trackName");
const musicWindow = document.querySelector(".music-window");
const petButton = document.querySelector("#petButton");
const energyValue = document.querySelector("#energyValue");
const energyBar = document.querySelector("#energyBar");
const moodValue = document.querySelector("#moodValue");
const terminalFeed = document.querySelector("#terminalFeed");
const secretToast = document.querySelector("#secretToast");
const focusValue = document.querySelector("#focusValue");
const signalValue = document.querySelector("#signalValue");
const streakValue = document.querySelector("#streakValue");

const tracks = ["Midnight Furnace", "Neon Rain Save Room", "Block Cave Reverie", "Security Office Lullaby"];
const phaseData = [
  { key: "dawn", from: 5, to: 11, label: "amanhecer eletrico", hint: "Luz baixa, cafe forte, tarefas pequenas primeiro." },
  { key: "day", from: 11, to: 17, label: "turno claro", hint: "Sistema estavel. Bom horario para organizar o inventario." },
  { key: "evening", from: 17, to: 21, label: "fim de tarde neon", hint: "As janelas acendem. Hora de fechar ciclos." },
  { key: "night", from: 21, to: 24, label: "noite profunda", hint: "A cidade esta quieta. Bom horario para trabalho profundo." },
  { key: "night", from: 0, to: 5, label: "noite profunda", hint: "A cidade esta quieta. Bom horario para trabalho profundo." },
];

let tasks = JSON.parse(localStorage.getItem("nightfall.tasks") || "[]");
let calendarDate = new Date();
let trackIndex = 0;
let playing = false;
let energy = Number(localStorage.getItem("nightfall.energy") || 82);
let focusSeconds = 25 * 60;
let focusRunning = false;
let audioContext;
let ambientNodes = [];

function pad(value) {
  return String(value).padStart(2, "0");
}

function currentPhase(hour) {
  return phaseData.find((phase) => hour >= phase.from && hour < phase.to) || phaseData[3];
}

function updateClock() {
  const now = new Date();
  const phase = currentPhase(now.getHours());
  const dayProgress = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;

  timeLine.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  dateLine.textContent = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(now);
  phaseLabel.textContent = phase.label;
  phaseHint.textContent = phase.hint;
  phaseProgress.style.width = `${Math.max(6, dayProgress)}%`;
  shell.dataset.phase = phase.key;
}

function saveTasks() {
  localStorage.setItem("nightfall.tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = task.done ? "done" : "";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = task.done ? "x" : " ";
    toggle.title = task.done ? "Marcar como pendente" : "Marcar como feita";
    toggle.addEventListener("click", () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
      if (task.done) addFeed("quest concluida: " + task.text);
    });

    const text = document.createElement("span");
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "-";
    remove.title = "Remover tarefa";
    remove.addEventListener("click", () => {
      tasks = tasks.filter((candidate) => candidate.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(toggle, text, remove);
    taskList.append(item);
  });

  const pending = tasks.filter((task) => !task.done).length;
  taskCount.textContent = `${pending} ${pending === 1 ? "pendente" : "pendentes"}`;
  streakValue.textContent = pad(Math.min(99, tasks.filter((task) => task.done).length + 3));
}

function renderCalendar() {
  const today = new Date();
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDay.getDay();
  const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];

  monthLabel.textContent = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(calendarDate);

  calendarGrid.innerHTML = "";
  weekDays.forEach((day) => {
    const label = document.createElement("span");
    label.textContent = day;
    calendarGrid.append(label);
  });

  for (let i = 0; i < offset; i += 1) {
    calendarGrid.append(document.createElement("span"));
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const button = document.createElement("button");
    const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
    button.type = "button";
    button.textContent = day;
    button.className = [isToday ? "today" : "", day % 9 === 0 || day % 13 === 0 ? "marked" : ""].join(" ");
    button.title = isToday ? "Hoje" : "Marcar evento";
    button.addEventListener("click", () => addFeed(`evento lunar marcado no dia ${pad(day)}`));
    calendarGrid.append(button);
  }
}

function addFeed(message) {
  const line = document.createElement("p");
  line.textContent = `> ${message}`;
  terminalFeed.prepend(line);
  while (terminalFeed.children.length > 5) {
    terminalFeed.lastElementChild.remove();
  }
}

function showToast(message) {
  secretToast.textContent = message;
  secretToast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => secretToast.classList.remove("show"), 2800);
}

function runGlitch(customMessage) {
  shell.classList.add("glitching");
  showToast(customMessage || "anomalia detectada: 03:33 ecoando no monitor");
  addFeed("glitch secreto registrado");
  window.setTimeout(() => shell.classList.remove("glitching"), 620);
}

function updateTrack() {
  trackName.textContent = tracks[trackIndex];
}

function stopAmbient() {
  ambientNodes.forEach((node) => {
    try {
      node.stop();
    } catch (error) {
      node.disconnect();
    }
  });
  ambientNodes = [];
}

function startAmbient() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  stopAmbient();
  const gain = audioContext.createGain();
  gain.gain.value = 0.035;
  gain.connect(audioContext.destination);

  [110, 165, 220].forEach((frequency, index) => {
    const osc = audioContext.createOscillator();
    osc.type = index === 1 ? "triangle" : "sine";
    osc.frequency.value = frequency;
    osc.connect(gain);
    osc.start();
    ambientNodes.push(osc);
  });
}

function setPlaying(nextState) {
  playing = nextState;
  musicWindow.classList.toggle("playing", playing);
  playTrack.classList.toggle("is-playing", playing);
  playTrack.textContent = playing ? "PAUSE" : "PLAY";
  soundToggle.setAttribute("aria-pressed", String(playing));

  if (playing) {
    startAmbient();
    addFeed("tape deck rodando: " + tracks[trackIndex]);
  } else {
    stopAmbient();
  }
}

function updatePet() {
  energy = Math.max(0, Math.min(100, energy));
  localStorage.setItem("nightfall.energy", String(energy));
  energyValue.textContent = String(Math.round(energy));
  energyBar.style.width = `${energy}%`;
  moodValue.textContent = energy > 70 ? "calmo" : energy > 36 ? "alerta" : "assombrado";
}

function updateFocusTimer() {
  if (focusRunning) {
    focusSeconds -= 1;
    if (focusSeconds <= 0) {
      focusSeconds = 25 * 60;
      focusRunning = false;
      shell.classList.remove("focus-mode");
      focusToggle.setAttribute("aria-pressed", "false");
      runGlitch("ciclo de foco completo: salve seu progresso");
    }
  }

  const minutes = Math.floor(focusSeconds / 60);
  const seconds = focusSeconds % 60;
  focusValue.textContent = `${pad(minutes)}:${pad(seconds)}`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
  addFeed("nova quest adicionada");
});

clearDone.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
  addFeed("tarefas concluidas arquivadas");
});

prevMonth.addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderCalendar();
});

nextMonth.addEventListener("click", () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderCalendar();
});

focusToggle.addEventListener("click", () => {
  focusRunning = !focusRunning;
  shell.classList.toggle("focus-mode", focusRunning);
  focusToggle.setAttribute("aria-pressed", String(focusRunning));
  addFeed(focusRunning ? "modo foco iniciado" : "modo foco pausado");
});

glitchButton.addEventListener("click", () => runGlitch());
soundToggle.addEventListener("click", () => setPlaying(!playing));
playTrack.addEventListener("click", () => setPlaying(!playing));

prevTrack.addEventListener("click", () => {
  trackIndex = (trackIndex - 1 + tracks.length) % tracks.length;
  updateTrack();
  if (playing) startAmbient();
});

nextTrack.addEventListener("click", () => {
  trackIndex = (trackIndex + 1) % tracks.length;
  updateTrack();
  if (playing) startAmbient();
});

petButton.addEventListener("click", () => {
  energy += 12;
  updatePet();
  addFeed("pet recebeu snack");
  if (energy >= 100) showToast("pet.bin esta brilhando no escuro");
});

document.querySelectorAll(".dock button").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(`.${button.dataset.target}`);
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "n" && event.shiftKey) {
    runGlitch("atalho secreto: nightfall://wake");
  }
});

window.setInterval(updateClock, 1000);
window.setInterval(updateFocusTimer, 1000);
window.setInterval(() => {
  energy -= 1;
  signalValue.textContent = `${Math.floor(76 + Math.random() * 21)}%`;
  updatePet();
}, 18000);
window.setInterval(() => {
  const now = new Date();
  if (now.getMinutes() === 33 && now.getSeconds() < 2) {
    runGlitch("o minuto 33 abriu uma porta escondida");
  }
}, 1000);

if (!tasks.length) {
  tasks = [
    { id: crypto.randomUUID(), text: "planejar o proximo bloco de foco", done: false },
    { id: crypto.randomUUID(), text: "organizar inventario mental", done: false },
    { id: crypto.randomUUID(), text: "fechar uma aba esquecida", done: true },
  ];
  saveTasks();
}

updateClock();
renderTasks();
renderCalendar();
updateTrack();
updatePet();
updateFocusTimer();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {
      addFeed("modo offline indisponivel neste navegador");
    });
  });
}
