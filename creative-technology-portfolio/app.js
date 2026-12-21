const questions = [
  {
    kind: "MEMORY TRACE",
    title: "After free(ptr), which statement is correct if ptr has not been reassigned?",
    answers: [
      "ptr becomes NULL automatically",
      "ptr still stores an address, but dereferencing it is invalid",
      "the pointer variable moves from the stack to the heap",
      "the allocated bytes remain owned by ptr until the function returns",
    ],
    correct: 1,
    explanation: "free releases the allocation, but the pointer still holds the old address. It is now a dangling pointer.",
  },
  {
    kind: "TRANSFER",
    title: "Which interaction best helps a learner recover after a confident wrong answer?",
    answers: [
      "Show only a red X and move on",
      "Repeat the same prompt immediately with no explanation",
      "Name the misconception, give one hint, then offer a nearby retry",
      "Reset the learner's entire streak",
    ],
    correct: 2,
    explanation: "A confident miss signals a misconception. Specific feedback and a nearby retry turn that miss into useful evidence.",
  },
  {
    kind: "SYSTEM CHECK",
    title: "Why should an animated learning companion have explicit states?",
    answers: [
      "So every animation can run at the same time",
      "So product events map to predictable, testable behavior",
      "So the canvas can replace accessible text",
      "So wrong answers feel more dramatic",
    ],
    correct: 1,
    explanation: "Explicit states keep motion connected to product logic and make every reaction deterministic and testable.",
  },
];

const answerGrid = document.querySelector("#answer-grid");
const checkButton = document.querySelector("#check-answer");
const feedback = document.querySelector("#feedback");
const questionTitle = document.querySelector("#question-title");
const questionKind = document.querySelector("#question-kind");
const questionCounter = document.querySelector("#question-counter");
const stateLabel = document.querySelector("#state-label");
const speechBubble = document.querySelector("#speech-bubble");
const signalAnswer = document.querySelector("#signal-answer");
const signalConfidence = document.querySelector("#signal-confidence");
const signalStreak = document.querySelector("#signal-streak");
const progressSegments = [...document.querySelectorAll(".prototype-progress i")];
const confidenceButtons = [...document.querySelectorAll("[data-confidence]")];

let questionIndex = 0;
let selectedAnswer = null;
let confidence = "somewhat";
let streak = 0;
let answered = false;

function renderQuestion() {
  const q = questions[questionIndex];
  questionTitle.textContent = q.title;
  questionKind.textContent = q.kind;
  questionCounter.textContent = `PROMPT ${questionIndex + 1} OF ${questions.length}`;
  feedback.innerHTML = "";
  checkButton.textContent = "Check answer";
  checkButton.disabled = true;
  selectedAnswer = null;
  answered = false;
  signalAnswer.textContent = "WAITING";

  progressSegments.forEach((segment, index) => segment.classList.toggle("active", index <= questionIndex));
  answerGrid.innerHTML = "";

  q.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-button";
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", "false");
    button.innerHTML = `<span class="answer-letter">${String.fromCharCode(65 + index)}</span><span class="answer-text"></span>`;
    button.querySelector(".answer-text").textContent = answer;
    button.addEventListener("click", () => chooseAnswer(index));
    answerGrid.appendChild(button);
  });

  transitionOrbit("focus", { message: "Take your time. I’m thinking with you." });
}

function chooseAnswer(index) {
  if (answered) return;
  selectedAnswer = index;
  [...answerGrid.children].forEach((button, buttonIndex) => {
    const selected = buttonIndex === index;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-checked", String(selected));
  });
  checkButton.disabled = false;
  signalAnswer.textContent = String.fromCharCode(65 + index);
  transitionOrbit("focus", { gazeX: index % 2 === 0 ? -0.34 : 0.34, message: "Locked in. Check it when you’re ready." });
}

