const QUESTIONS = [
  {
    kind: "DIAGNOSE · MEMORY TRACE",
    title: "After free(ptr), which statement is correct if ptr has not been reassigned?",
    answers: [
      "ptr becomes NULL automatically",
      "ptr still stores an address, but dereferencing it is invalid",
      "the pointer variable moves from the stack to the heap",
      "the allocated bytes remain owned by ptr until the function returns",
    ],
    correct: 1,
    hint: "Separate the pointer value from the allocation that the pointer used to name.",
    feedback: "free releases the allocation. It does not rewrite the pointer variable, so ptr still holds the old address and is now dangling.",
    repairTitle: "The address survives. The allocation does not.",
  },
  {
    kind: "REPAIR · MENTAL MODEL",
    title: "Which line is the safest immediate follow-up after free(buffer)?",
    answers: ["buffer += 1;", "free(buffer);", "buffer = NULL;", "return *buffer;"],
    correct: 2,
    hint: "Choose the line that makes accidental reuse easier to detect.",
    feedback: "Assigning NULL does not restore the allocation, but it removes the dangling address and makes later checks safer.",
    repairTitle: "Make the invalid state visible.",
  },
  {
    kind: "RETRIEVE · NO SAFETY RAIL",
    title: "A pointer is dangling when it…",
    answers: [
      "stores the address of memory that is no longer valid",
      "contains the value NULL",
      "points to a stack variable",
      "has never been initialized",
    ],
    correct: 0,
    hint: "Think about whether the address still names a live object.",
    feedback: "A dangling pointer contains an address, but the lifetime of the object at that address has ended.",
    repairTitle: "An address is not proof of a live object.",
  },
  {
    kind: "TRANSFER · NEW CONTEXT",
    title: "Which bug is most directly caused by reading through a dangling pointer?",
    answers: ["use-after-free", "integer overflow", "deadlock", "stack overflow"],
    correct: 0,
    hint: "The name of the bug describes the order of events.",
    feedback: "Use-after-free happens when code accesses memory after its allocation has already been released.",
    repairTitle: "You transferred the model, not just the wording.",
  },
];

const CONCEPTS = [
  ["Pointers", 86, "stable"], ["Stack vs heap", 78, "growing"], ["Ownership", 71, "due"], ["free()", 68, "due"],
  ["Structs", 92, "stable"], ["Recursion", 74, "growing"], ["Caches", 63, "due"], ["Processes", 81, "stable"],
];

const STORAGE_KEY = "l8-learning-state-v2";
const defaultState = { streak: 7, weeklyMinutes: 42, completedToday: false, attempts: 0, mastery: 71 };
let learner = loadState();
let questionIndex = 0;
let selectedAnswer = null;
let confidence = "leaning";
let checked = false;

function loadState() {
  try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
  catch { return { ...defaultState }; }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(learner)); }

