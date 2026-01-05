const canvas = document.getElementById("mcuCanvas");
const ctx = canvas.getContext("2d");

// Elementos de control
const speedRange = document.getElementById("speedRange");
const radiusRange = document.getElementById("radiusRange");
const speedValueEl = document.getElementById("speedValue");
const radiusValueEl = document.getElementById("radiusValue");
const periodValueEl = document.getElementById("periodValue");
const freqValueEl = document.getElementById("freqValue");

// Estado de la simulación
let state = {
  w: parseFloat(speedRange.value), // Velocidad angular (rad/s)
  r: parseFloat(radiusRange.value), // Radio (px)
  angle: 0,
  cx: canvas.width / 2,
  cy: canvas.height / 2,
};

// Actualizar valores en UI
function updateStats() {
  // T = 2*pi / w
  const T = (2 * Math.PI) / state.w;
  // f = 1 / T
  const f = 1 / T;

  speedValueEl.innerHTML = `${state.w.toFixed(1)} rad/s`;
  radiusValueEl.innerHTML = `${state.r.toFixed(0)} px`;

  periodValueEl.innerHTML = `${T.toFixed(2)} s`;
  freqValueEl.innerHTML = `${f.toFixed(2)} Hz`;
}

// Event Listeners
speedRange.addEventListener("input", (e) => {
  state.w = parseFloat(e.target.value);
  updateStats();
});

radiusRange.addEventListener("input", (e) => {
  state.r = parseFloat(e.target.value);
  updateStats();
});

// Loop de animación
let lastTime = 0;

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const deltaTime = (timestamp - lastTime) / 1000; // Segundos
  lastTime = timestamp;

  // Limpiar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dibujar ejes
  ctx.beginPath();
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  ctx.moveTo(state.cx, 0);
  ctx.lineTo(state.cx, canvas.height);
  ctx.moveTo(0, state.cy);
  ctx.lineTo(canvas.width, state.cy);
  ctx.stroke();

  // Dibujar trayectoria
  ctx.beginPath();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
  ctx.lineWidth = 2;
  ctx.arc(state.cx, state.cy, state.r, 0, Math.PI * 2);
  ctx.stroke();

  // Actualizar ángulo
  // angle = w * t
  state.angle += state.w * deltaTime;

  // Calcular posición
  const x = state.cx + Math.cos(state.angle) * state.r;
  const y = state.cy + Math.sin(state.angle) * state.r;

  // Dibujar vector radio
  ctx.beginPath();
  ctx.strokeStyle = "#94a3b8";
  ctx.setLineDash([5, 5]);
  ctx.moveTo(state.cx, state.cy);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Dibujar objeto
  ctx.beginPath();
  ctx.fillStyle = "#38bdf8";
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#38bdf8";
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Dibujar vector velocidad (tangencial)
  // Perpendicular al radio.
  // dx/dt = -r*w*sin(angle), dy/dt = r*w*cos(angle)
  // Normalizamos para visualización
  const vScale = 40; // Longitud visual del vector
  const vx = -Math.sin(state.angle) * vScale;
  const vy = Math.cos(state.angle) * vScale;

  drawArrow(ctx, x, y, x + vx, y + vy, "#a855f7");

  requestAnimationFrame(animate);
}

function drawArrow(ctx, fromX, fromY, toX, toY, color) {
  const headLength = 10;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const angle = Math.atan2(dy, dx);

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLength * Math.cos(angle - Math.PI / 6),
    toY - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headLength * Math.cos(angle + Math.PI / 6),
    toY - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.fill();
}

// Iniciar
updateStats();
requestAnimationFrame(animate);