function submitAnswer() {
  if (selectedAnswer === null) return;

  if (answered) {
    questionIndex = (questionIndex + 1) % questions.length;
    renderQuestion();
    return;
  }

  answered = true;
  const q = questions[questionIndex];
  const correct = selectedAnswer === q.correct;
  [...answerGrid.children].forEach((button, index) => {
    button.disabled = true;
    if (index === q.correct) button.classList.add("correct");
    if (index === selectedAnswer && !correct) button.classList.add("wrong");
  });

  if (correct) {
    streak += 1;
    feedback.innerHTML = `<strong>Correct.</strong> ${q.explanation}`;
    transitionOrbit("celebrate", {
      message: streak >= 2 ? `${streak} in a row. Your pattern is getting stronger.` : "Yes. That connection just got stronger.",
    });
    signalAnswer.textContent = "CORRECT";
  } else {
    streak = 0;
    feedback.innerHTML = `<strong>Not yet.</strong> ${q.explanation}`;
    transitionOrbit("recover", {
      message: confidence === "certain" ? "A confident miss is useful data. Let’s update the model." : "A miss is data. Let’s use it.",
    });
    signalAnswer.textContent = "RETRY";
  }

  signalStreak.textContent = String(streak);
  checkButton.textContent = questionIndex === questions.length - 1 ? "Loop again" : "Next prompt";
}

confidenceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    confidence = button.dataset.confidence;
    confidenceButtons.forEach((item) => item.classList.toggle("active", item === button));
    signalConfidence.textContent = confidence.toUpperCase();
    transitionOrbit("focus", {
      message: confidence === "guessing" ? "Guessing is allowed. It tells us what to teach next." : confidence === "certain" ? "Confidence noted. Let’s test the model." : "Take your time. I’m thinking with you.",
    });
  });
});

checkButton.addEventListener("click", submitAnswer);

const canvas = document.querySelector("#orbit-canvas");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const orbit = {
  state: "focus",
  time: 0,
  y: 0,
  vy: 0,
  scale: 1,
  vScale: 0,
  rotation: 0,
  vRotation: 0,
  targetY: 0,
  targetScale: 1,
  targetRotation: 0,
  gazeX: 0,
  gazeY: 0,
  blink: 0,
  nextBlink: 150,
  particles: [],
  pulse: 0,
};

let seededValue = 1286;
function seededRandom() {
  seededValue = (seededValue * 9301 + 49297) % 233280;
  return seededValue / 233280;
}

function speak(message) {
  speechBubble.textContent = message;
}

function transitionOrbit(next, payload = {}) {
  orbit.state = next;
  stateLabel.textContent = next.toUpperCase();
  orbit.targetScale = next === "celebrate" ? 1.16 : next === "recover" ? 0.92 : 1;
  orbit.targetY = next === "celebrate" ? -48 : next === "recover" ? 24 : 0;
  orbit.targetRotation = next === "celebrate" ? -0.08 : next === "recover" ? 0.045 : 0;
  orbit.gazeX = payload.gazeX ?? (next === "recover" ? -0.15 : 0.12);
  orbit.gazeY = next === "recover" ? 0.22 : -0.02;
  orbit.pulse = 1;
  speak(payload.message || "I’m here with you.");

  canvas.setAttribute(
    "aria-label",
    `Animated purple learning companion named Orbit in ${next} state. ${speechBubble.textContent}`,
  );

  if (next === "celebrate") spawnParticles();
}

function spawnParticles() {
  if (reduceMotion.matches) return;
  const colors = ["#caff39", "#ff725e", "#63c7ff", "#ffffff", "#a58fff"];
  orbit.particles = Array.from({ length: 52 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 52 + seededRandom() * 0.18;
    const speed = 2.8 + seededRandom() * 5.4;
    return {
      x: 360,
      y: 290,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.4,
      gravity: 0.11 + seededRandom() * 0.08,
      size: 4 + seededRandom() * 10,
      life: 1,
      color: colors[index % colors.length],
      spin: seededRandom() * Math.PI,
      spinSpeed: (seededRandom() - 0.5) * 0.22,
    };
  });
}

function spring(current, velocity, target, stiffness, damping) {
  velocity += (target - current) * stiffness;
  velocity *= damping;
  current += velocity;
  return [current, velocity];
}

function roundedBlobPath(context, width, height, wobble) {
  context.beginPath();
  context.moveTo(0, -height * 0.48);
  context.bezierCurveTo(width * (0.34 + wobble), -height * 0.54, width * 0.53, -height * 0.22, width * 0.49, 0);
  context.bezierCurveTo(width * 0.55, height * 0.28, width * 0.28, height * 0.52, 0, height * 0.48);
  context.bezierCurveTo(-width * 0.34, height * 0.55, -width * 0.51, height * 0.24, -width * 0.48, 0);
  context.bezierCurveTo(-width * 0.54, -height * 0.29, -width * 0.27, -height * 0.5, 0, -height * 0.48);
  context.closePath();
}