class Orbit {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = options.state || "idle";
    this.targetState = this.state;
    this.time = 0;
    this.stateTime = 0;
    this.particles = [];
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.seed = 18;
    this.last = performance.now();
    this.running = true;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    requestAnimationFrame((now) => this.frame(now));
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width; this.canvas.height = height;
    }
    this.dpr = dpr; this.cssWidth = rect.width; this.cssHeight = rect.height;
  }

  setState(next) {
    if (next === this.state) return;
    this.state = next; this.stateTime = 0;
    if (next === "celebrate") this.burst();
  }

  burst() {
    this.particles = Array.from({ length: this.reduced ? 0 : 30 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 30 + this.rand() * .25;
      const speed = 2.3 + this.rand() * 4.3;
      return { x: 0, y: 0, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2, life: 1, r: 3 + this.rand() * 6, color: ["#cef64a", "#ff7b55", "#ffb6d7", "#ffffff"][i % 4] };
    });
  }

  rand() { this.seed = (this.seed * 9301 + 49297) % 233280; return this.seed / 233280; }

  frame(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 16.667, 2); this.last = now;
    if (!this.reduced) { this.time += dt; this.stateTime += dt; }
    this.draw(dt);
    requestAnimationFrame((t) => this.frame(t));
  }

  draw(dt) {
    const { ctx, dpr, cssWidth: w, cssHeight: h } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const size = Math.min(w, h) * .62;
    const cx = w / 2, baseY = h * .49;
    let y = baseY, rot = 0, sx = 1, sy = 1, eyeX = 0, mouthScale = 1;
    const t = this.time / 18;
    if (this.state === "idle") { y += Math.sin(t) * 7; rot = Math.sin(t * .55) * .025; }
    if (this.state === "focus") { sx = .985 + Math.sin(t * 1.5) * .012; sy = 1.015 - Math.sin(t * 1.5) * .012; eyeX = Math.sin(t * 1.1) * 7; }
    if (this.state === "celebrate") {
      const p = Math.min(this.stateTime / 58, 1); y -= Math.sin(p * Math.PI) * 62; rot = Math.sin(p * Math.PI * 2) * .11; sx = 1 + Math.sin(p * Math.PI) * .08; sy = sx;
    }
    if (this.state === "recover") { y += 10 + Math.sin(t * 1.2) * 3; rot = Math.sin(t * 1.4) * .035; mouthScale = .55; }

    ctx.save(); ctx.translate(cx, y); ctx.rotate(rot); ctx.scale(sx, sy);
    ctx.globalAlpha = .18; ctx.fillStyle = "#d8cffe"; ctx.beginPath(); ctx.arc(0, 0, size * .68, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = "#6c55f7";
    this.roundedEllipse(ctx, -size * .24, -size * .38, size * .19, size * .26, -.34);
    this.roundedEllipse(ctx, size * .24, -size * .38, size * .19, size * .26, .34);
    ctx.beginPath(); ctx.ellipse(0, 0, size * .47, size * .43, 0, 0, Math.PI * 2); ctx.fill();

    const blink = !this.reduced && (Math.sin(this.time / 145) > .985 ? .11 : 1);
    this.eye(ctx, -size * .23, -size * .07, size, eyeX, blink);
    this.eye(ctx, size * .23, -size * .07, size, eyeX, blink);
    ctx.fillStyle = "rgba(255,182,215,.58)";
    ctx.beginPath(); ctx.ellipse(-size * .32, size * .17, size * .085, size * .035, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(size * .32, size * .17, size * .085, size * .035, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#17151f"; ctx.beginPath(); ctx.roundRect(-size * .12, size * .22, size * .24, size * .065 * mouthScale, size * .04); ctx.fill();
    ctx.restore();

    this.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .10 * dt; p.life -= .018 * dt; });
    this.particles = this.particles.filter((p) => p.life > 0);
    this.particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.save(); ctx.translate(cx + p.x, y + p.y); ctx.rotate(p.x * .04); ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r); ctx.restore(); });
    ctx.globalAlpha = 1;
  }

  roundedEllipse(ctx, x, y, w, h, rotation) { ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  eye(ctx, x, y, size, eyeX, blink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, blink); ctx.fillStyle = "#fffdf8"; ctx.beginPath(); ctx.ellipse(0, 0, size * .125, size * .15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#17151f"; ctx.beginPath(); ctx.ellipse(eyeX, size * .01, size * .043, size * .057, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

const homeOrbit = new Orbit(document.querySelector("#orbitCanvas"), { state: "idle" });
let practiceOrbit = null;

function buildMastery() {
  const map = document.querySelector("#masteryMap");
  map.replaceChildren(...CONCEPTS.map(([name, score, state]) => {
    const button = document.createElement("button"); button.type = "button"; button.className = `concept ${state}`;
    button.innerHTML = `<strong>${score}</strong><span>${name}</span>`;
    button.addEventListener("click", () => showToast(`${name}: ${score}% mastery · ${state === "due" ? "review is due" : state}`));
    return button;
  }));
}

function syncDashboard() {
  document.querySelector("#streakCount").textContent = learner.streak;
  document.querySelector("#weeklyMinutes").textContent = learner.weeklyMinutes;
}

function renderQuestion() {
  const q = QUESTIONS[questionIndex];
  selectedAnswer = null; checked = false;
  document.querySelector("#questionKind").textContent = q.kind;
  document.querySelector("#questionTitle").textContent = q.title;
  document.querySelector("#progressLabel").textContent = `${questionIndex + 1} of ${QUESTIONS.length}`;
  document.querySelector("#progressFill").style.width = `${((questionIndex + 1) / QUESTIONS.length) * 100}%`;
  document.querySelector("#feedbackPanel").hidden = true;
  document.querySelector("#checkButton").disabled = true;
  document.querySelector("#hintButton").disabled = false;
  document.querySelector("#practiceOrbitText").textContent = questionIndex === 0 ? "Take the honest guess. I care about the signal, not the score." : "New move, same model. Show me what transferred.";
  setPracticeState("focus");

  const list = document.querySelector("#answerList"); list.replaceChildren();
  q.answers.forEach((answer, index) => {
    const button = document.createElement("button"); button.type = "button"; button.className = "answer-option"; button.setAttribute("role", "radio"); button.setAttribute("aria-checked", "false");
    button.innerHTML = `<span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${answer}</span>`;
    button.addEventListener("click", () => chooseAnswer(index)); list.append(button);
  });
}

function chooseAnswer(index) {
  if (checked) return;
  selectedAnswer = index;
  document.querySelectorAll(".answer-option").forEach((el, i) => { el.classList.toggle("is-selected", i === index); el.setAttribute("aria-checked", String(i === index)); });
  document.querySelector("#checkButton").disabled = false;
}

function checkAnswer() {
  if (selectedAnswer === null || checked) return;
  checked = true; learner.attempts += 1; saveState();
  const q = QUESTIONS[questionIndex]; const correct = selectedAnswer === q.correct;
  const options = document.querySelectorAll(".answer-option");
  options[q.correct].classList.add("is-correct"); if (!correct) options[selectedAnswer].classList.add("is-wrong");
  document.querySelector("#feedbackLabel").textContent = correct ? "MODEL HELD" : confidence === "certain" ? "USEFUL CONFIDENT MISS" : "USEFUL MISS";
  document.querySelector("#feedbackTitle").textContent = q.repairTitle;
  document.querySelector("#feedbackCopy").textContent = q.feedback;
  document.querySelector("#feedbackPanel").hidden = false;
  document.querySelector("#checkButton").disabled = true;
  document.querySelector("#hintButton").disabled = true;
  if (correct) {
    setPracticeState("celebrate");
    document.querySelector("#practiceOrbitText").textContent = confidence === "certain" ? "Clean recall. I am moving this concept toward stable." : "Correct. Now let us make the confidence catch up.";
  } else {
    setPracticeState("recover");
    document.querySelector("#practiceOrbitText").textContent = confidence === "certain" ? "That confidence is useful evidence. We found the exact misconception." : "Good. The miss tells us what to repair next.";
  }
}

function nextQuestion() {
  if (questionIndex < QUESTIONS.length - 1) { questionIndex += 1; renderQuestion(); return; }
  completeLoop();
}

function completeLoop() {
  if (!learner.completedToday) { learner.completedToday = true; learner.streak += 1; learner.weeklyMinutes += 8; learner.mastery = Math.min(100, learner.mastery + 3); saveState(); }
  syncDashboard(); closePractice(); homeOrbit.setState("celebrate");
  document.querySelector("#orbitState").textContent = "ORBIT · CELEBRATE";
  document.querySelector("#orbitHeading").textContent = "Loop closed. Model repaired.";
  document.querySelector("#orbitCopy").textContent = "Pointer ownership moved three points and tomorrow’s review is already scheduled.";
  setTimeout(() => { homeOrbit.setState("idle"); document.querySelector("#orbitState").textContent = "ORBIT · READY"; }, 1800);
  showToast("Eight-minute loop complete. Progress saved locally.");
}

function setPracticeState(state) {
  if (practiceOrbit) practiceOrbit.setState(state);
  document.querySelector("#practiceState").textContent = state.toUpperCase();
}

function openPractice() {
  questionIndex = 0; confidence = "leaning";
  document.querySelector("#practice").hidden = false; document.body.style.overflow = "hidden";
  if (!practiceOrbit) practiceOrbit = new Orbit(document.querySelector("#practiceOrbit"), { state: "focus" });
  else practiceOrbit.resize();
  renderQuestion();
  requestAnimationFrame(() => practiceOrbit.resize());
  setTimeout(() => document.querySelector("#closePractice").focus(), 30);
}

function closePractice() { document.querySelector("#practice").hidden = true; document.body.style.overflow = ""; document.querySelector('[data-action="start"]').focus(); }

let toastTimer;
function showToast(message) { const toast = document.querySelector("#toast"); toast.textContent = message; toast.classList.add("is-visible"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600); }

document.querySelectorAll('[data-action="start"]').forEach((el) => el.addEventListener("click", (event) => { event.preventDefault(); openPractice(); }));
document.querySelector('[data-action="why"]').addEventListener("click", () => showToast("High confidence + uneven recall + review interval reached."));
document.querySelector('[data-action="masteryInfo"]').addEventListener("click", () => showToast("Mastery blends correctness, confidence, spacing, and transfer."));
document.querySelector("#closePractice").addEventListener("click", closePractice);
document.querySelector("#checkButton").addEventListener("click", checkAnswer);
document.querySelector("#nextButton").addEventListener("click", nextQuestion);
document.querySelector("#hintButton").addEventListener("click", () => { document.querySelector("#practiceOrbitText").textContent = QUESTIONS[questionIndex].hint; setPracticeState("focus"); });
document.querySelectorAll("[data-confidence]").forEach((button) => button.addEventListener("click", () => { confidence = button.dataset.confidence; document.querySelectorAll("[data-confidence]").forEach((item) => item.classList.toggle("is-selected", item === button)); }));
document.querySelector("#soundToggle").addEventListener("click", (event) => { const next = event.currentTarget.getAttribute("aria-pressed") !== "true"; event.currentTarget.setAttribute("aria-pressed", String(next)); showToast(next ? "Gentle interface sounds enabled" : "Interface sounds muted"); });
document.querySelectorAll("[data-course]").forEach((button) => button.addEventListener("click", () => { document.querySelectorAll("[data-course]").forEach((item) => item.classList.toggle("is-selected", item === button)); showToast(`${button.querySelector("strong").textContent} selected`); }));
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !document.querySelector("#practice").hidden) closePractice(); });

buildMastery(); syncDashboard();
