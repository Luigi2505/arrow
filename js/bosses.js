// ============================================================
//  BOSS CLASSES
// ============================================================
function spawnBoss(id) {
  let bossMap = {
    'damien':  () => new BossDamien(random([50, W-50]), random([50, H-50])),
    'malcolm': () => new BossMalcolm(random([50, W-50]), random([50, H-50])),
    'ras':     () => new BossRas(random([50, W-50]), random([50, H-50])),
    'count':   () => new BossCount(random([50, W-50]), random([50, H-50])),
    'slade':   () => new BossSlade(random([50, W-50]), random([50, H-50])),
  };
  currentBoss = bossMap[id]();
  enemies.push(currentBoss);
  waveAnnounce = 240;
}

class BossBase {
  constructor(x, y, name, hp, spd, color) {
    this.x = x; this.y = y;
    this.name = name;
    this.hp = hp; this.maxHp = hp;
    this.speed = spd; this.color = color;
    this.active = true; this.isBoss = true;
    this.phase = 1;
    this.shootTimer = 0; this.atkTimer = 0;
    this.w = 30; this.h = 30;
    this.bobTimer = random(TWO_PI);
    this.frozenTimer = 0; this.burnTimer = 0; this.burnDmg = 0;
    this.xp = 80;
    this.dmg = 20;
  }
  takeDamage(dmg) {
    this.hp -= dmg;
    spawnParticles(this.x, this.y, '#ffdd00', 5, 2);
    this.checkPhase();
    if (this.hp <= 0) this.die();
  }
  die() {
    this.active = false;
    gameXP += this.xp;
    score += this.xp * 10;
    totalEnemiesKilled++;
    spawnParticles(this.x, this.y, this.color, 30, 4);
    spawnXPOrb(this.x, this.y, this.xp);
    checkLevelUp();
    onBossDefeated(this.name);
  }
  checkPhase() {}
  moveToward(target, spd) {
    let dx = target.x - this.x, dy = target.y - this.y;
    let d = sqrt(dx*dx + dy*dy);
    if (d > 0) { this.x += (dx/d)*spd; this.y += (dy/d)*spd; }
  }
  drawHPBar() {
    let bw = 200, bh = 10;
    let bx = W/2 - bw/2, by = H - 40;
    noStroke(); fill(40, 0, 0);
    rect(bx-2, by-2, bw+4, bh+4, 4);
    fill(0,0,0);
    rect(bx, by, bw, bh, 3);
    let pct = max(0, this.hp/this.maxHp);
    fill(this.phase === 2 ? '#ff3300' : '#ff8800');
    rect(bx, by, bw * pct, bh, 3);
    fill(255); textSize(11); textAlign(CENTER, CENTER); noStroke();
    text(this.name + ' — ' + floor(this.hp) + '/' + this.maxHp, W/2, by-10);
  }
  drawBossBase(bodyFn) {
    this.bobTimer += 0.08;
    let bob = sin(this.bobTimer) * 3;
    push(); translate(this.x, this.y + bob);
    drawingContext.shadowBlur = 20;
    drawingContext.shadowColor = this.color;
    bodyFn();
    drawingContext.shadowBlur = 0;
    pop();
    this.drawHPBar();
  }
}

