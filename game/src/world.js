// Turkey Escape — the world: parallax scenery, the day cycle and the
// spawner that lays out obstacles, corn and knives ahead of the bird.
import { CONFIG } from './config.js';
import { HAZARD_KINDS } from './hazards.js';
import { pick, range } from './random.js';

const OBSTACLE_KINDS = ['fence', 'fence', 'hay', 'oven', 'line'];

export function createWorld(random) {
  const world = {
    distance: 0, // metres
    speed: CONFIG.startSpeed,
    scroll: 0,
    spawnTimer: 1.2,
    knifeTimer: 7,
    gateX: null, // the forest gate appears at the escape distance
    clouds: [],
    birds: [],
  };

  for (let i = 0; i < 7; i += 1) {
    world.clouds.push({ x: random() * 1400, y: 40 + random() * 130, s: 0.6 + random() * 0.9, v: 12 + random() * 18 });
  }
  for (let i = 0; i < 4; i += 1) {
    world.birds.push({ x: random() * 1400, y: 90 + random() * 120, phase: random() * 6 });
  }

  world.reset = function reset() {
    world.distance = 0;
    world.speed = CONFIG.startSpeed;
    world.scroll = 0;
    world.spawnTimer = 1.2;
    world.knifeTimer = 7;
    world.gateX = null;
  };

  world.dayPalette = function dayPalette() {
    const stops = CONFIG.dayStops;
    const d = world.distance;
    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i += 1) {
      if (d >= stops[i].at && d <= stops[i + 1].at) {
        a = stops[i];
        b = stops[i + 1];
        break;
      }
    }
    const span = Math.max(1, b.at - a.at);
    const t = Math.min(1, Math.max(0, (d - a.at) / span));
    const mix = (c1, c2) => {
      const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
      const u = p(c1);
      const v = p(c2);
      return `rgb(${u.map((n, i) => Math.round(n + (v[i] - n) * t)).join(',')})`;
    };
    return { top: mix(a.sky[0], b.sky[0]), bottom: mix(a.sky[1], b.sky[1]), sun: mix(a.sun, b.sun) };
  };

  world.update = function update(dt, hazards) {
    world.speed = Math.min(CONFIG.maxSpeed, CONFIG.startSpeed + world.distance * CONFIG.speedPerMetre);
    const move = world.speed * dt;
    world.scroll += move;
    world.distance += move / CONFIG.pxPerMetre;

    for (const c of world.clouds) {
      c.x -= (c.v + world.speed * 0.05) * dt;
      if (c.x < -160) {
        c.x = 1320 + random() * 200;
        c.y = 40 + random() * 130;
      }
    }
    for (const b of world.birds) {
      b.x -= (world.speed * 0.35 + 40) * dt;
      b.phase += dt * 6;
      if (b.x < -60) {
        b.x = 1340;
        b.y = 90 + random() * 120;
      }
    }

    // The forest gate: once the escape distance is near, it rolls in.
    if (world.distance >= CONFIG.escapeDistance - 30 && world.gateX === null) {
      world.gateX = 1400;
    }
    if (world.gateX !== null) world.gateX -= move;

    // Spawner: an obstacle, sometimes with a corn arc over it.
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0 && world.gateX === null) {
      const kind = pick(random, OBSTACLE_KINDS);
      const x = 1320;
      hazards.spawnObstacle(kind, x);
      if (random() < 0.62) {
        const n = 3 + Math.floor(random() * 2);
        for (let i = 0; i < n; i += 1) {
          const cx = x + 120 + i * 46;
          const cy = CONFIG.groundY - 150 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 70;
          hazards.spawnPickup('corn', cx, cy);
        }
      }
      if (random() < 0.16) hazards.spawnPickup('feather', x + 220, CONFIG.groundY - 170);
      const speedT = (world.speed - CONFIG.startSpeed) / (CONFIG.maxSpeed - CONFIG.startSpeed);
      world.spawnTimer = range(random, CONFIG.spawnMin, CONFIG.spawnMax) * (1 - speedT * 0.35);
    }

    // Knives fall on their own timer.
    world.knifeTimer -= dt;
    if (world.knifeTimer <= 0 && world.gateX === null) {
      hazards.spawnKnife(560 + random() * 500);
      world.knifeTimer = range(random, CONFIG.knifeEveryMin, CONFIG.knifeEveryMax);
    }
  };

  world.drawBackground = function drawBackground(ctx, time) {
    const pal = world.dayPalette();
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(1, pal.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // Sun or moon.
    ctx.fillStyle = pal.sun;
    ctx.beginPath();
    ctx.arc(1120, 92, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(1120, 92, 56, 0, Math.PI * 2);
    ctx.fill();

    // Clouds.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const c of world.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 34 * c.s, c.y + 6, 36 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant birds.
    ctx.strokeStyle = 'rgba(40, 40, 40, 0.6)';
    ctx.lineWidth = 2;
    for (const b of world.birds) {
      const flap = Math.sin(b.phase) * 5;
      ctx.beginPath();
      ctx.moveTo(b.x - 10, b.y + flap);
      ctx.quadraticCurveTo(b.x, b.y - 4, b.x + 10, b.y + flap);
      ctx.stroke();
    }

    // Far hills.
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= CONFIG.width; x += 80) {
      ctx.lineTo(x, 500 + Math.sin((x + world.scroll * 0.2) / 260) * 22);
    }
    ctx.lineTo(CONFIG.width, CONFIG.height);
    ctx.lineTo(0, CONFIG.height);
    ctx.closePath();
    ctx.fill();

    // Barn and fence, mid-ground.
    const barnX = 980 - ((world.scroll * 0.45) % 1500);
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(barnX, 420, 150, 130);
    ctx.fillStyle = '#7e2d22';
    ctx.beginPath();
    ctx.moveTo(barnX - 12, 420);
    ctx.lineTo(barnX + 75, 368);
    ctx.lineTo(barnX + 162, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f1de';
    ctx.fillRect(barnX + 58, 480, 34, 70);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i += 1) {
      const fx = ((i * 340 - world.scroll * 0.7) % 1360 + 1360) % 1360 - 40;
      ctx.beginPath();
      ctx.moveTo(fx, 560);
      ctx.lineTo(fx, 606);
      ctx.moveTo(fx + 60, 560);
      ctx.lineTo(fx + 60, 606);
      ctx.moveTo(fx - 10, 572);
      ctx.lineTo(fx + 70, 572);
      ctx.moveTo(fx - 10, 592);
      ctx.lineTo(fx + 70, 592);
      ctx.stroke();
    }

    // Ground.
    ctx.fillStyle = '#8a6d3b';
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);
    ctx.fillStyle = '#6f9e4f';
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 14);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i += 1) {
      const gx = ((i * 97 - world.scroll) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(gx, CONFIG.groundY + 24);
      ctx.lineTo(gx + 14, CONFIG.groundY + 24);
      ctx.stroke();
    }

    // The forest gate at the end of the run.
    if (world.gateX !== null) {
      const gx = world.gateX;
      ctx.fillStyle = '#2d6a4f';
      ctx.fillRect(gx, 420, 26, 200);
      ctx.fillRect(gx + 150, 420, 26, 200);
      ctx.fillStyle = '#40916c';
      ctx.beginPath();
      ctx.arc(gx + 88, 430, 96, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#f4f1de';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOREST', gx + 88, 400);
    }
  };

  return world;
}
