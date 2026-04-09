// ============================================================
//  WAVES
// ============================================================
const WAVE_CONFIGS = [
  { enemies: 20, spawnRate: 120, bossId: 'damien',  bossWave: true,  duration: 1800 },
  { enemies: 35, spawnRate: 90,  bossId: 'malcolm', bossWave: true,  duration: 2100 },
  { enemies: 50, spawnRate: 75,  bossId: 'ras',     bossWave: true,  duration: 2400 },
  { enemies: 65, spawnRate: 60,  bossId: 'count',   bossWave: true,  duration: 2700 },
  { enemies: 80, spawnRate: 45,  bossId: 'slade',   bossWave: true,  duration: 3000 },
];

let waveEnemyCount = 0, waveSpawnTimer = 0, waveEnemiesToSpawn = 0, bossSpawned = false;

function handleWaves() {
  if (state !== 'playing') return;
  if (bossActive) { waveTimer = 0; return; }

  waveTimer++;
  waveSpawnTimer++;

  const cfg = WAVE_CONFIGS[wave] || WAVE_CONFIGS[4];

  // Spawn regular enemies
  if (waveEnemiesToSpawn > 0 && waveSpawnTimer >= cfg.spawnRate) {
    spawnEnemy();
    waveEnemiesToSpawn--;
    waveSpawnTimer = 0;
  }

  // Spawn boss at halfway point when enemies are mostly gone
  if (!bossSpawned && waveEnemiesToSpawn === 0 && enemies.length < 3 && waveEnemyCount >= cfg.enemies) {
    spawnBoss(cfg.bossId);
    bossSpawned = true;
    bossActive = true;
  }
}

function startWave(n) {
  wave = n;
  const cfg = WAVE_CONFIGS[n];
  waveEnemyCount = 0; waveSpawnTimer = 0; bossSpawned = false;
  waveEnemiesToSpawn = cfg.enemies;
  bossActive = false; currentBoss = null;
  waveAnnounce = 180;
  enemies = [];
}

function onBossDefeated(bossName) {
  bossesKilled.push(bossName);
  bossActive = false; currentBoss = null;
  if (wave < 4) {
    setTimeout(() => { if (state === 'playing') startWave(wave + 1); }, 1500);
  } else {
    setTimeout(() => { state = 'victory'; }, 2000);
  }
}

// ============================================================
//  ENEMY SPAWN
// ============================================================
function spawnEnemy() {
  let side = floor(random(4));
  let x, y;
  if (side === 0) { x = random(W); y = -20; }
  else if (side === 1) { x = W+20; y = random(H); }
  else if (side === 2) { x = random(W); y = H+20; }
  else { x = -20; y = random(H); }

  let type = random(['grunt','archer','charger']);
  if (wave >= 2 && random() < 0.2) type = 'tank';
  enemies.push(new Enemy(x, y, type, wave));
  waveEnemyCount++;
}





// ============================================================
//  XP & LEVELING
// ============================================================
function spawnXPOrb(x, y, amt) {
  xpOrbs.push({ x, y, amt, vx: random(-2,2), vy: random(-2,2), life: 200 });
}

function updateXPOrbs() {
  for (let o of xpOrbs) {
    o.life--;
    let dx = player.x - o.x, dy = player.y - o.y;
    let d = sqrt(dx*dx + dy*dy);
    if (d < 60) {
      o.x += (dx/d) * 5;
      o.y += (dy/d) * 5;
    } else {
      o.vx *= 0.95; o.vy *= 0.95;
      o.x += o.vx; o.y += o.vy;
    }
    if (d < 18) {
      gameXP += o.amt;
      checkLevelUp();
      o.life = 0;
    }
  }
  xpOrbs = xpOrbs.filter(o => o.life > 0);
}

function checkLevelUp() {
  if (gameXP >= xpToNext) {
    gameXP -= xpToNext;
    level++;
    xpToNext = floor(xpToNext * 1.4);
    showUpgradeMenu();
  }
}

function showUpgradeMenu() {
  if (state !== 'playing') return;
  // Pick 3 random upgrades
  let pool = [...UPGRADES];
  pool.sort(() => random() - 0.5);
  upgradeOptions = pool.slice(0, 3);
  state = 'upgrade';
}

// ============================================================
//  UPDATE FUNCTIONS
// ============================================================
function updatePlayer() { player.update(); }

function updateArrows() {
  for (let a of arrows) {
    a.update();
    // Check collisions with enemies
    for (let e of enemies) {
      if (!e.active || e.isBullet) continue;
      if (dist(a.x, a.y, e.x, e.y) < 22) {
        a.onHit(e);
        if (!a.active) break;
      }
    }
  }
  arrows = arrows.filter(a => a.active);
  enemyBullets = enemyBullets.filter(b => b.active);
  for (let b of enemyBullets) b.update();
}

function updateEnemies() {
  for (let e of enemies) {
    if (!e.active || e.isBullet) continue;
    e.update();
  }
  enemies = enemies.filter(e => e.active);
}

// ============================================================
//  PARTICLES
// ============================================================
function spawnParticles(x, y, col, n, spd) {
  for (let i = 0; i < n; i++) {
    let a = random(TWO_PI);
    particles.push({
      x, y, vx: cos(a)*spd*random(0.5,1.5), vy: sin(a)*spd*random(0.5,1.5),
      col, life: random(20,50), maxLife: 50, size: random(3,8)
    });
  }
}

function updateParticles() {
  for (let p of particles) {
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.92; p.vy *= 0.92;
    p.life--;
  }
  particles = particles.filter(p => p.life > 0);
}

function explode(x, y) {
  spawnParticles(x, y, '#ff6600', 20, 4);
  spawnParticles(x, y, '#ffdd00', 10, 3);
  for (let e of enemies) {
    if (!e.active || e.isBullet) continue;
    if (dist(e.x, e.y, x, y) < 60) e.takeDamage(player.dmg * 0.6);
  }
  // Screen shake via bg offset
  drawingContext.shadowBlur = 30;
  drawingContext.shadowColor = '#ff6600';
}

function selectUpgrade(i) {
  let u = upgradeOptions[i];
  player.addUpgrade(u.id);
  selectedUpgrades.push(u);
  state = 'playing';
}