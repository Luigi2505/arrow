// ============================================================
//  SETUP
// ============================================================
function setup() {
  createCanvas(W, H);
  textFont('Courier New');
  for (let i = 0; i < 80; i++) bgStars.push({ x: random(W), y: random(H), b: random(0.3,1) });
  resetGame();
}

function resetGame() {
  player = new Player(W/2, H/2);
  enemies = []; arrows = []; particles = []; xpOrbs = [];
  wave = 0; waveTimer = 0; waveDuration = 0;
  score = 0; totalEnemiesKilled = 0; bossesKilled = [];
  selectedUpgrades = []; gameXP = 0; level = 1; xpToNext = 30;
  vertigoTimer = 0; bloodyTimer = 0; bloodyDmg = 0;
  spawnQueue = []; bossActive = false; currentBoss = null;
  waveAnnounce = 0; gameTime = 0; killsSinceRegen = 0;
  state = 'menu';
}



// ============================================================
//  GAME LOOP
// ============================================================
function drawGame() {
  gameTime++;

  // BG
  if (vertigoTimer > 0) {
    vertigoTimer--;
    background(20, 40, 15);
    drawingContext.filter = `blur(${map(vertigoTimer,0,300,0,4)}px) saturate(200%) hue-rotate(${sin(gameTime*0.2)*20}deg)`;
    drawBgGame();
    drawingContext.filter = 'none';
  } else {
    background(12, 18, 10);
    drawBgGame();
  }

  // Wave system
  handleWaves();

  // Update & draw
  updateArrows();
  updateEnemies();
  updatePlayer();
  updateXPOrbs();
  updateParticles();

  // Bleeding damage
  if (bloodyTimer > 0) {
    bloodyTimer--;
    if (bloodyTimer % 20 === 0) {
      player.hp -= bloodyDmg;
      spawnParticles(player.x, player.y, '#ff0000', 5, 1);
    }
  }

  drawArrows();
  drawEnemies();
  drawPlayer();
  drawXPOrbs();
  drawParticles();
  drawHUD();
  if (waveAnnounce > 0) { drawWaveAnnounce(); waveAnnounce--; }

  // Death check
  if (player.hp <= 0) { state = 'gameover'; }
}

function drawBgGame() {
  drawBgStars();
  // Grid floor
  stroke(30, 50, 25, 60); strokeWeight(1);
  for (let x = 0; x < W; x += 40) line(x, 0, x, H);
  for (let y = 0; y < H; y += 40) line(0, y, W, y);
  noStroke();
  // Border
  stroke('#5dfc3a'); strokeWeight(2); noFill();
  rect(2, 2, W-4, H-4);
  noStroke();
}

function drawBgStars() {
  noStroke();
  for (let s of bgStars) {
    let b = s.b * (0.7 + 0.3 * sin(frameCount * 0.02 + s.x));
    fill(80, 120, 60, b * 180);
    ellipse(s.x, s.y, 2, 2);
  }
}

// ============================================================
//  INPUT
// ============================================================
let keys = {};
function keyPressed() {
  keys[key] = true;
  if (state === 'upgrade') {
    if (key === '1' && upgradeOptions[0]) selectUpgrade(0);
    if (key === '2' && upgradeOptions[1]) selectUpgrade(1);
    if (key === '3' && upgradeOptions[2]) selectUpgrade(2);
  }
}
function keyReleased() { keys[key] = false; }


function mousePressed() {
  if (state === 'menu') {
    let bx=W/2, by=H/2+110, bw=180, bh=46;
    if (abs(mouseX-bx)<bw/2 && abs(mouseY-by)<bh/2) {
      state = 'playing';
      startWave(0);
    }
  }
  if (state === 'gameover') {
    let bx=W/2, by=H/2+100, bw=200, bh=46;
    if (abs(mouseX-bx)<bw/2 && abs(mouseY-by)<bh/2) {
      resetGame();
      state = 'playing';
      startWave(0);
    }
  }
  if (state === 'victory') {
    let bx=W/2, by=H-60, bw=200, bh=46;
    if (abs(mouseX-bx)<bw/2 && abs(mouseY-by)<bh/2) {
      resetGame();
    }
  }
  if (state === 'upgrade') {
    let panelW=220, panelH=280, gap=20;
    let totalW=upgradeOptions.length*panelW+(upgradeOptions.length-1)*gap;
    let startX=W/2-totalW/2;
    for (let i=0; i<upgradeOptions.length; i++) {
      let px=startX+i*(panelW+gap), py=H/2-panelH/2;
      if (mouseX>px&&mouseX<px+panelW&&mouseY>py&&mouseY<py+panelH) {
        selectUpgrade(i);
        break;
      }
    }
  }
}