// --- BOSS 1: DAMIEN DARK ---
class BossDamien extends BossBase {
  constructor(x,y) {
    super(x, y, 'Damien Darhk', 500, 1.8, '#8800ff');
    this.mode = 'gun'; // gun or knife
    this.knifeTimer = 0;
  }
  checkPhase() {
    if (this.hp < this.maxHp/3 && this.mode === 'gun') {
      this.mode = 'knife'; this.speed = 3.5;
      spawnParticles(this.x, this.y, '#8800ff', 20, 3);
    }
  }
  update() {
    if (this.frozenTimer > 0) { this.frozenTimer--; return; }
    if (this.burnTimer > 0) { this.burnTimer--; if(this.burnTimer%30===0){ this.hp-=this.burnDmg; } }
    this.bobTimer += 0.08;

    if (this.mode === 'gun') {
      // Keep distance, shoot
      let d = dist(this.x,this.y,player.x,player.y);
      if (d < 200) this.moveToward({x:player.x+(this.x-player.x)*2, y:player.y+(this.y-player.y)*2}, this.speed);
      else if (d > 280) this.moveToward(player, this.speed);
      this.shootTimer++;
      if (this.shootTimer > 60) {
        this.shootTimer = 0;
        let a = atan2(player.y-this.y, player.x-this.x);
        enemyBullets.push(new EnemyBullet(this.x,this.y,a,7,18,'#aa00ff',false));
      }
    } else {
      // Knife: chase and slash
      this.moveToward(player, this.speed);
      this.knifeTimer++;
      if (dist(this.x,this.y,player.x,player.y) < 25 && this.knifeTimer > 30) {
        player.takeDamage(25);
        this.knifeTimer = 0;
      }
    }
    if (this.hp <= 0) this.die();
  }
  draw() {
    this.drawBossBase(() => {
      // Cape
      fill('#5500aa'); noStroke();
      ellipse(0, 8, 36, 32);
      // Body
      fill('#2a0060');
      rect(-12,-10,24,26,3);
      // Head
      fill(200, 160, 120);
      ellipse(0,-16,22,20);
      // Evil eyes
      fill('#8800ff');
      ellipse(-5,-17,6,5); ellipse(5,-17,6,5);
      // Mode indicator
      if (this.mode === 'gun') {
        fill('#cccccc'); noStroke();
        rect(8,-2,14,5,1);
        rect(18,-2,4,8,1);
      } else {
        fill('#aaaaaa'); stroke('#888'); strokeWeight(1);
        let ka = atan2(player.y-this.y, player.x-this.x);
        push(); rotate(ka);
        rect(0,-2,22,4,1);
        pop();
      }
    });
  }
}

// --- BOSS 2: MALCOLM MERLYN ---
class BossMalcolm extends BossBase {
  constructor(x,y) {
    super(x, y, 'Malcolm Merlyn', 650, 1.6, '#333366');
    this.mode = 'arrows';
  }
  checkPhase() {
    if (this.hp < this.maxHp/2 && this.mode === 'arrows') {
      this.mode = 'explosive';
      spawnParticles(this.x, this.y, '#ff6600', 20, 3);
    }
  }
  update() {
    if (this.frozenTimer>0){this.frozenTimer--;return;}
    if (this.burnTimer>0){this.burnTimer--;if(this.burnTimer%30===0)this.hp-=this.burnDmg;}
    let d = dist(this.x,this.y,player.x,player.y);
    if (d < 180) this.moveToward({x:this.x+(this.x-player.x),y:this.y+(this.y-player.y)}, 1.5);
    else if (d > 260) this.moveToward(player, 1.2);

    this.shootTimer++;
    let rate = this.mode==='explosive' ? 45 : 70;
    if (this.shootTimer > rate) {
      this.shootTimer = 0;
      let a = atan2(player.y-this.y,player.x-this.x);
      if (this.mode === 'arrows') {
        enemyBullets.push(new EnemyBullet(this.x,this.y,a,8,20,'#cccc00',false));
      } else {
        // Explosive spread
        for (let da of [-0.3,0,0.3]) {
          let b = new EnemyBullet(this.x,this.y,a+da,7,22,'#ff6600',false);
          b.explosive = true;
          enemyBullets.push(b);
        }
      }
    }
    if (this.hp<=0) this.die();
  }
  draw() {
    this.drawBossBase(() => {
      fill('#1a1a40'); noStroke();
      rect(-12,-10,24,26,3);
      fill(190,150,110);
      ellipse(0,-16,20,18);
      // Hood
      fill('#111133');
      arc(0,-14,24,22,PI,TWO_PI);
      // Eyes
      fill('#4444ff');
      ellipse(-4,-16,5,4); ellipse(4,-16,5,4);
      // Bow
      stroke('#8B6914'); strokeWeight(3); noFill();
      arc(14,0,18,28,-1.1,1.1);
      stroke('#c8a040'); strokeWeight(2);
      line(14,-10,14,10);
    });
  }
}

