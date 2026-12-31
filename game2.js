const arena = document.getElementById("arena");
const target = document.getElementById("target");
const overlay = document.getElementById("overlay");
const statusText = document.getElementById("statusText");
const startBtn = document.getElementById("startBtn");

const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const comboEl = document.getElementById("combo");
const bestEl = document.getElementById("best");

const ROUND_SECONDS = 30;
let timeLeft = ROUND_SECONDS;
let score = 0;
let streak = 0;
let best = Number(localStorage.getItem("refleksKilatBest")) || 0;
bestEl.textContent = best;

let gameTimer = null;
let shrinkFrame = null;
let targetExpiresAt = 0;
let targetDuration = 1300;
let active = false;

function multiplier() {
  return 1 + Math.floor(streak / 4);
}

function updateHud() {
  timeEl.textContent = timeLeft;
  scoreEl.textContent = score;
  comboEl.textContent = `x${multiplier()}`;
}

function placeTarget() {
  const pad = 46;
  const w = arena.clientWidth;
  const h = arena.clientHeight;
  const x = pad + Math.random() * Math.max(20, w - pad * 2);
  const y = pad + Math.random() * Math.max(20, h - pad * 2);

  target.style.left = `${x}px`;
  target.style.top = `${y}px`;
  target.classList.add("active");

  targetDuration = Math.max(620, 1350 - score * 12);
  const startAt = performance.now();
  targetExpiresAt = startAt + targetDuration;

  cancelAnimationFrame(shrinkFrame);
  function animateShrink(now) {
    if (!active) return;
    const remaining = Math.max(0, (targetExpiresAt - now) / targetDuration);
    target.style.transform = `translate(-50%, -50%) scale(${0.35 + remaining * 0.65})`;
    if (now >= targetExpiresAt) {
      streak = 0;
      updateHud();
      placeTarget();
      return;
    }
    shrinkFrame = requestAnimationFrame(animateShrink);
  }
  shrinkFrame = requestAnimationFrame(animateShrink);
}

function endGame() {
  active = false;
  clearInterval(gameTimer);
  cancelAnimationFrame(shrinkFrame);
  target.classList.remove("active");

  if (score > best) {
    best = score;
    bestEl.textContent = best;
    localStorage.setItem("refleksKilatBest", best);
  }

  statusText.textContent = `Tamat — Skor: ${score}`;
  startBtn.textContent = "Main Semula";
  overlay.classList.remove("hidden");
}

function startGame() {
  score = 0;
  streak = 0;
  timeLeft = ROUND_SECONDS;
  active = true;
  updateHud();
  overlay.classList.add("hidden");

  clearInterval(gameTimer);
  gameTimer = setInterval(() => {
    timeLeft--;
    updateHud();
    if (timeLeft <= 0) endGame();
  }, 1000);

  placeTarget();
}

target.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  if (!active) return;
  streak++;
  score += 10 * multiplier();
  updateHud();
  placeTarget();
});

arena.addEventListener("pointerdown", () => {
  if (!active) return;
  streak = 0;
  updateHud();
});

startBtn.addEventListener("click", startGame);