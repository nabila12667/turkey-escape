// Turkey Escape — the game loop: states, collisions, scoring, particles
// and the frame the browser draws. Boots from index.html.
import { CONFIG } from './config.js';
import { makeRandom } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createHazards } from './hazards.js';
import { createWorld } from './world.js';
import { drawHud, drawTitle, drawEnd, drawPaused, drawFloaters } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 1);

const game = {
  state: 'title', // title | play | paused | caught | escaped
  score: 0,
  best: 0,
  corn: 0,
  lives: CONFIG.lives,
  distance: 0,
  time: 0,
  shake: 0,
  floaters: [],
  feathers: [], // hit particles
  turkey: createTurkey(),
  farmer: createFarmer(),
  hazards: createHazards(),
  world: createWorld(makeRandom(20261128)),
  audio: createAudio(),
  staged: Boolean(shotName),
};

function resetRun() {
  game.score = 0;
  game.corn = 0;
  game.lives = CONFIG.lives;
  game.distance = 0;
  game.time = 0;
  game.shake = 0;
  game.floaters = [];
  game.feathers = [];
  game.turkey.reset();
  game.farmer.reset(CONFIG.farmerStartGap);
  game.hazards.reset();
  game.world.reset();
  game.state = 'play';
}

function startGame() {
  game.audio.unlock();
  game.audio.click();
  resetRun();
}

function endRun(kind) {
  game.state = kind;
  game.best = Math.max(game.best, game.score);
  if (kind === 'caught') game.audio.caught();
  else game.audio.escaped();
}

function addFloater(x, y, text, color) {
  game.floaters.push({ x, y, text, color: color || '#ffd94d', age: 0, life: 0.9 });
}

function burstFeathers(x, y) {
  for (let i = 0; i < 14; i += 1) {
    game.feathers.push({
      x,
      y,
      vx: -120 + Math.random() * 260,
      vy: -260 + Math.random() * 160,
      rot: Math.random() * 6,
      vr: -4 + Math.random() * 8,
      age: 0,
      life: 0.9 + Math.random() * 0.5,
    });
  }
}

const input = createInput(canvas, {
  onAction() {
    game.audio.unlock();
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') startGame();
  },
  onPause() {
    if (game.state === 'play') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'play';
  },
  onMute() {
    game.audio.toggleMute();
  },
  onRestart() {
    if (game.state === 'caught' || game.state === 'escaped' || game.state === 'title') startGame();
  },
  onTap(x, y) {
    game.audio.unlock();
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
      startGame();
      return;
    }
    if (game.state === 'paused') {
      game.state = 'play';
      return;
    }
    // Tap high to jump, low to slide; the two corner buttons are pause/mute.
    if (x > 0.9 && y < 0.12) {
      game.state = 'paused';
      return;
    }
    if (x > 0.8 && y < 0.12) {
      game.audio.toggleMute();
      return;
    }
    if (y < 0.55) input.queueJump();
    else input.queueSlide();
  },
});

let last = performance.now();
let invulnerable = 0;

function update(dt) {
  const actions = input.take();
  if (game.state === 'play') {
    game.time += dt;
    if (actions.jump) game.turkey.jump(game.audio);
    if (actions.slide) game.turkey.slide(game.audio);
    game.world.update(dt, game.hazards);
    game.turkey.update(dt, game.world.speed);
    game.farmer.update(dt, game.world.speed, false);
    game.hazards.update(dt, game.world.speed, CONFIG.groundY);
    game.distance = game.world.distance;

    // Pickups.
    for (const p of game.hazards.checkPickups(game.turkey.hitbox())) {
      if (p.kind === 'corn') {
        game.corn += 1;
        game.score += CONFIG.cornPoints;
        addFloater(p.x, p.y - 30, '+50');
        game.audio.corn();
      } else {
        game.turkey.shield = true;
        game.score += CONFIG.featherPoints;
        addFloater(p.x, p.y - 30, 'SHIELD!', '#ffd750');
        game.audio.feather();
      }
    }

    // Hits.
    if (invulnerable > 0) invulnerable -= dt;
    const hits = invulnerable <= 0 ? game.hazards.checkHits(game.turkey.hitbox(), CONFIG.groundY) : [];
    if (hits.length > 0) {
      if (game.turkey.shield) {
        game.turkey.shield = false;
        addFloater(game.turkey.x, game.turkey.y - 120, 'SHIELD SAVED YOU!', '#ffd750');
        game.audio.hit();
      } else {
        game.lives -= 1;
        game.farmer.closeIn(CONFIG.farmerGainOnHit);
        game.shake = 0.35;
        invulnerable = CONFIG.invulnerableTime;
        burstFeathers(game.turkey.x, game.turkey.y - 50);
        game.audio.hit();
        if (game.lives <= 0) {
          endRun('caught');
          return;
        }
      }
    }

    // The farmer catches the bird.
    if (game.farmer.gap <= CONFIG.farmerCatchGap) {
      endRun('caught');
      return;
    }

    // The forest gate: run through it and you are free.
    if (game.world.gateX !== null && game.world.gateX < game.turkey.x + 30) {
      endRun('escaped');
      return;
    }

    game.score = Math.floor(game.distance) * CONFIG.pointsPerMetre + game.corn * CONFIG.cornPoints;
  }

  // Floaters and feathers animate in every state.
  for (const f of game.floaters) f.age += dt;
  game.floaters = game.floaters.filter((f) => f.age < f.life);
  for (const p of game.feathers) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.rot += p.vr * dt;
  }
  game.feathers = game.feathers.filter((p) => p.age < p.life);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
}

function draw(time) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake * 26, (Math.random() - 0.5) * game.shake * 18);
  }
  game.world.drawBackground(ctx, time);
  game.hazards.draw(ctx, CONFIG.groundY, time);
  if (game.state !== 'title') {
    game.farmer.draw(ctx, game.turkey.x, CONFIG.groundY, time);
  }
  game.turkey.draw(ctx, time, invulnerable > 0 && game.state === 'play');
  // Hit feathers.
  for (const p of game.feathers) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = '#a9713a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  drawFloaters(ctx, game.floaters);
  if (game.state === 'play' || game.state === 'paused') drawHud(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game, time);
  if (game.state === 'caught') drawEnd(ctx, game, 'caught');
  if (game.state === 'escaped') drawEnd(ctx, game, 'escaped');
  if (game.state === 'paused') drawPaused(ctx);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.staged) update(dt);
  draw(now / 1000);
  requestAnimationFrame(frame);
}

if (shotName) {
  stageShot(game, shotName, shotSeed);
  // One staged frame, then hold it: the screenshot is a render of the
  // game in that exact state.
  draw(1.6);
} else {
  requestAnimationFrame(frame);
}