// --- BOSS 3: RA'S AL GHUL ---
class BossRas extends BossBase {
  constructor(x,y) {
    super(x, y, "Ra's Al Ghul", 750, 2.2, '#00ddaa');
    this.slashTimer = 0;
    this.resurrected = false;
    this.dmg = 30;
  }
  checkPhase() {}
  update() {
    if (this.frozenTimer>0){this.frozenTimer--;return;}
    if (this.burnTimer>0){this.burnTimer--;if(this.burnTimer%30===0)this.hp-=this.burnDmg;}
    this.moveToward(player, this.speed);
    this.slashTimer++;
    let d = dist(this.x,this.y,player.x,player.y);
    if (d < 30 && this.slashTimer > 25) {
      player.takeDamage(this.dmg);
      this.slashTimer = 0;
      spawnParticles(this.x,this.y,'#00ddaa',6,2);
    }
    if (this.hp<=0) {
      if (!this.resurrected) {
        this.resurrected = true;
        this.hp = this.maxHp * 0.7;
        this.dmg = floor(this.dmg * 1.5);
        this.speed += 0.5;
        spawnParticles(this.x,this.y,'#00ffaa',40,5);
        // Screen flash
        for(let i=0;i<20;i++) spawnParticles(this.x+random(-60,60),this.y+random(-60,60),'#00ffaa',5,3);
      } else {
        this.die();
      }
    }
  }
  draw() {
    let isResur = this.resurrected;
    this.drawBossBase(() => {
      fill(isResur ? '#005533' : '#003322'); noStroke();
      rect(-12,-10,24,26,3);
      fill(isResur ? '#80ffcc' : 170,130,90);
      ellipse(0,-16,22,20);
      // Beard
      fill(200);
      triangle(-4,-8,4,-8,0,0);
      // Eyes
      fill(isResur ? '#00ffaa' : '#aaffee');
      ellipse(-5,-17,5,4); ellipse(5,-17,5,4);
      // Katanas (2)
      stroke('#aaaaaa'); strokeWeight(2.5); noFill();
      let a1 = atan2(player.y-this.y,player.x-this.x);
      push(); rotate(a1+0.4); line(0,0,28,0); pop();
      push(); rotate(a1-0.4); line(0,0,28,0); pop();
      // Resurrection glow
      if (isResur) {
        noStroke(); fill('#00ffaa', 60);
        ellipse(0,0,60,60);
      }
    });
  }
}

// --- BOSS 4: COUNT VERTIGO ---
class BossCount extends BossBase {
  constructor(x,y) {
    super(x, y, 'Conde Vértigo', 600, 1.5, '#00ff66');
    this.mode = 'normal';
  }
  checkPhase() {
    if (this.hp < this.maxHp/2 && this.mode==='normal') {
      this.mode = 'vertigo';
      spawnParticles(this.x,this.y,'#00ff66',20,3);
    }
  }
  update() {
    if(this.frozenTimer>0){this.frozenTimer--;return;}
    if(this.burnTimer>0){this.burnTimer--;if(this.burnTimer%30===0)this.hp-=this.burnDmg;}
    let d = dist(this.x,this.y,player.x,player.y);
    if (d < 220) this.moveToward({x:this.x+(this.x-player.x),y:this.y+(this.y-player.y)}, 1.5);
    else if (d > 320) this.moveToward(player, this.speed);

    this.shootTimer++;
    if (this.shootTimer > 55) {
      this.shootTimer = 0;
      let a = atan2(player.y-this.y,player.x-this.x);
      let vertigo = this.mode==='vertigo' && random()<0.3;
      enemyBullets.push(new EnemyBullet(this.x,this.y,a,7,16,'#00ff66',vertigo));
      if (this.mode==='vertigo') {
        // Triple shot
        enemyBullets.push(new EnemyBullet(this.x,this.y,a+0.25,6,14,'#00ff66',vertigo));
        enemyBullets.push(new EnemyBullet(this.x,this.y,a-0.25,6,14,'#00ff66',vertigo));
      }
    }
    if(this.hp<=0)this.die();
  }
  draw() {
    this.drawBossBase(() => {
      fill('#002211'); noStroke();
      rect(-12,-10,24,26,3);
      fill(170,130,90);
      ellipse(0,-16,20,18);
      // Monocle
      stroke('#00ff66'); strokeWeight(2); noFill();
      ellipse(5,-16,10,10);
      // Eyes
      noStroke(); fill('#00ff66');
      ellipse(-5,-17,5,4);
      // Gun
      fill('#888'); noStroke();
      rect(8,-2,16,5,1);
      rect(20,-2,4,8,1);
      if(this.mode==='vertigo'){
        noStroke(); fill('#00ff66',40);
        ellipse(0,0,70,70);
      }
    });
  }
}

