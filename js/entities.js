// ============================================================
//  PLAYER CLASS
// ============================================================
class Player {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.hp = 150; this.maxHp = 150;
    this.speed = 3; this.dmg = 25;
    this.atkRate = 35; this.atkTimer = 0;
    this.facing = 0;
    this.upgrades = {};
    this.killsSinceRegen = 0;
    this.invTimer = 0;
    this.w = 22; this.h = 22;
    this.bobTimer = 0;
  }
  update() {
    let dx = 0, dy = 0;
    if (keys['a'] || keys['A'] || keys['ArrowLeft'])  dx -= 1;
    if (keys['d'] || keys['D'] || keys['ArrowRight']) dx += 1;
    if (keys['w'] || keys['W'] || keys['ArrowUp'])    dy -= 1;
    if (keys['s'] || keys['S'] || keys['ArrowDown'])  dy += 1;
    if (dx && dy) { dx *= 0.707; dy *= 0.707; }
    this.x = constrain(this.x + dx * this.speed, 15, W-15);
    this.y = constrain(this.y + dy * this.speed, 15, H-15);
    this.bobTimer++;
    if (this.invTimer > 0) this.invTimer--;

    // Auto-shoot
    this.atkTimer++;
    if (this.atkTimer >= this.atkRate) {
      this.atkTimer = 0;
      this.autoShoot();
    }
  }
  autoShoot() {
    // Find nearest enemy
    let target = null, best = 99999;
    for (let e of enemies) {
      let d = dist(this.x, this.y, e.x, e.y);
      if (d < best) { best = d; target = e; }
    }
    if (!target) return;
    let angle = atan2(target.y - this.y, target.x - this.x);
    this.facing = angle;

    if (this.upgrades['triplshot']) {
      for (let da of [-0.25, 0, 0.25]) {
        arrows.push(new Arrow(this.x, this.y, angle + da, this));
      }
    } else {
      arrows.push(new Arrow(this.x, this.y, angle, this));
    }
  }
  draw() {
    let bob = sin(this.bobTimer * 0.12) * 2;

    // Shadow
    noStroke(); fill(0, 0, 0, 60);
    ellipse(this.x, this.y + 14 + bob, 28, 8);

    push(); translate(this.x, this.y + bob);

    // Cloak / hood glow
    if (this.invTimer > 0 && this.invTimer % 4 < 2) {
      drawingContext.shadowBlur = 0;
    } else {
      drawingContext.shadowBlur = 14;
      drawingContext.shadowColor = '#5dfc3a';
    }

    // Body - green hooded figure
    fill('#1a3a10'); noStroke();
    ellipse(0, 2, 20, 26); // torso

    // Hood
    fill('#0f2a08');
    arc(0, -6, 22, 22, PI, TWO_PI);
    ellipse(0, -6, 22, 10);

    // Face shadow
    fill('#0a1a06');
    ellipse(0, -5, 14, 12);

    // Eyes (glowing)
    drawingContext.shadowBlur = 8;
    drawingContext.shadowColor = '#5dfc3a';
    fill('#5dfc3a');
    ellipse(-4, -5, 4, 3);
    ellipse(4, -5, 4, 3);
    drawingContext.shadowBlur = 0;

    // Bow arm
    let bAngle = this.facing;
    stroke('#8B6914'); strokeWeight(3); noFill();
    let bx = cos(bAngle) * 12, by = sin(bAngle) * 12;
    arc(bx, by, 18, 18, bAngle - 1.1, bAngle + 1.1);

    // Arrow on bow
    stroke('#c8a040'); strokeWeight(2);
    line(bx - cos(bAngle)*6, by - sin(bAngle)*6,
         bx + cos(bAngle)*10, by + sin(bAngle)*10);
    noStroke(); fill('#c8a040');
    let tip = createVector(bx + cos(bAngle)*10, by + sin(bAngle)*10);
    triangle(tip.x, tip.y,
             tip.x - cos(bAngle)*6 + sin(bAngle)*4,
             tip.y - sin(bAngle)*6 - cos(bAngle)*4,
             tip.x - cos(bAngle)*6 - sin(bAngle)*4,
             tip.y - sin(bAngle)*6 + cos(bAngle)*4);

    drawingContext.shadowBlur = 0;
    pop();
  }
  takeDamage(dmg) {
    if (this.invTimer > 0) return;
    this.hp -= dmg;
    this.invTimer = 20;
    spawnParticles(this.x, this.y, '#ff3333', 6, 1.5);
    if (this.hp < 0) this.hp = 0;
  }
  addUpgrade(id) {
    this.upgrades[id] = (this.upgrades[id] || 0) + 1;
    let n = this.upgrades[id];
    if (id === 'maxhp')    { this.maxHp += 40; this.hp = min(this.hp + 40, this.maxHp); }
    if (id === 'speed')    { this.speed += 0.8; }
    if (id === 'atkspeed') { this.atkRate = max(10, this.atkRate * 0.7); }
    if (id === 'damage')   { this.dmg += 15; }
  }
}

