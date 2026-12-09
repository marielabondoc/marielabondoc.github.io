
let model;
let items = [];
let dragging = null;
let offsetX = 0, offsetY = 0;
let colorPicker;
let startScreenImg;
let gameState = "start";
let gameBackground; 
let bgMusic;
let musicPlaying = false;

// CANVAS SETTINGS
const CANVAS = { w: 1200, h: 800};

// MODEL SETTINGS
const MODEL = {
  file: "Asset9.png",
  x: 175,
  y: 440
};

// SHOW TARGET CIRCLES WHILE POSITIONING
const SHOW_TARGETS = false;

// CLOTHING SETTINGS
// x/y = starting position
// w/h = image dimensions (null = original size)
// targetX/targetY = individual snap position
// radius = snap distance

const ITEM_CONFIG = [
  // TOPS
  {
    file: "Asset1.png", type: "top",
    x: 490, y: 220, w: null, h: null,
    targetX: 190, targetY: 418, radius: 125
  },
  {
    file: "Asset2.png", type: "top",
    x: 680, y: 220, w: null, h: null,
    targetX: 190, targetY: 418, radius: 125
  },
  {
    file: "Asset3.png", type: "top",
    x: 870, y: 220, w: 300, h: null,
    targetX: 182, targetY: 427, radius: 125
  },
  {
    file: "Asset8.png", type: "top",
    x: 1060, y: 220, w: null, h: null,
    targetX: 190, targetY: 418, radius: 125
  },

  // BOTTOMS
  {
    file: "Asset4.png", type: "bottom",
    x: 490, y: 655, w: null, h: null,
    targetX: 175, targetY: 555, radius: 160
  },
  {
    file: "Asset5.png", type: "bottom",
    x: 680, y: 665, w: null, h: null,
    targetX: 175, targetY: 555, radius: 160
  },
  {
    file: "Asset6.png", type: "bottom",
    x: 870, y: 665, w: null, h: null,
    targetX: 179, targetY: 625, radius: 160
  },
  {
    file: "Asset7.png", type: "bottom",
    x: 1060, y: 665, w: null, h: null,
    targetX: 175, targetY: 645, radius: 160
  }
];

function preload() {
  bgMusic = loadSound('./Showcase.mp3');
 gameBackground = loadImage("backgroundcopy.jpg");
  model = loadImage(MODEL.file);
  
  startScreenImg = loadImage("Asset11.png");

  items = ITEM_CONFIG.map(item => ({
    ...item,
    img: loadImage(item.file),
    homeX: item.x,
    homeY: item.y,
    placed: false
  }));
}

function startScreen() {
  imageMode(CORNER);
  image(startScreenImg, 0, 0, CANVAS.w, CANVAS.h);

  // Switch back to CENTER for the clothing
  imageMode(CENTER);
}

function setup() {
  createCanvas(CANVAS.w, CANVAS.h);
  imageMode(CENTER);

  for (let item of items) {
    item.w ??= item.img.width;
    item.h ??= item.img.height;
  }

  colorPicker = createColorPicker("#ffffff");
  colorPicker.position(10, 10);
}

function draw() {
  if (gameState === "start") {
    startScreen();
    return;
  }
    // BACKGROUND IMAGE
  imageMode(CORNER);
  image(gameBackground, 0, 0, CANVAS.w, CANVAS.h);
  imageMode(CENTER);

  // MODEL
  tint(colorPicker.color());
  image(model, MODEL.x, MODEL.y);
  noTint();

  // LABELS
  fill(40);
  textAlign(CENTER);
  textSize(22);
  text("TOPS", 775, 85);
  text("BOTTOMS", 775, 470);

  // OPTIONAL TARGET VISUALIZATION
  if (SHOW_TARGETS) drawTargets();

  // DRAW CLOTHING
  drawGroup("bottom");
  drawGroup("top");

  // INSTRUCTIONS
  textSize(15);
  text("Drag clothing onto the model!", 780, 815);

  // RESET BUTTON
  fill(255);
  rect(1080, 15, 115, 45, 8);
  fill(30);
  textSize(16);
  text("RESET", 1137, 44);
}

// DRAW CLOTHING BY CATEGORY
function drawGroup(type) {
  for (let item of items) {
    if (item.type === type && item !== dragging) {
      image(item.img, item.x, item.y, item.w, item.h);
    }
  }

  if (dragging && dragging.type === type) {
    image(dragging.img, dragging.x, dragging.y,
      dragging.w, dragging.h);
  }
}

// SHOW EACH ITEM'S TARGET
function drawTargets() {
  noFill();
  stroke(255, 0, 0);
  strokeWeight(2);

  for (let item of items) {
    ellipse(item.targetX, item.targetY, item.radius * 2);
  }

  noStroke();
}

// PICK UP CLOTHING
function mousePressed() {
    if (!musicPlaying) {
    bgMusic.loop();
    bgMusic.setVolume(0.3);
    musicPlaying = true;
}
  if (gameState === "start") {
    gameState = "game";
    return;
  }
  // RESET BUTTON
  if (mouseX > 1080 && mouseX < 1195 &&
      mouseY > 15 && mouseY < 60) {
    resetGame();
    return;
  }

  // CHECK WHICH ITEM WAS CLICKED
  for (let i = items.length - 1; i >= 0; i--) {
    let item = items[i];

    if (
      mouseX > item.x - item.w / 2 &&
      mouseX < item.x + item.w / 2 &&
      mouseY > item.y - item.h / 2 &&
      mouseY < item.y + item.h / 2
    ) {
      dragging = item;
      offsetX = item.x - mouseX;
      offsetY = item.y - mouseY;
      item.placed = false;
      break;
    }
  }
}

// MOVE CLOTHING
function mouseDragged() {
  if (dragging) {
    dragging.x = mouseX + offsetX;
    dragging.y = mouseY + offsetY;
  }
}

// DROP CLOTHING
function mouseReleased() {
  if (!dragging) return;

  if (
    dist(
      dragging.x, dragging.y,
      dragging.targetX, dragging.targetY
    ) < dragging.radius
  ) {

    // RETURN PREVIOUS ITEM OF SAME CATEGORY
    for (let item of items) {
      if (
        item.type === dragging.type &&
        item !== dragging &&
        item.placed
      ) {
        item.x = item.homeX;
        item.y = item.homeY;
        item.placed = false;
      }
    }

    // SNAP ITEM INTO PLACE
    dragging.x = dragging.targetX;
    dragging.y = dragging.targetY;
    dragging.placed = true;
  }

  dragging = null;
}

// RESET GAME
function resetGame() {
  for (let item of items) {
    item.x = item.homeX;
    item.y = item.homeY;
    item.placed = false;
  }

  dragging = null;
}
