// Turkey Escape — the turkey: physics, animation and drawing. The bird
// is drawn from canvas shapes only, so the game needs no image files.
import { CONFIG } from './config.js';

export function createTurkey() {
  const turkey = {
    x: CONFIG.playerX,
    y: CONFIG.groundY,
    vy: 0,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    runPhase: 0,
    squash: 0,
    shield: false,
    // Hitbox, in pixels relative to the bird's feet.
    width: 74,
    height: 86,
  };

  function onGround() {
    return turkey.y >= CONFIG.groundY;
  }

  turkey.reset = function reset() {
    turkey.y = CONFIG.groundY;
    turkey.vy = 0;
    turkey.jumps = 0;
    turkey.sliding = false;
    turkey.slideTimer = 0;
    turkey.shield = false;
    turkey.squash = 0;
  };

  turkey.jump = function jump(audio) {
    if (onGround()) {
      turkey.vy = CONFIG.jumpVelocity;
      turkey.jumps = 1;
      turkey.sliding = false;
      audio.jump();
      return true;
    }
    if (turkey.jumps === 1) {
      turkey.vy = CONFIG.doubleJumpVelocity;
      turkey.jumps = 2;
      audio.doubleJump();
      return true;
    }
    return false;
  };

  turkey.slide = function slide(audio) {
    if (onGround() && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = CONFIG.slideTime;
      audio.slide();
    }
  };

  turkey.update = function update(dt, speed) {
    turkey.runPhase += dt * (6 + speed / 90);
    if (turkey.squash > 0) turkey.squash = Math.max(0, turkey.squash - dt * 4);
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (!onGround() || turkey.vy !== 0) {
      turkey.vy += CONFIG.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= CONFIG.groundY) {
        turkey.y = CONFIG.groundY;
        turkey.vy = 0;
        turkey.jumps = 0;
        turkey.squash = 1;
      }
    }
  };

  turkey.hitbox = function hitbox() {
    if (turkey.sliding) return { x: turkey.x - 38, y: turkey.y - 42, w: 92, h: 42 };
    const air = !onGround();
    return { x: turkey.x - 34, y: turkey.y - (air ? 96 : 86), w: 72, h: air ? 96 : 86 };
  };

  turkey.draw = function draw(ctx, time, invulnerable) {
    if (invulnerable && Math.floor(time * 14) % 2 === 0) return; // flashing
    const bob = onGround() && !turkey.sliding ? Math.sin(turkey.runPhase * 2) * 3 : 0;
    const squashY = 1 - turkey.squash * 0.14;
    const squashX = 1 + turkey.squash * 0.12;
    ctx.save();
    ctx.translate(turkey.x, turkey.y + bob);
    ctx.scale(squashX, squashY);

    // Tail fan.
    ctx.fillStyle = '#8d5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.rotate(i * 0.32 - 0.5);
      ctx.beginPath();
      ctx.ellipse(-34, -52, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#a9713a' : '#8d5a2b';
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.ellipse(0, -44, 40, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing (flaps while running or flying).
    const flap = Math.sin(turkey.runPhase * 2.2) * 0.5 - 0.2;
    ctx.save();
    ctx.translate(-6, -46);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 15, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Neck and head.
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.ellipse(26, -82, 11, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(33, -102, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(44, -104);
    ctx.lineTo(58, -99);
    ctx.lineTo(44, -95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(40, -92, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(37, -105, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    const step = Math.sin(turkey.runPhase * 2);
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + step * 10, 0);
    ctx.moveTo(10, -14);
    ctx.lineTo(10 - step * 10, 0);
    ctx.stroke();

    // Shield glow.
    if (turkey.shield) {
      ctx.strokeStyle = 'rgba(255, 215, 80, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -52, 62, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  return turkey;
}
