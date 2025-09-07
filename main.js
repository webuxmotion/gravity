const canvas = document.getElementById("canvas");
resizeCanvas(canvas);
const ctx = canvas.getContext("2d");

// --- Simulation parameters ---
const pixelsPerMeter = 500; // scale: 1 m = 500 px
const mass = 0.5; // kg
const gravity = 9.8; // m/s²
const groundLevel = canvas.height - 50;

const rect = new Rect(canvas.width / 2, groundLevel - 200, 60, 20, "#444");

let thrustGF = 500; // grams-force (adjustable)
let lastTime = performance.now();

function updateGamepad() {
  const gamepads = navigator.getGamepads();
  if (!gamepads) return;

  const gp = gamepads[0]; // first connected gamepad
  if (!gp) return;

  // Example: use left stick vertical axis (usually axes[1]) to control thrust
  // Up = -1, Down = 1
  const axisY = gp.axes[3];

  const minThrust = 460;
  const maxThrust = 800;

  // Scale axisY to thrust
  thrustGF = minThrust + ((axisY + 1) / 2) * (maxThrust - minThrust);

  // Prevent negative thrust
  thrustGF = Math.max(0, thrustGF);
}

// --- Animation loop ---
function animate(currentTime) {
  const deltaTime = (currentTime - lastTime) / 1000; // seconds
  lastTime = currentTime;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateGamepad();

  // Draw ground
  ctx.fillStyle = "#aaaaaa";
  ctx.fillRect(0, groundLevel, canvas.width, canvas.height - groundLevel);

  // Convert thrust to Newtons
  const thrustN = thrustGF * 0.00980665;
  const weightN = mass * gravity;

  // Net acceleration (m/s²), positive = upward
  const aNet = (thrustN - weightN) / mass;

  // Convert to pixels per second²
  const speedPxPerS = aNet * pixelsPerMeter;

  // Update position
  rect.y -= speedPxPerS * deltaTime; // subtract because y increases downwards

  // Clamp to ground and top
  if (rect.y > groundLevel) rect.y = groundLevel;
  if (rect.y < 0) rect.y = 0;

  // Draw rectangle
  rect.draw(ctx);

  requestAnimationFrame(animate);
}

// --- Keyboard controls for thrust ---
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowUp") thrustGF += 5;
  if (e.code === "ArrowDown") thrustGF -= 5;
  thrustGF = Math.max(0, thrustGF);
});

requestAnimationFrame(animate);
