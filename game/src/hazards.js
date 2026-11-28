// Turkey Escape — hazards and pickups: fences, hay bales, hot ovens,
// washing lines, falling carving knives, corn and golden feathers.
import { CONFIG } from './config.js';

export const HAZARD_KINDS = {
  fence: { w: 46, h: 72, slideUnder: false },
  hay: { w: 74, h: 96, slideUnder: false },
  oven: { w: 88, h: 122, slideUnder: false },
  line: { w: 60, h: 118, slideUnder: true }, // slide under the sheet
};

export function createHazards() {
  const list = {
    obstacles: [],
    pickups: [],
    knives: [],
  };

  list.reset = function reset() {
    list.obstacles = [];
    list.pickups = [];
    list.knives = [];
  };

  list.spawnObstacle = function spawnObstacle(kind, x) {
    list.obstacles.push({ kind, x, passed: false, ...HAZARD_KINDS[kind] });
  };

  list.spawnPickup = function spawnPickup(kind, x, y) {
    list.pickups.push({ kind, x, y, phase: Math.random() * 6, taken: false });
  };

  list.spawnKnife = function spawnKnife(x) {
    // Telegraph first: it hangs in the air, then drops.
    list.knives.push({ x, y: -40, vy: 0, state: 'telegraph', timer: 0.7, stuck: 0 });
  };

  list.update = function update(dt, speed, groundY) {
    const move = speed * dt;
    for (const o of list.obstacles) o.x -= move;
    for (const p of list.pickups) {
      p.x -= move;
      p.phase += dt * 4;
    }
    for (const k of list.knives) {
      if (k.state === 'telegraph') {
        k.timer -= dt;
        if (k.timer <= 0) {
          k.state = 'falling';
          k.vy = 60;
        }
      } else if (k.state === 'falling') {
        k.vy += 4200 * dt;
        k.y += k.vy * dt;
        if (k.y >= groundY - 96) {
          k.y = groundY - 96;
          k.state = 'stuck';
          k.stuck = 1.4;
        }
      } else {
        k.stuck -= dt;
      }
      k.x -= move * 0.35; // a stuck knife still scrolls with the world
    }
    list.obstacles = list.obstacles.filter((o) => o.x > -140);
    list.pickups = list.pickups.filter((p) => p.x > -60 && !p.taken);
    list.knives = list.knives.filter((k) => k.state !== 'stuck' || k.stuck > 0);
  };

  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  list.checkHits = function checkHits(turkeyBox, groundY) {
    const hits = [];
    for (const o of list.obstacles) {
      const box = { x: o.x, y: groundY - o.h, w: o.w, h: o.h };
      if (hit(turkeyBox, box)) hits.push({ type: 'obstacle', item: o });
    }
    for (const k of list.knives) {
      if (k.state === 'falling' || k.state === 'stuck') {
        const box = { x: k.x - 8, y: k.y, w: 26, h: 96 };
        if (hit(turkeyBox, box)) hits.push({ type: 'knife', item: k });
      }
    }
    return hits;
  };

  list.checkPickups = function checkPickups(turkeyBox) {
    const got = [];
    for (const p of list.pickups) {
      const box = { x: p.x - 18, y: p.y - 18, w: 36, h: 36 };
      if (!p.taken && hit(turkeyBox, box)) {
        p.taken = true;
        got.push(p);
      }
    }
    return got;
  };

  list.draw = function draw(ctx, groundY, time) {
    // Pickups.
    for (const p of list.pickups) {
      const bob = Math.sin(p.phase) * 5;
      if (p.kind === 'corn') {
        ctx.save();
        ctx.translate(p.x, p.y + bob);
        ctx.fillStyle = '#f7c948';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 18, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8a91c';
        for (let r = -1; r <= 1; r += 1) {
          ctx.beginPath();
          ctx.ellipse(r * 6, 0, 2, 14, 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#5da244';
        ctx.beginPath();
        ctx.moveTo(-10, 12);
        ctx.lineTo(-18, 26);
        ctx.lineTo(-2, 18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y + bob);
        ctx.rotate(Math.sin(p.phase * 0.7) * 0.25);
        ctx.fillStyle = '#ffd750';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.ellipse(0, -4, 4, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Obstacles.
    for (const o of list.obstacles) {
      const x = o.x;
      const top = groundY - o.h;
      if (o.kind === 'fence') {
        ctx.fillStyle = '#8a6d3b';
        ctx.fillRect(x, top, 8, o.h);
        ctx.fillRect(x + 38, top, 8, o.h);
        ctx.fillRect(x - 4, top + 12, 54, 8);
        ctx.fillRect(x - 4, top + 36, 54, 8);
      } else if (o.kind === 'hay') {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.arc(x + 37, top + 48, 42, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x - 5, top + 46, 84, 50);
        ctx.strokeStyle = '#b98430';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + 37, top + 48, 30, Math.PI, 0);
        ctx.stroke();
      } else if (o.kind === 'oven') {
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(x, top, o.w, o.h);
        ctx.fillStyle = '#2b2b2b';
        ctx.fillRect(x + 10, top + 14, o.w - 20, 60);
        const flick = 0.7 + Math.sin(time * 11 + x) * 0.3;
        ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flick)}, 40, ${flick})`;
        ctx.beginPath();
        ctx.ellipse(x + o.w / 2, top + 44, 22, 16 + 6 * flick, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(x + o.w / 2 - 4, top - 22, 8, 24);
      } else if (o.kind === 'line') {
        ctx.fillStyle = '#6b4a2f';
        ctx.fillRect(x, top, 6, o.h);
        ctx.fillRect(x + 54, top, 6, o.h);
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, top + 8);
        ctx.lineTo(x + 60, top + 8);
        ctx.stroke();
        ctx.fillStyle = '#f4f1de';
        ctx.fillRect(x + 8, top + 8, 44, 46);
        ctx.fillStyle = '#e07a5f';
        ctx.fillRect(x + 8, top + 8, 44, 10);
      }
    }

    // Knives: telegraph shadow + glint, then the falling blade.
    for (const k of list.knives) {
      if (k.state === 'telegraph') {
        const pulse = 0.5 + Math.sin(time * 16) * 0.4;
        ctx.fillStyle = `rgba(210, 59, 46, ${pulse})`;
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', k.x, groundY - 130);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(k.x, groundY + 4, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(k.x, k.y + 48);
        ctx.rotate(0.12);
        ctx.fillStyle = '#c0c0c0';
        ctx.beginPath();
        ctx.moveTo(0, -48);
        ctx.lineTo(10, -8);
        ctx.lineTo(6, 34);
        ctx.lineTo(-6, 34);
        ctx.lineTo(-10, -8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(-7, 34, 14, 16);
        ctx.restore();
      }
    }
  };

  return list;
}
