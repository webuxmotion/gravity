const canvas = document.getElementById("canvas");
resizeCanvas(canvas);
const ctx = canvas.getContext("2d");

// --- Simulation parameters ---
const pixelsPerMeter = 500; // scale: 1 m = 500 px
const mass = 0.5;           // kg
const gravity = 9.8;        // m/s²
const groundLevel = canvas.height - 50;

const rect = new Rect(canvas.width / 2, groundLevel - 200, 60, 20, "#444");

// Kinematics
rect.vx = 0;
rect.vy = 0;
rect.rotation = 0; // current angle in radians

let targetAngle = 0;  // desired angle from stick
let thrustGF = 500;   // grams-force (adjustable)
let lastTime = performance.now();

function updateGamepad() {
  const gamepads = navigator.getGamepads();
  if (!gamepads) return;
  const gp = gamepads[0];
  if (!gp) return;

  // Throttle
  const axisY = gp.axes[3]; // right stick vertical
  const minThrust = 200;
  const maxThrust = 1200;
  thrustGF = minThrust + ((axisY + 1) / 2) * (maxThrust - minThrust);
  thrustGF = Math.max(0, thrustGF);

  // Roll control
  const axisX = gp.axes[0]; // left stick horizontal
  const maxTilt = Math.PI / 6; // ±30°
  targetAngle = axisX * maxTilt;
}

// --- Animation loop ---
function animate(currentTime) {
  const deltaTime = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateGamepad();

  // Smoothly rotate toward targetAngle
  const angleLerpSpeed = 3.0;
  rect.rotation += (targetAngle - rect.rotation) * angleLerpSpeed * deltaTime;

  // Clamp max tilt
  const maxTilt = Math.PI / 4; // ±45°
  if (rect.rotation > maxTilt) rect.rotation = maxTilt;
  if (rect.rotation < -maxTilt) rect.rotation = -maxTilt;

  // --- Thrust force ---
  const thrustN = thrustGF * 0.00980665;
  const thrustAccel = thrustN / mass;

  // Thrust vector (relative to drone tilt)
  const ax = Math.sin(rect.rotation) * thrustAccel;
  const ay = -Math.cos(rect.rotation) * thrustAccel + gravity;

  // Convert to px/s²
  const axPx = ax * pixelsPerMeter;
  const ayPx = ay * pixelsPerMeter;

  // Update velocity with drag
  const drag = 0.98;
  rect.vx = rect.vx * drag + axPx * deltaTime;
  rect.vy = rect.vy * drag + ayPx * deltaTime;

  // Update position
  rect.x += rect.vx * deltaTime;
  rect.y += rect.vy * deltaTime;

  // Ground collision
  if (rect.y > groundLevel) {
    rect.y = groundLevel;
    rect.vy = 0;
  }

  // Keep inside canvas horizontally
  if (rect.x < 0) { rect.x = 0; rect.vx = 0; }
  if (rect.x > canvas.width) { rect.x = canvas.width; rect.vx = 0; }

  // Draw ground
  ctx.fillStyle = "#aaaaaa";
  ctx.fillRect(0, groundLevel, canvas.width, canvas.height - groundLevel);

  // Draw drone
  rect.draw(ctx);

  requestAnimationFrame(animate);
}

// --- Keyboard backup ---
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowUp") thrustGF += 5;
  if (e.code === "ArrowDown") thrustGF -= 5;
});

requestAnimationFrame(animate);