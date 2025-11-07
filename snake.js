const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 400;

const GRID_SIZE = 20;

let gameState = {
  snakeBody: [
    { x: 1, y: 0 }, // Head
    { x: 0, y: 0 }, // Body segment, tail
  ],
  direction: { dx: 1, dy: 0 },
  nextDirection: { dx: 1, dy: 0 },
  food: { x: 5, y: 5 },
  score: 0,
  isGameOver: false,
};

let lastTime = 0;
const FPS = 5;
const Frame_Time = 1000 / FPS;

const CELL_COUNT = canvas.width / GRID_SIZE; // assuming square canvas

function draw() {
  // Clear the Canvas (always the first step)
  ctx.fillStyle = "#1a1f26";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // draw food
  ctx.fillStyle = "#ff5c5c";

  // convert grid position to pixel position
  ctx.fillRect(
    gameState.food.x * GRID_SIZE,
    gameState.food.y * GRID_SIZE,
    GRID_SIZE,
    GRID_SIZE
  );

  // draw snake
  gameState.snakeBody.forEach((seg, index) => {
    if (index === 0) {
      ctx.fillStyle = "#4aed68"; // head color
    } else {
      ctx.fillStyle = "#2c8f42"; // body color
    }

    ctx.fillRect(seg.x * GRID_SIZE, seg.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
  });

  // draw score
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${gameState.score}`, 10, 20);

  if (gameState.isGameOver) {
    drawGameOver();
  }
}

function handleKeyPress(event) {
  if (gameState.isGameOver) return;

  const currentDx = gameState.direction.dx;
  const currentDy = gameState.direction.dy;

  let newDx = currentDx;
  let newDy = currentDy;

  switch (event.key) {
    case "ArrowUp":
    case "w":
      if (currentDy === 1) return; // curerently moving down
      newDx = 0;
      newDy = -1;
      break;

    case "ArrowDown":
    case "s":
      if (currentDy === -1) return; // currently moving up
      newDx = 0;
      newDy = 1;
      break;

    case "ArrowLeft":
    case "a":
      if (currentDx === 1) return; // currently moving right
      newDx = -1;
      newDy = 0;
      break;

    case "ArrowRight":
    case "d":
      if (currentDx === -1) return; // currently moving left
      newDx = 1;
      newDy = 0;
      break;

    default:
      return; // ignore other keys
  }

  gameState.nextDirection = { dx: newDx, dy: newDy };
}

document.addEventListener("keydown", handleKeyPress);

function update() {
  // update direction
  gameState.direction = gameState.nextDirection;

  // head position
  const currentHead = gameState.snakeBody[0];

  // new head position
  const newHead = {
    x: currentHead.x + gameState.direction.dx,
    y: currentHead.y + gameState.direction.dy,
  };

  checkCollisions(newHead);
  if (gameState.isGameOver) return;

  gameState.snakeBody.unshift(newHead);

  const hasEatenFood =
    newHead.x === gameState.food.x && newHead.y === gameState.food.y;

  if (hasEatenFood) {
    gameState.score += 10;

    placeFood();
  } else {
    gameState.snakeBody.pop();
  }
}

function placeFood() {
  let newFoodPostion;
  let isOnSnake;

  do {
    newFoodPostion = {
      x: Math.floor(Math.random() * CELL_COUNT),
      y: Math.floor(Math.random() * CELL_COUNT),
    };

    isOnSnake = gameState.snakeBody.some(
      (seg) => seg.x === newFoodPostion.x && seg.y === newFoodPostion.y
    );
  } while (isOnSnake);

  gameState.food = newFoodPostion;
}

function gameLoop(currentTime) {
  if (gameState.isGameOver) return;

  const delta = currentTime - lastTime;
  if (delta > Frame_Time) {
    lastTime = currentTime - (delta % Frame_Time);
    update();
  }

  draw();

  requestAnimationFrame(gameLoop);
}

function checkCollisions(newHead) {
  const hitWall =
    newHead.x < 0 ||
    newHead.x >= CELL_COUNT ||
    newHead.y < 0 ||
    newHead.y >= CELL_COUNT;

  if (hitWall) {
    gameState.isGameOver = true;
    return;
  }

  for (let i = 1; i < gameState.snakeBody.length; i++) {
    const seg = gameState.snakeBody[i];
    if (newHead.x === seg.x && newHead.y === seg.y) {
      gameState.isGameOver = true;
      return;
    }
  }
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "40px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 20);
  ctx.font = "20px Arial";
  ctx.fillText(
    `Final Score: ${gameState.score}`,
    canvas.width / 2,
    canvas.height / 2 + 20
  );

  // reset button
  ctx.fillStyle = "#4aed68";
  ctx.fillRect(canvas.width / 2 - 50, canvas.height / 2 + 40, 100, 30);
  ctx.fillStyle = "#000000";
  ctx.fillText("Restart", canvas.width / 2, canvas.height / 2 + 62);
  canvas.addEventListener("click", handleCanvasClick);
}

function handleCanvasClick(event) {
  const rect = canvas.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const clickY = event.clientY - rect.top;
  if (
    clickX >= canvas.width / 2 - 50 &&
    clickX <= canvas.width / 2 + 50 &&
    clickY >= canvas.height / 2 + 40 &&
    clickY <= canvas.height / 2 + 70
  ) {
    canvas.removeEventListener("click", handleCanvasClick);
    resetGame();
  }
}

function resetGame() {
  gameState = {
    snakeBody: [
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ],
    direction: { dx: 1, dy: 0 },
    nextDirection: { dx: 1, dy: 0 },
    food: { x: 5, y: 5 },
    score: 0,
    isGameOver: false,
  };
  placeFood();
  lastTime = 0;
  requestAnimationFrame(gameLoop);
}

window.onload = () => {
  requestAnimationFrame(gameLoop);
};
