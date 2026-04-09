// ============================================================
//  DRAW
// ============================================================
function draw() {
  switch(state) {
    case 'menu':    drawMenu();    break;
    case 'playing': drawGame();    break;
    case 'upgrade': drawUpgrade(); break;
    case 'gameover':drawGameOver();break;
    case 'victory': drawVictory(); break;
  }
}

// ============================================================
//  MENU
// ============================================================
function drawMenu() {
  background(10, 12, 8);
  drawBgStars();

  // Title glow
  let pulse = sin(frameCount * 0.05) * 10;
  drawingContext.shadowBlur = 30 + pulse;
  drawingContext.shadowColor = '#5dfc3a';
  fill('#5dfc3a'); textSize(58); textAlign(CENTER, CENTER);
  text('ARROW', W/2, H/2 - 110);
  drawingContext.shadowBlur = 15;
  fill('#c8ff80'); textSize(24);
  text('S U R V I V O R S', W/2, H/2 - 60);
  drawingContext.shadowBlur = 0;

  // Arrow icon decorative
  stroke('#5dfc3a'); strokeWeight(2); noFill();
  // bow
  arc(W/2 - 8, H/2 - 5, 50, 80, -HALF_PI + 0.3, HALF_PI - 0.3);
  // string
  line(W/2 - 8, H/2 - 35, W/2 - 8, H/2 + 35);
  // arrow shaft
  stroke('#c8ff80');
  line(W/2 - 40, H/2, W/2 + 45, H/2);
  // arrowhead
  fill('#c8ff80'); noStroke();
  triangle(W/2+45, H/2, W/2+32, H/2-7, W/2+32, H/2+7);

  noStroke();
  fill(200); textSize(13);
  text('Movimento: WASD  |  Flechas: automático', W/2, H/2 + 40);
  text('5 ondas  |  5 bosses  |  10 upgrades', W/2, H/2 + 60);

  // Play button
  let bx = W/2, by = H/2 + 110, bw = 180, bh = 46;
  let hover = dist(mouseX, mouseY, bx, by) < bw/2;
  drawingContext.shadowBlur = hover ? 30 : 10;
  drawingContext.shadowColor = '#5dfc3a';
  fill(hover ? '#5dfc3a' : '#1a3a0a'); stroke('#5dfc3a'); strokeWeight(2);
  rectMode(CENTER); rect(bx, by, bw, bh, 8);
  drawingContext.shadowBlur = 0;
  noStroke(); fill(hover ? '#000' : '#5dfc3a'); textSize(20); textAlign(CENTER, CENTER);
  rectMode(CORNER);
  text('[ JOGAR ]', bx, by);
}   

// ============================================================
//  DRAW FUNCTIONS
// ============================================================
function drawArrows() {
  for (let a of arrows) a.draw();
  for (let b of enemyBullets) b.draw();
}

function drawEnemies() {
  for (let e of enemies) {
    if (!e.active || e.isBullet) continue;
    e.draw();
  }
}

function drawPlayer() { player.draw(); }

function drawXPOrbs() {
  for (let o of xpOrbs) {
    let a = map(o.life, 0, 200, 0, 255);
    drawingContext.shadowBlur = 8;
    drawingContext.shadowColor = '#aaff44';
    fill(150, 255, 60, a); noStroke();
    ellipse(o.x, o.y, 10, 10);
    drawingContext.shadowBlur = 0;
  }
}

function drawParticles() {
  noStroke();
  for (let p of particles) {
    let a = map(p.life, 0, p.maxLife, 0, 200);
    fill(red(color(p.col)), green(color(p.col)), blue(color(p.col)), a);
    ellipse(p.x, p.y, p.size * (p.life/p.maxLife), p.size * (p.life/p.maxLife));
  }
}