// ============================================================
//  ARROW CLASS
// ============================================================
class Arrow {
  constructor(x, y, angle, owner) {
    this.x = x; this.y = y;
    this.vx = cos(angle) * 9;
    this.vy = sin(angle) * 9;
    this.owner = owner;
    this.angle = angle;
    this.life = 120;
    this.hit = 0; // pierce count
    this.upgrades = {...owner.upgrades};
    this.dmg = owner.dmg;
    this.active = true;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
    if (this.life <= 0 || this.x < -20 || this.x > W+20 || this.y < -20 || this.y > H+20) {
      this.active = false;
    }
  }
  draw() {
    push(); translate(this.x, this.y); rotate(this.angle);

    let arrowColor = '#c8a040';
    if (this.upgrades['fire'])      arrowColor = '#ff6600';
    if (this.upgrades['ice'])       arrowColor = '#00d4ff';
    if (this.upgrades['explosive']) arrowColor = '#ff9900';
    if (this.upgrades['piercing'])  arrowColor = '#a0ff80';

    drawingContext.shadowBlur = 6;
    drawingContext.shadowColor = arrowColor;

    stroke(arrowColor); strokeWeight(2.5);
    line(-10, 0, 14, 0);
    noStroke(); fill(arrowColor);
    triangle(14, 0, 6, -4, 6, 4);
    // Fletching
    stroke('#8B6914'); strokeWeight(1);
    line(-10, 0, -6, -4);
    line(-10, 0, -6, 4);

    // Fire trail
    if (this.upgrades['fire']) {
      noStroke();
      for (let i = 0; i < 3; i++) {
        fill(255, random(100,200), 0, random(100,200));
        ellipse(-10 - i*4 + random(-2,2), random(-3,3), random(3,8), random(3,8));
      }
    }
    // Ice trail
    if (this.upgrades['ice']) {
      noStroke(); fill(0, 200, 255, 120);
      for (let i = 0; i < 2; i++) ellipse(-10 - i*5, random(-2,2), 5, 5);
    }
    drawingContext.shadowBlur = 0;
    pop();
  }
  onHit(enemy) {
    let dmg = this.dmg;
    enemy.takeDamage(dmg);

    if (this.upgrades['fire'])  { enemy.burnTimer = 120; enemy.burnDmg = 5; }
    if (this.upgrades['ice'])   { enemy.frozenTimer = 90; }
    if (this.upgrades['explosive']) { explode(this.x, this.y); }

    let maxPierce = this.upgrades['piercing'] ? 3 : 1;
    this.hit++;
    if (this.hit >= maxPierce) this.active = false;

    spawnParticles(this.x, this.y, '#ffdd00', 5, 2);
  }
}

