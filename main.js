const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

const counter = document.getElementById("counter");
const scoreText = document.getElementById("score");
const highScoreText = document.getElementById("highscore");
const gameOver = document.getElementById("gameOver");

let balls = [];
let ballCount = 25;
let score = 0;

let highScore = localStorage.getItem("bbHighScore") || 0;
highScoreText.textContent = `High Score: ${highScore}`;

function random(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function randomRGB() {
  return `rgb(${random(0,255)},${random(0,255)},${random(0,255)})`;
}

class Shape {
  constructor(x, y, velX, velY) {
    this.x = x;
    this.y = y;
    this.velX = velX;
    this.velY = velY;
  }
}

class Ball extends Shape {
  constructor(x, y, velX, velY, color, size) {
    super(x, y, velX, velY);

    this.color = color;
    this.size = size;
    this.exists = true;
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.fill();
  }

  update() {
    if ((this.x + this.size) >= width) this.velX = -this.velX;
    if ((this.x - this.size) <= 0) this.velX = -this.velX;

    if ((this.y + this.size) >= height) this.velY = -this.velY;
    if ((this.y - this.size) <= 0) this.velY = -this.velY;

    this.x += this.velX;
    this.y += this.velY;
  }

  collisionDetect() {
    for (const ball of balls) {
      if (!(this === ball) && ball.exists) {
        const dx = this.x - ball.x;
        const dy = this.y - ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.size + ball.size) {
          ball.color = this.color = randomRGB();
        }
      }
    }
  }
}

class EvilCircle extends Shape {
  constructor(x, y) {
    super(x, y, 20, 20);

    this.color = "white";
    this.size = 15;

    window.addEventListener("keydown", (e) => {
      switch (e.key.toLowerCase()) {
        case "a":
          this.x -= this.velX;
          break;
        case "d":
          this.x += this.velX;
          break;
        case "w":
          this.y -= this.velY;
          break;
        case "s":
          this.y += this.velY;
          break;
      }
    });
  }

  draw() {
    ctx.beginPath();
    ctx.lineWidth = 4;
    ctx.strokeStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.stroke();
  }

  checkBounds() {
    if (this.x + this.size >= width) this.x = width - this.size;
    if (this.x - this.size <= 0) this.x = this.size;
    if (this.y + this.size >= height) this.y = height - this.size;
    if (this.y - this.size <= 0) this.y = this.size;
  }

  collisionDetect() {
    for (const ball of balls) {
      if (ball.exists) {
        const dx = this.x - ball.x;
        const dy = this.y - ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.size + ball.size) {
          ball.exists = false;

          ballCount--;
          score++;

          counter.textContent = `Balls Left: ${ballCount}`;
          scoreText.textContent = `Score: ${score}`;

          if (score > highScore) {
            highScore = score;
            localStorage.setItem("bbHighScore", highScore);
            highScoreText.textContent =
              `High Score: ${highScore}`;
          }
        }
      }
    }
  }
}

while (balls.length < ballCount) {
  const size = random(10, 20);

  balls.push(
    new Ball(
      random(size, width - size),
      random(size, height - size),
      random(-7, 7),
      random(-7, 7),
      randomRGB(),
      size
    )
  );
}

counter.textContent = `Balls Left: ${ballCount}`;

const evilCircle = new EvilCircle(width / 2, height / 2);

function spawnBall() {
  const size = random(10, 20);

  balls.push(
    new Ball(
      random(size, width - size),
      random(size, height - size),
      random(-7, 7),
      random(-7, 7),
      randomRGB(),
      size
    )
  );

  ballCount++;
  counter.textContent = `Balls Left: ${ballCount}`;
}

setInterval(spawnBall, 5000);

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") {
    location.reload();
  }
});

let hue = 0;

function loop() {
  hue += 0.3;

  ctx.fillStyle = `hsla(${hue},100%,5%,0.25)`;
  ctx.fillRect(0, 0, width, height);

  for (const ball of balls) {
    if (ball.exists) {
      ball.draw();
      ball.update();
      ball.collisionDetect();
    }
  }

  evilCircle.draw();
  evilCircle.checkBounds();
  evilCircle.collisionDetect();

  if (ballCount === 0) {
    gameOver.style.display = "block";
  }

  requestAnimationFrame(loop);
}

loop();

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});