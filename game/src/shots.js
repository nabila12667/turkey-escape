// Turkey Escape — screenshot staging: ?shot=title|play|caught|escaped
// (with &seed=N) poses the real game in that state and freezes it, so
// a screenshot is a render of the game itself, not a mock-up. The
// staged states are all reachable by playing: title on load, play
// mid-run, caught after three stumbles, escaped at 1000 m.
import { CONFIG } from './config.js';

export function stageShot(game, name, seed) {
  const random = (() => {
    let a = (seed || 1) >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  void random;

  game.best = 1250;
  game.floaters = [];
  game.shake = 0;

  if (name === 'title') {
    game.state = 'title';
    game.distance = 0;
    game.score = 0;
    game.corn = 0;
    game.lives = CONFIG.lives;
    game.turkey.reset();
    game.turkey.x = CONFIG.playerX + 40;
    game.hazards.reset();
    game.world.reset();
    return;
  }

  if (name === 'play') {
    game.state = 'play';
    game.world.reset();
    game.hazards.reset();
    game.distance = 342;
    game.score = 3840;
    game.corn = 7;
    game.lives = CONFIG.lives;
    game.time = 24.6;
    game.world.distance = 342;
    game.world.speed = 560;
    game.turkey.reset();
    game.turkey.y = CONFIG.groundY - 150; // mid-jump
    game.turkey.vy = -260;
    game.turkey.jumps = 1;
    game.turkey.runPhase = 2.4;
    game.farmer.reset(120);
    game.hazards.spawnObstacle('fence', 560);
    game.hazards.spawnObstacle('oven', 1160);
    game.hazards.spawnPickup('corn', 660, CONFIG.groundY - 190);
    game.hazards.spawnPickup('corn', 706, CONFIG.groundY - 230);
    game.hazards.spawnPickup('corn', 752, CONFIG.groundY - 190);
    game.hazards.spawnKnife(860);
    game.hazards.knives[0].state = 'telegraph';
    game.hazards.knives[0].timer = 0.5;
    return;
  }

  if (name === 'caught') {
    game.state = 'caught';
    game.world.reset();
    game.hazards.reset();
    game.distance = 487;
    game.score = 5120;
    game.corn = 9;
    game.lives = 0;
    game.time = 38.2;
    game.world.distance = 487;
    game.turkey.reset();
    game.farmer.reset(24); // right on the bird
    game.farmer.angry = 1;
    return;
  }

  if (name === 'escaped') {
    game.state = 'escaped';
    game.world.reset();
    game.hazards.reset();
    game.distance = 1000;
    game.score = 11240;
    game.corn = 21;
    game.lives = 2;
    game.time = 71.4;
    game.world.distance = 1000;
    game.world.gateX = 840;
    game.turkey.reset();
    game.turkey.x = 520;
    game.turkey.runPhase = 1.2;
    game.farmer.reset(320);
    return;
  }

  game.state = 'title';
}