function drawOrbit() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  orbit.time += 1;

  const motionScale = reduceMotion.matches ? 0 : 1;
  const idleFloat = Math.sin(orbit.time * 0.035) * 7 * motionScale;
  const idleSquash = Math.sin(orbit.time * 0.028) * 0.018 * motionScale;

  [orbit.y, orbit.vy] = spring(orbit.y, orbit.vy, orbit.targetY, 0.075, 0.79);
  [orbit.scale, orbit.vScale] = spring(orbit.scale, orbit.vScale, orbit.targetScale, 0.1, 0.74);
  [orbit.rotation, orbit.vRotation] = spring(orbit.rotation, orbit.vRotation, orbit.targetRotation, 0.08, 0.76);
  orbit.pulse *= 0.92;

  if (orbit.state === "celebrate" && Math.abs(orbit.y - orbit.targetY) < 4) {
    orbit.targetY = 0;
    orbit.targetScale = 1;
    orbit.targetRotation = 0;
  }

  orbit.nextBlink -= 1;
  if (orbit.nextBlink <= 0) {
    orbit.blink = 1;
    orbit.nextBlink = 120 + Math.floor(seededRandom() * 190);
  }
  orbit.blink *= 0.72;

  const x = 360;
  const y = 280 + orbit.y + idleFloat;
  const width = 330;
  const height = 300;
  const squashX = orbit.scale * (1 + idleSquash - orbit.pulse * 0.08);
  const squashY = orbit.scale * (1 - idleSquash + orbit.pulse * 0.09);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(orbit.rotation);
  ctx.scale(squashX, squashY);

  ctx.save();
  ctx.translate(16, 24);
  roundedBlobPath(ctx, width, height, Math.sin(orbit.time * 0.02) * 0.035 * motionScale);
  ctx.fillStyle = "rgba(48, 31, 116, .22)";
  ctx.fill();
  ctx.restore();

  const bodyGradient = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
  bodyGradient.addColorStop(0, "#8f79ff");
  bodyGradient.addColorStop(1, "#6140e7");
  roundedBlobPath(ctx, width, height, Math.sin(orbit.time * 0.02) * 0.035 * motionScale);
  ctx.fillStyle = bodyGradient;
  ctx.fill();

  ctx.save();
  ctx.translate(-30, -14);
  ctx.scale(1, Math.max(0.08, 1 - orbit.blink * 1.4));
  ctx.beginPath();
  ctx.ellipse(0, 0, 83, 99, -0.04, 0, Math.PI * 2);
  ctx.fillStyle = "#fffdf5";
  ctx.fill();

  const pupilX = orbit.gazeX * 32;
  const pupilY = orbit.gazeY * 28;
  ctx.beginPath();
  ctx.arc(pupilX, pupilY, 30, 0, Math.PI * 2);
  ctx.fillStyle = "#11120f";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(pupilX - 9, pupilY - 10, 7, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
  ctx.restore();

  if (orbit.state === "celebrate") {
    ctx.strokeStyle = "#11120f";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-24, 86, 42, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else if (orbit.state === "recover") {
    ctx.strokeStyle = "#11120f";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-24, 122, 34, 1.12 * Math.PI, 1.88 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-24, 92, 14, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#11120f";
    ctx.fill();
  }

  ctx.restore();

  orbit.particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.gravity;
    particle.life -= 0.018;
    particle.spin += particle.spinSpeed;
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.spin);
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.62);
    ctx.restore();
  });
  orbit.particles = orbit.particles.filter((particle) => particle.life > 0);

  requestAnimationFrame(drawOrbit);
}

const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("visible")),
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

document.querySelectorAll("[data-preview-state]").forEach((card) => {
  card.addEventListener("mouseenter", () => {
    const previewState = card.dataset.previewState;
    const messageMap = {
      idle: "I’ll stay present without getting in your way.",
      focus: "Your choice has my attention.",
      celebrate: "Small win. Real progress.",
      recover: "Nothing broke. We learned what to practice.",
    };
    transitionOrbit(previewState, { message: messageMap[previewState] });
  });
});

renderQuestion();
drawOrbit();
