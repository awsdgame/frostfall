const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = {
  x: 180,
  y: 500,
  width: 20,
  height: 20,
  dx: 0,
  dy: 0,
  speed: 4,
  jumpPower: -10,
  onGround: false
};

let snowflakes = [];
let platforms = [];
let gameOver = false;
let snowHeight = canvas.height; // starts at bottom, rises over time

// Controls
const keys = {};
document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

// Reset game
document.getElementById("resetBtn").addEventListener("click", resetGame);

function resetGame() {
  player.x = 180;
  player.y = 500;
  player.dy = 0;
  gameOver = false;
  snowHeight = canvas.height;
  snowflakes = [];
  createPlatforms();
}

// Create starting platforms
function createPlatforms() {
  platforms = [];
  let y = 550;
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * (canvas.width - 80);
    platforms.push({ x, y, width: 80, height: 10 });
    y -= 80;
  }
}
createPlatforms();

// Snowfall
function spawnSnowflake() {
  const x = Math.random() * canvas.width;
  snowflakes.push({ x, y: -10, size: 2 + Math.random() * 3 });
}
setInterval(spawnSnowflake, 100);

// Update
function update() {
  if (gameOver) return;

  // Move player
  if (keys["ArrowLeft"]) player.dx = -player.speed;
  else if (keys["ArrowRight"]) player.dx = player.speed;
  else player.dx = 0;

  if (keys["Space"] && player.onGround) {
    player.dy = player.jumpPower;
    player.onGround = false;
  }

  player.dy += 0.5; // gravity
  player.x += player.dx;
  player.y += player.dy;

  // Boundaries
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

  // Collision with platforms
  player.onGround = false;
  platforms.forEach(p => {
    if (
      player.x < p.x + p.width &&
      player.x + player.width > p.x &&
      player.y + player.height < p.y + 10 &&
      player.y + player.height > p.y &&
      player.dy >= 0
    ) {
      player.y = p.y - player.height;
      player.dy = 0;
      player.onGround = true;
    }
  });

  // Scroll platforms upwards as player climbs
  if (player.y < canvas.height / 2) {
    const delta = canvas.height / 2 - player.y;
    player.y = canvas.height / 2;
    platforms.forEach(p => p.y += delta);
    snowHeight += delta; // snow rises with scroll
  }

  // Recycle platforms
  platforms = platforms.filter(p => p.y < canvas.height);
  while (platforms.length < 8) {
    const topY = Math.min(...platforms.map(p => p.y));
    const x = Math.random() * (canvas.width - 80);
    platforms.push({ x, y: topY - 80, width: 80, height: 10 });
  }

  // Move snowflakes
  snowflakes.forEach(s => s.y += 2);
  snowflakes = snowflakes.filter(s => s.y < canvas.height);

  // Snow rising
  setTimeout(() => {
snowHeight -= 0.2;

  }, 5000); // snow rises slowly over time
  
  // Game over check
  if (player.y + player.height > snowHeight) {
    gameOver = true;
    alert("You were buried by the snow! ❄️");
  }

  draw();
  requestAnimationFrame(update);
}

// Draw
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Snow rising
  ctx.fillStyle = "white";
  ctx.fillRect(0, snowHeight, canvas.width, canvas.height - snowHeight);

  // Snowflakes
  ctx.fillStyle = "white";
  snowflakes.forEach(s => {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Platforms
  ctx.fillStyle = "#0f0";
  platforms.forEach(p => {
    ctx.fillRect(p.x, p.y, p.width, p.height);
  });

  // Player
  ctx.fillStyle = "#ff0";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "30px Arial";
    ctx.fillText("Game Over", canvas.width / 2 - 70, canvas.height / 2);
  }
}

update();
