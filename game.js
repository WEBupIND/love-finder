const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 1280; // 16:10 ratio
canvas.height = 800;

// Load images
const images = {};
const imageSources = {
  balloon: "assets/balloon.png",
  heart: "assets/heart.png",
  corridor: "assets/corridor.png",
  orb: "assets/orb.png",
  reward: "assets/reward.png",
  pennywise: "assets/pennywise.png",
  note: "assets/note.png"
};

for (let key in imageSources) {
  images[key] = new Image();
  images[key].src = imageSources[key];
}

// Load sounds (all .wav)
const sounds = {
  love: new Audio("assets/love.wav"),
  scary: new Audio("assets/scary.wav"),
  piano: new Audio("assets/piano.wav"),
  balloon: new Audio("assets/balloon.wav")
};

// Loop love sound until jumpscare
sounds.love.loop = true;

// Game states
let state = "start";
let balloons = [];
let caught = 0;
let startTime = null;

// Setup balloons
function initBalloons() {
  balloons = [];
  for (let i = 0; i < 4; i++) {
    balloons.push({ x: 200 + i * 200, y: canvas.height + i * 100 });
  }
}

// Draw text helper
function drawText(text, y, color = "white", font = "48px Arial", center = true) {
  ctx.fillStyle = color;
  ctx.font = font;
  if (center) {
    const width = ctx.measureText(text).width;
    ctx.fillText(text, (canvas.width - width) / 2, y);
  } else {
    ctx.fillText(text, 50, y);
  }
}

// Main loop
function gameLoop(timestamp) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state === "start") {
    drawText("Are you in search of love, cutie pie?", canvas.height / 2, "pink");
    drawText("Press Y for Yes", canvas.height / 2 + 60, "white");
  }

  else if (state === "balloons") {
    drawText("Here is your chance to find her,", 80);
    drawText("Catch them all!", 150);
    balloons.forEach(b => {
      ctx.drawImage(images.balloon, b.x, b.y, 80, 100);
      b.y -= 2;
    });
  }

  else if (state === "heart") {
    drawText("Love is close...", 100, "red");
    ctx.drawImage(images.heart, canvas.width/2 - 100, canvas.height/2 - 100, 200, 200);
  }

  else if (state === "corridor") {
    ctx.drawImage(images.corridor, 0, 0, canvas.width, canvas.height);
    drawText("Follow the path to your destiny...", 100);
    ctx.drawImage(images.orb, canvas.width/2 - 40, canvas.height/2, 80, 80);
  }

  else if (state === "reward") {
    ctx.drawImage(images.reward, canvas.width/2 - 200, canvas.height/2 - 100, 400, 200);
    // Claim button
    ctx.fillStyle = "red";
    ctx.fillRect(canvas.width/2 - 100, canvas.height/2 + 150, 200, 60);
    drawText("Claim It", canvas.height/2 + 190, "white");
  }

  else if (state === "pennywise") {
    if (!startTime) startTime = timestamp;
    let elapsed = timestamp - startTime;
    if (elapsed < 2000) {
      let offsetX = Math.random() * 50 - 25;
      let offsetY = Math.random() * 50 - 25;
      ctx.drawImage(images.pennywise, offsetX, offsetY, canvas.width, canvas.height);
    } else {
      sounds.scary.pause();
      state = "note";
      startTime = timestamp;
      sounds.piano.play();
    }
  }

  else if (state === "note") {
    ctx.drawImage(images.note, canvas.width/2 - 200, canvas.height/2 - 100, 400, 200);
    if (!startTime) startTime = timestamp;
    if (timestamp - startTime > 3000) {
      sounds.piano.pause();
      state = "end";
    }
  }

  else if (state === "end") {
    drawText("See you in your dreams, cutie pie", canvas.height/2, "red", "64px Times New Roman");
  }

  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// Input handling
document.addEventListener("keydown", e => {
  if (state === "start" && e.key.toLowerCase() === "y") {
    sounds.love.play();   // start looping love sound
    initBalloons();
    state = "balloons";
  }
});

canvas.addEventListener("click", e => {
  const mx = e.offsetX, my = e.offsetY;

  if (state === "balloons") {
    balloons = balloons.filter(b => {
      if (mx >= b.x && mx <= b.x+80 && my >= b.y && my <= b.y+100) {
        caught++;
        sounds.balloon.currentTime = 0;
        sounds.balloon.play();   // play balloon pop sound
        return false;            // remove balloon
      }
      return true;
    });
    if (caught >= 4) {
      state = "heart";
    }
  }

  else if (state === "heart") {
    state = "corridor";
  }

  else if (state === "corridor") {
    state = "reward";
  }

  else if (state === "reward") {
    if (mx >= canvas.width/2 - 100 && mx <= canvas.width/2 + 100 &&
        my >= canvas.height/2 + 150 && my <= canvas.height/2 + 210) {
      sounds.love.pause();   // stop love sound at jumpscare
      sounds.love.currentTime = 0;
      state = "pennywise";
      startTime = null;
      sounds.scary.play();
    }
  }
});