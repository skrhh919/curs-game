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

// Изображения динозавра
const dinoRun1 = new Image();
dinoRun1.src = "img/dino-run-1.png";

const dinoRun2 = new Image();
dinoRun2.src = "img/dino-run-2.png";

const dinoJump = new Image();
dinoJump.src = "img/dino-jump.png";

// Остальные изображения
const cactusImage = new Image();
cactusImage.src = "img/cactus.webp";

const cloudImage = new Image();
cloudImage.src = "img/cloud.png";

function imageReady(img) {
  return img.complete && img.naturalWidth > 0;
}

let player;
let obstacles;
let clouds;
let score;
let gameSpeed;
let isGameRunning;
let isGameOver;
let isPaused;
let obstacleTimer;
let nextSpawnIn;
let cloudTimer;
let nextCloudSpawnIn;

// Для анимации бега
let animationTimer;
let currentRunFrame;

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function resetGame() {
  player = {
    x: 60,
    y: groundY - 65,
    width: 65,
    height: 65,
    velocityY: 0,
    gravity: 0.7,
    jumpPower: -15,
    isJumping: false
  };

  obstacles = [];
  clouds = [];
  score = 0;
  gameSpeed = 6;

  obstacleTimer = 0;
  nextSpawnIn = random(80, 130);

  isGameRunning = false;
  isGameOver = false;
  isPaused = false;

  animationTimer = 0;
  currentRunFrame = 1;

  // Стартовые облака
  for (let i = 0; i < 4; i++) {
    clouds.push({
      x: 80 + i * 180,
      y: random(30, 130),
      width: random(70, 110),
      height: random(35, 55),
      speed: random(1, 2)
    });
  }

  cloudTimer = 0;
  nextCloudSpawnIn = random(140, 220);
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
  const size = 40;
  const groupCount = random(1, 3);
  const cactusGap = 6;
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

  if (groupCount === 1) {
    nextSpawnIn = random(80, 130);
  } else if (groupCount === 2) {
    nextSpawnIn = random(95, 145);
  } else {
    nextSpawnIn = random(110, 160);
  }
}

function createCloud() {
  clouds.push({
    x: canvas.width,
    y: random(30, 130),
    width: random(70, 110),
    height: random(35, 55),
    speed: random(1, 2)
  });

  nextCloudSpawnIn = random(100, 180);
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

function updateRunAnimation() {
  if (player.isJumping) return;

  animationTimer++;

  if (animationTimer >= 8) {
    if (currentRunFrame === 1) {
      currentRunFrame = 2;
    } else {
      currentRunFrame = 1;
    }

    animationTimer = 0;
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
      gameSpeed += 0.08;
    }
  }

  obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > 0);
}

function updateClouds() {
  cloudTimer++;

  if (cloudTimer >= nextCloudSpawnIn) {
    createCloud();
    cloudTimer = 0;
  }

  for (let i = 0; i < clouds.length; i++) {
    clouds[i].x -= clouds[i].speed;
  }

  clouds = clouds.filter(cloud => cloud.x + cloud.width > 0);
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

function drawClouds() {
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];

    if (imageReady(cloudImage)) {
      ctx.drawImage(cloudImage, c.x, c.y, c.width, c.height);
    }
  }
}

function drawPlayer() {
  let currentImage;

  if (player.isJumping) {
    currentImage = dinoJump;
  } else {
    currentImage = currentRunFrame === 1 ? dinoRun1 : dinoRun2;
  }

  if (imageReady(currentImage)) {
    ctx.drawImage(currentImage, player.x, player.y, player.width, player.height);
  } else {
    ctx.fillStyle = "black";
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }
}

function drawObstacles() {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];

    if (imageReady(cactusImage)) {
      ctx.drawImage(cactusImage, o.x, o.y, o.width, o.height);
    } else {
      ctx.fillStyle = "green";
      ctx.fillRect(o.x, o.y, o.width, o.height);
    }
  }
}

function drawScore() {
  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText("Счёт: " + score, 20, 35);
}

function gameLoop() {
  drawBackground();
  drawClouds();
  drawPlayer();
  drawObstacles();
  drawScore();

  if (isGameRunning) {
    updatePlayer();
    updateRunAnimation();
    updateObstacles();
    updateClouds();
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
