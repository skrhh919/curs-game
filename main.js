const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;

const startMenu = document.getElementById("startMenu");
const pauseMenu = document.getElementById("pauseMenu");
const gameOverMenu = document.getElementById("gameOverMenu");

const startButton = document.getElementById("startButton");
const resumeButton = document.getElementById("resumeButton");
const restartButton = document.getElementById("restartButton");
const restartButton2 = document.getElementById("restartButton2");
const finalScore = document.getElementById("finalScore");

const groundY = canvas.height - 60;

let player;
let obstacles;
let score;
let gameSpeed;
let isGameRunning;
let isGameOver;
let isPaused;
let obstacleTimer;
let nextSpawnIn;

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function resetGame() {
  player = {
    x: 60,
    y: groundY - 40,
    width: 40,
    height: 40,
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -15,
    isJumping: false
  };

  obstacles = [];
  score = 0;
  gameSpeed = 6;
  obstacleTimer = 0;
  nextSpawnIn = random(90, 140);

  isGameRunning = false;
  isGameOver = false;
  isPaused = false;
}

function startGame() {
  resetGame();
  isGameRunning = true;

  startMenu.classList.add("hidden");
  pauseMenu.classList.add("hidden");
  gameOverMenu.classList.add("hidden");
}

function restartGame() {
  startGame();
}

function pauseGame() {
  if (!isGameRunning || isGameOver) return;

  isPaused = true;
  isGameRunning = false;
  pauseMenu.classList.remove("hidden");
}

function resumeGame() {
  if (isGameOver) return;

  isPaused = false;
  isGameRunning = true;
  pauseMenu.classList.add("hidden");
}

function jump() {
  if (!player.isJumping) {
    player.velocityY = player.jumpPower;
    player.isJumping = true;
  }
}

function createObstacleGroup() {
  const size = 35;
  const groupCount = random(1, 3);
  const cactusGap = 12;
  const startX = canvas.width;

  for (let i = 0; i < groupCount; i++) {
    obstacles.push({
      x: startX + i * (size + cactusGap),
      y: groundY - size,
      width: size,
      height: size,
      counted: false
    });
  }

  // Следующее появление — не фиксированное
  // Чем больше группа, тем чуть больше возможный промежуток
  if (groupCount === 1) {
    nextSpawnIn = random(80, 130);
  } else if (groupCount === 2) {
    nextSpawnIn = random(95, 145);
  } else {
    nextSpawnIn = random(110, 160);
  }
}

function updatePlayer() {
  player.velocityY += player.gravity;
  player.y += player.velocityY;

  if (player.y >= groundY - player.height) {
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.isJumping = false;
  }
}

function updateObstacles() {
  obstacleTimer++;

  if (obstacleTimer >= nextSpawnIn) {
    createObstacleGroup();
    obstacleTimer = 0;
  }

  for (let i = 0; i < obstacles.length; i++) {
    obstacles[i].x -= gameSpeed;

    if (!obstacles[i].counted && obstacles[i].x + obstacles[i].width < player.x) {
      obstacles[i].counted = true;
      score++;
      gameSpeed += 0.08; // небольшое ускорение
    }
  }

  obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > 0);
}

function checkCollision() {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];

    if (
      player.x < o.x + o.width &&
      player.x + player.width > o.x &&
      player.y < o.y + o.height &&
      player.y + player.height > o.y
    ) {
      gameOver();
    }
  }
}

function gameOver() {
  isGameRunning = false;
  isGameOver = true;
  finalScore.textContent = score;
  gameOverMenu.classList.remove("hidden");
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.strokeStyle = "#999";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPlayer() {
  ctx.fillStyle = "black";
  ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawObstacles() {
  ctx.fillStyle = "green";

  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    ctx.fillRect(o.x, o.y, o.width, o.height);
  }
}

function drawScore() {
  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText("Счёт: " + score, 20, 35);
}

function gameLoop() {
  drawBackground();
  drawPlayer();
  drawObstacles();
  drawScore();

  if (isGameRunning) {
    updatePlayer();
    updateObstacles();
    checkCollision();
  }

  requestAnimationFrame(gameLoop);
}

function handleAction() {
  if (isGameOver) return;

  if (!isGameRunning && !isPaused) {
    startGame();
    jump();
    return;
  }

  if (isGameRunning) {
    jump();
  }
}

document.addEventListener("keydown", function (e) {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    handleAction();
  }

  if (e.code === "Escape") {
    if (isGameRunning) {
      pauseGame();
    } else if (isPaused) {
      resumeGame();
    }
  }
});

canvas.addEventListener("touchstart", function (e) {
  e.preventDefault();
  handleAction();
});

canvas.addEventListener("click", function () {
  handleAction();
});

startButton.addEventListener("click", startGame);
resumeButton.addEventListener("click", resumeGame);
restartButton.addEventListener("click", restartGame);
restartButton2.addEventListener("click", restartGame);

resetGame();
gameLoop();