// --- BOSS 5: SLADE WILSON / DEATHSTROKE ---
class BossSlade extends BossBase {
  constructor(x,y) {
    super(x, y, 'Deathstroke', 1000, 2.0, '#ff6600');
    this.combatMode = 'ranged'; // ranged or melee
    this.modeTimer = 0;
    this.phase = 1;
    this.rifleTimer = 0;
    this.slashTimer = 0;
    this.bleedApplied = false;
  }
  checkPhase() {
    if(this.hp < this.maxHp/2 && this.phase===1) {
      this.phase = 2;
      spawnParticles(this.x,this.y,'#ff6600',30,4);
    }
  }
  update() {
    if(this.frozenTimer>0){this.frozenTimer--;return;}
    if(this.burnTimer>0){this.burnTimer--;if(this.burnTimer%30===0)this.hp-=this.burnDmg;}
    this.modeTimer++;
    // Switch modes every 4 seconds
    if (this.modeTimer > 240) {
      this.modeTimer = 0;
      this.combatMode = this.combatMode==='ranged' ? 'melee' : 'ranged';
    }

    let d = dist(this.x,this.y,player.x,player.y);

    if (this.combatMode==='ranged') {
      if (d < 200) this.moveToward({x:this.x+(this.x-player.x)*2,y:this.y+(this.y-player.y)*2}, 2);
      else if (d > 300) this.moveToward(player, 1.8);
      this.shootTimer++;
      if (this.phase===1) {
        if (this.shootTimer > 50) {
          this.shootTimer = 0;
          let a = atan2(player.y-this.y,player.x-this.x);
          enemyBullets.push(new EnemyBullet(this.x,this.y,a,8,22,'#ff6600',false));
        }
      } else {
        // Rifle burst
        if (this.shootTimer > 15) {
          this.shootTimer = 0;
          let a = atan2(player.y-this.y,player.x-this.x);
          for(let i=0;i<3;i++){
            enemyBullets.push(new EnemyBullet(this.x,this.y,a+random(-0.1,0.1),9,18,'#ff6600',false));
          }
        }
      }
    } else {
      // Melee
      this.moveToward(player, this.speed + (this.phase===2?0.5:0));
      this.slashTimer++;
      if (d < 32 && this.slashTimer > 20) {
        player.takeDamage(28);
        this.slashTimer = 0;
        // Phase 2: bleed
        if (this.phase===2) {
          bloodyTimer = 180;
          bloodyDmg = 6;
          // Slade heals
          this.hp = min(this.hp + 10, this.maxHp);
          spawnParticles(this.x,this.y,'#ff0000',8,2);
        }
      }
    }
    if(this.hp<=0)this.die();
  }
  draw() {
    let isP2 = this.phase===2;
    this.drawBossBase(() => {
      // Armor
      fill(isP2 ? '#cc3300' : '#333300'); noStroke();
      rect(-14,-10,28,28,3);
      // Head/mask
      fill(isP2 ? '#ff4400' : '#444400');
      ellipse(0,-16,24,22);
      // Mask pattern (half black, half orange)
      fill('#cc4400');
      arc(0,-16,24,22,HALF_PI,PI+HALF_PI);
      // Eye
      fill(isP2 ? '#ff0000' : '#ffcc00');
      ellipse(5,-17,7,6);
      fill(0); ellipse(5,-17,3,3);
      // Mode weapon
      if(this.combatMode==='ranged') {
        if(isP2) {
          // Rifle
          fill('#555'); noStroke(); rect(8,-4,28,8,2); rect(22,-8,6,4,1);
        } else {
          fill('#888'); noStroke(); rect(8,-3,20,5,1); rect(24,-3,5,8,1);
        }
      } else {
        stroke('#aaaaaa'); strokeWeight(3); noFill();
        let a = atan2(player.y-this.y,player.x-this.x);
        push(); rotate(a); line(0,0,30,0);
        if(isP2){ stroke('#ff0000'); strokeWeight(2); line(0,0,25,0); }
        pop();
      }
      if(isP2){ noStroke(); fill('#ff6600',50); ellipse(0,0,70,70); }
    });
  }
}