// ============================================================
//  ENEMY CLASS
// ============================================================
class Enemy {
  constructor(x, y, type, waveN) {
    this.x = x; this.y = y;
    this.type = type;
    this.waveN = waveN;
    this.active = true;
    this.frozenTimer = 0;
    this.burnTimer = 0; this.burnDmg = 0;
    this.shootTimer = 0;
    this.w = 20; this.h = 20;

    switch(type) {
      case 'grunt':   this.hp = 40 + waveN*10; this.maxHp = this.hp; this.speed = 1.2+waveN*0.2; this.dmg = 8;  this.xp = 5;  this.color = '#cc3322'; break;
      case 'archer':  this.hp = 30 + waveN*8;  this.maxHp = this.hp; this.speed = 0.9+waveN*0.15; this.dmg = 12; this.xp = 8;  this.color = '#cc8822'; this.range = 220; break;
      case 'charger': this.hp = 60 + waveN*15; this.maxHp = this.hp; this.speed = 2.0+waveN*0.3; this.dmg = 15; this.xp = 10; this.color = '#882299'; break;
      case 'tank':    this.hp = 120+waveN*20;  this.maxHp = this.hp; this.speed = 0.7+waveN*0.1;  this.dmg = 18; this.xp = 15; this.color = '#446622'; break;
    }
    this.bobTimer = random(TWO_PI);
  }
  update() {
    if (this.frozenTimer > 0) { this.frozenTimer--; return; }
    if (this.burnTimer > 0) {
      this.burnTimer--;
      if (this.burnTimer % 30 === 0) { this.hp -= this.burnDmg; spawnParticles(this.x, this.y, '#ff6600', 3, 1); }
    }
    this.bobTimer += 0.1;

    let dx = player.x - this.x, dy = player.y - this.y;
    let d = sqrt(dx*dx + dy*dy);

    if (this.type === 'archer' && d > 150 && d < this.range) {
      // Keep distance, shoot
      this.shootTimer++;
      if (this.shootTimer > 90) {
        this.shootTimer = 0;
        this.shootAtPlayer(8);
      }
    } else {
      if (d > 0) { this.x += (dx/d)*this.speed; this.y += (dy/d)*this.speed; }
    }

    // Collision with player
    if (d < 20 && player.invTimer <= 0) {
      player.takeDamage(this.dmg);
    }
    if (this.hp <= 0) this.die();
  }
  shootAtPlayer(spd) {
    let angle = atan2(player.y - this.y, player.x - this.x);
    let b = new EnemyBullet(this.x, this.y, angle, spd, this.dmg * 0.5, '#ff9900', false);
    enemies.push(b); // reuse array trick - actually push to enemyBullets
    // Use separate system
    enemyBullets.push(b);
  }
  takeDamage(dmg) {
    this.hp -= dmg;
    spawnParticles(this.x, this.y, '#ff4444', 3, 1.5);
  }
  die() {
    this.active = false;
    totalEnemiesKilled++;
    gameXP += this.xp;
    score += this.xp * 10;
    spawnXPOrb(this.x, this.y, this.xp);
    spawnParticles(this.x, this.y, this.color, 12, 2.5);
    killsSinceRegen++;
    if (player.upgrades['regen'] && killsSinceRegen >= 10) {
      player.hp = min(player.hp + 5 * (player.upgrades['regen']||0), player.maxHp);
      killsSinceRegen = 0;
      spawnParticles(player.x, player.y, '#00ff88', 8, 1.5);
    }
    checkLevelUp();
  }
  draw() {
    let bob = sin(this.bobTimer) * 2;
    push(); translate(this.x, this.y + bob);

    if (this.frozenTimer > 0) { tint(0, 200, 255); }

    // Shadow
    noStroke(); fill(0,0,0,50);
    ellipse(0, 12, 20, 6);

    // Body based on type
    drawingContext.shadowBlur = 6;
    drawingContext.shadowColor = this.color;

    if (this.type === 'grunt') {
      fill(this.color); noStroke();
      rect(-9, -10, 18, 20, 3);
      fill(200, 150, 120);
      ellipse(0, -14, 16, 14);
      // angry eyes
      fill(255, 50, 0);
      ellipse(-4, -15, 5, 4);
      ellipse(4, -15, 5, 4);
    } else if (this.type === 'archer') {
      fill(this.color); noStroke();
      ellipse(0, 0, 18, 22);
      fill(220, 180, 130);
      ellipse(0, -13, 14, 12);
      stroke(this.color); strokeWeight(2); noFill();
      arc(8, -2, 14, 18, -HALF_PI+0.5, HALF_PI-0.5);
    } else if (this.type === 'charger') {
      fill(this.color); noStroke();
      ellipse(0, 2, 24, 20);
      fill(100, 0, 150);
      ellipse(0, -12, 18, 16);
      // horns
      fill(80,0,120);
      triangle(-6,-18,-10,-28,-2,-18);
      triangle(6,-18,10,-28,2,-18);
    } else if (this.type === 'tank') {
      fill(this.color); noStroke();
      rect(-12, -8, 24, 22, 2);
      fill(60, 100, 40);
      rect(-10,-18,20,14,2);
      // armor plates
      stroke(80,130,60); strokeWeight(1); noFill();
      rect(-10,-8,20,18,2);
    }

    drawingContext.shadowBlur = 0;

    // HP bar
    let bw = 26, bh = 4;
    noStroke(); fill(60,0,0);
    rect(-bw/2, -22, bw, bh, 2);
    fill(this.hp/this.maxHp > 0.5 ? '#00cc44' : this.hp/this.maxHp > 0.25 ? '#ffaa00' : '#ff2200');
    rect(-bw/2, -22, bw * (this.hp/this.maxHp), bh, 2);

    pop();
  }
}

// Enemy bullets array
let enemyBullets = [];

class EnemyBullet {
  constructor(x, y, angle, spd, dmg, col, vertigo) {
    this.x = x; this.y = y;
    this.vx = cos(angle)*spd; this.vy = sin(angle)*spd;
    this.dmg = dmg; this.color = col;
    this.vertigo = vertigo;
    this.active = true; this.life = 200;
    this.isBullet = true;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.life--;
    if (this.life <= 0 || this.x<-30||this.x>W+30||this.y<-30||this.y>H+30) { this.active=false; return; }
    if (dist(this.x, this.y, player.x, player.y) < 16) {
      player.takeDamage(this.dmg);
      if (this.vertigo && random() < 0.3) vertigoTimer = 300;
      this.active = false;
    }
  }
  draw() {
    drawingContext.shadowBlur = 8;
    drawingContext.shadowColor = this.color;
    fill(this.color); noStroke();
    ellipse(this.x, this.y, 9, 9);
    drawingContext.shadowBlur = 0;
  }
}