// ============================================================
//  HUD
// ============================================================
function drawHUD() {
  noStroke();

  // HP bar
  let hx = 10, hy = 10, hw = 180, hh = 18;
  fill(40,0,0); rect(hx, hy, hw, hh, 4);
  let hpPct = max(0, player.hp/player.maxHp);
  fill(hpPct > 0.5 ? '#22cc55' : hpPct > 0.25 ? '#ffaa00' : '#ff2200');
  rect(hx, hy, hw*hpPct, hh, 4);
  fill(255); textSize(11); textAlign(LEFT, CENTER);
  text('♥ ' + floor(player.hp) + '/' + player.maxHp, hx+5, hy+hh/2);

  // Atk speed
  let atkPct = map(player.atkRate, 10, 35, 1, 0);
  fill(30,30,50); rect(hx, hy+24, hw, 14, 4);
  fill('#ffdd00'); rect(hx, hy+24, hw*atkPct, 14, 4);
  fill(255); textSize(10); textAlign(LEFT, CENTER);
  text('⚡ Atk: ' + nf(60/player.atkRate, 1, 1) + '/s', hx+5, hy+31);

  // XP bar
  let xpW = W - 20;
  fill(20,30,15); rect(10, H-22, xpW, 14, 4);
  fill('#5dfc3a');
  let xpPct = constrain(gameXP / xpToNext, 0, 1);
  rect(10, H-22, xpW*xpPct, 14, 4);
  fill(255); textSize(10); textAlign(CENTER, CENTER);
  text('Nível ' + level + '  —  XP: ' + gameXP + '/' + xpToNext, W/2, H-15);

  // Wave info
  textAlign(RIGHT, TOP);
  fill('#5dfc3a'); textSize(13);
  text('Onda ' + (wave+1) + '/5', W-10, 10);
  fill(200); textSize(11);
  text('Inimigos: ' + totalEnemiesKilled, W-10, 28);
  text('Score: ' + score, W-10, 44);

  // Status effects
  if (vertigoTimer > 0) {
    fill('#00ff66', 200); textSize(13); textAlign(CENTER, TOP);
    text('⚠ VERTIGEM! ' + ceil(vertigoTimer/60) + 's', W/2, 10);
  }
  if (bloodyTimer > 0) {
    fill('#ff0000', 200); textSize(13); textAlign(CENTER, TOP);
    text('🩸 SANGRAMENTO! ' + ceil(bloodyTimer/60) + 's', W/2, 28);
  }
}

// ============================================================
//  WAVE ANNOUNCE
// ============================================================
function drawWaveAnnounce() {
  let a = waveAnnounce < 40 ? map(waveAnnounce, 0, 40, 0, 255) : 255;
  let bossNames = ['Damien Darhk','Malcolm Merlyn',"Ra's Al Ghul",'Conde Vértigo','Deathstroke'];
  push();
  fill(0,0,0,a*0.6);
  rect(W/2-220, H/2-55, 440, 110, 10);
  textAlign(CENTER, CENTER);
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = '#5dfc3a';
  fill(80, 255, 80, a); textSize(30);
  text('ONDA ' + (wave+1) + ' / 5', W/2, H/2-20);
  drawingContext.shadowBlur = 10;
  drawingContext.shadowColor = '#ff6600';
  fill(255, 160, 50, a); textSize(16);
  text('BOSS: ' + bossNames[wave], W/2, H/2+16);
  drawingContext.shadowBlur = 0;
  pop();
}

// ============================================================
//  UPGRADE SCREEN
// ============================================================
function drawUpgrade() {
  background(10, 15, 8, 230);
  drawBgStars();

  textAlign(CENTER, CENTER);
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = '#5dfc3a';
  fill('#5dfc3a'); textSize(28);
  text('NÍVEL ' + level + '!', W/2, 80);
  drawingContext.shadowBlur = 0;
  fill(180); textSize(14);
  text('Escolha um upgrade:', W/2, 115);

  let panelW = 220, panelH = 280, gap = 20;
  let totalW = upgradeOptions.length * panelW + (upgradeOptions.length-1)*gap;
  let startX = W/2 - totalW/2;

  for (let i = 0; i < upgradeOptions.length; i++) {
    let u = upgradeOptions[i];
    let px = startX + i*(panelW+gap);
    let py = H/2 - panelH/2;
    let hover = mouseX > px && mouseX < px+panelW && mouseY > py && mouseY < py+panelH;

    // Panel
    drawingContext.shadowBlur = hover ? 30 : 10;
    drawingContext.shadowColor = u.color;
    fill(hover ? 20 : 10, 25, 15);
    stroke(u.color); strokeWeight(hover ? 3 : 1);
    rect(px, py, panelW, panelH, 12);
    drawingContext.shadowBlur = 0;

    // Icon
    noStroke(); textSize(48); textAlign(CENTER, CENTER);
    text(u.icon, px+panelW/2, py+65);

    // Name
    fill(u.color); textSize(16); textAlign(CENTER, CENTER);
    text(u.name, px+panelW/2, py+120);

    // Desc
    fill(190); textSize(12);
    text(u.desc, px+panelW/2, py+155);

    // Already owned?
    let owned = player.upgrades[u.id] || 0;
    if (owned > 0) {
      fill('#5dfc3a'); textSize(11);
      text('(nível ' + owned + ')', px+panelW/2, py+180);
    }

    // Hotkey
    fill(140); textSize(12);
    text('[' + (i+1) + '] Selecionar', px+panelW/2, py+panelH-25);
  }
}

