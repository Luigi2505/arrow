const W = 900, H = 650;

// ---------- STATE ----------
let state = 'menu'; // menu | playing | upgrade | gameover | victory
let player, enemies, arrows, particles, xpOrbs;
let wave = 0, waveTimer = 0, waveDuration;
let score = 0, totalEnemiesKilled = 0, bossesKilled = [];
let selectedUpgrades = [];
let upgradeOptions = [];
let gameXP = 0, level = 1;
let xpToNext = 30;
let vertigoTimer = 0;
let bloodyTimer = 0, bloodyDmg = 0;
let spawnQueue = [];
let bossActive = false, currentBoss = null;
let waveAnnounce = 0;
let gameTime = 0;
let killsSinceRegen = 0;
let bgStars = [];

// ---------- UPGRADE DEFS ----------
const UPGRADES = [
  { id:'explosive', name:'Flecha Explosiva', desc:'Flechas explodem ao impacto', icon:'💥', color:'#ff6b00' },
  { id:'ice',       name:'Flecha de Gelo',   desc:'Congela inimigos por 1.5s',   icon:'❄️', color:'#00cfff' },
  { id:'piercing',  name:'Flecha Piercing',  desc:'Atravessa até 3 inimigos',    icon:'🔱', color:'#a0f0a0' },
  { id:'fire',      name:'Flecha de Fogo',   desc:'Queima por 2s (dano extra)',  icon:'🔥', color:'#ff4400' },
  { id:'maxhp',     name:'Mais Vida',         desc:'+40 HP máximo',              icon:'❤️', color:'#ff3366' },
  { id:'regen',     name:'Regeneração',       desc:'Cura 5HP a cada 10 mortes',  icon:'💚', color:'#00ff88' },
  { id:'speed',     name:'Velocidade',        desc:'+0.8 velocidade de movimento',icon:'👟', color:'#ffdd00' },
  { id:'atkspeed',  name:'Ataque Rápido',     desc:'+30% flechas/segundo',       icon:'⚡', color:'#ffff00' },
  { id:'damage',    name:'Mais Dano',         desc:'+15 dano por flecha',        icon:'🏹', color:'#ff9900' },
  { id:'triplshot', name:'Tiro Triplo',       desc:'Atira 3 flechas por vez',    icon:'🎯', color:'#cc99ff' },
];