// ============================================================
//  GAME OVER
// ============================================================
function drawGameOver() {
  background(8, 0, 0);
  drawBgStars();
  textAlign(CENTER, CENTER);
  drawingContext.shadowBlur = 30;
  drawingContext.shadowColor = '#ff0000';
  fill('#ff2222'); textSize(56);
  text('GAME OVER', W/2, H/2-100);
  drawingContext.shadowBlur = 0;
  fill(200); textSize(15);
  text('Nível alcançado: ' + level, W/2, H/2-40);
  text('Inimigos derrotados: ' + totalEnemiesKilled, W/2, H/2-15);
  text('Bosses: ' + (bossesKilled.length > 0 ? bossesKilled.join(', ') : 'nenhum'), W/2, H/2+10);
  text('Score: ' + score, W/2, H/2+35);

  // Retry button
  let bx=W/2, by=H/2+100, bw=200, bh=46;
  let hover = dist(mouseX,mouseY,bx,by)<bw/2;
  fill(hover?'#ff2222':'#330000'); stroke('#ff2222'); strokeWeight(2);
  rectMode(CENTER); rect(bx,by,bw,bh,8);
  noStroke(); fill(hover?'#000':'#ff2222'); textSize(18);
  rectMode(CORNER);
  text('[ TENTAR NOVAMENTE ]', bx, by);
}

// ============================================================
//  VICTORY
// ============================================================
function drawVictory() {
  background(0, 10, 0);
  drawBgStars();

  // Celebration particles auto
  if (frameCount % 8 === 0) {
    spawnParticles(random(W), random(H/2), random(['#5dfc3a','#ffdd00','#ff6600','#00ccff']), 6, 3);
  }
  drawParticles();
  updateParticles();

  textAlign(CENTER, CENTER);
  let pulse = sin(frameCount*0.06)*5;
  drawingContext.shadowBlur = 30+pulse;
  drawingContext.shadowColor = '#5dfc3a';
  fill('#5dfc3a'); textSize(52);
  text('VITÓRIA!', W/2, 70);
  drawingContext.shadowBlur = 0;

  fill('#c8ff80'); textSize(16);
  text('Star City está salva!', W/2, 115);

  // Stats box
  fill(10, 20, 8); stroke('#5dfc3a'); strokeWeight(1);
  rect(W/2-280, 140, 560, 200, 10);
  noStroke();
  fill('#5dfc3a'); textSize(14); textAlign(LEFT, TOP);
  let sx = W/2-260, sy = 155;
  text('📊 Estatísticas Finais', sx, sy);
  fill(200); textSize(12);
  text('Nível: ' + level + '   |   XP Total: ' + score/10 + '   |   Score: ' + score, sx, sy+25);
  text('Inimigos derrotados: ' + totalEnemiesKilled, sx, sy+45);
  text('Bosses derrotados: ' + bossesKilled.join(', '), sx, sy+65);

  // Upgrades
  fill('#5dfc3a'); textSize(12);
  text('🏹 Upgrades selecionados:', sx, sy+90);
  fill(200);
  let upList = Object.entries(player.upgrades).map(([k,v])=>{
    let u = UPGRADES.find(x=>x.id===k);
    return u ? u.icon+' '+u.name+(v>1?' x'+v:'') : k;
  }).join('   ');
  text(upList || 'Nenhum', sx, sy+110);

  // Back button
  let bx=W/2, by=H-60, bw=200, bh=46;
  let hover = dist(mouseX,mouseY,bx,by)<bw/2;
  fill(hover?'#5dfc3a':'#1a3a0a'); stroke('#5dfc3a'); strokeWeight(2);
  rectMode(CENTER); rect(bx,by,bw,bh,8);
  noStroke(); fill(hover?'#000':'#5dfc3a'); textSize(18);
  rectMode(CORNER);
  text('[ MENU PRINCIPAL ]', bx, by);
}

// ============================================================
//  UPGRADE SCREEN
// ============================================================
function drawUpgradeScreen() { drawUpgrade(); }