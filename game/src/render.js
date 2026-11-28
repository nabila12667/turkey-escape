// Turkey Escape — screens and HUD: the title, the in-run display, the
// caught and escaped endings, and the floating feedback text.
import { CONFIG } from './config.js';

export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.fillStyle = filled ? '#d23b2e' : 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-12, -6, -6, -14, 0, -6);
  ctx.bezierCurveTo(6, -14, 12, -6, 0, 6);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, game) {
  const pad = 24;
  // Score, top left.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(pad - 8, pad - 8, 250, 74);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${game.score}`, pad, pad + 26);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`🌽 ${game.corn}   BEST ${Math.max(game.best, game.score)}`, pad, pad + 56);

  // Distance progress, top centre.
  const barW = 420;
  const barX = (CONFIG.width - barW) / 2;
  const barY = pad + 6;
  const progress = Math.min(1, game.distance / CONFIG.escapeDistance);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(barX - 6, barY - 6, barW + 12, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(barX, barY, barW, 18);
  ctx.fillStyle = '#5da244';
  ctx.fillRect(barX, barY, barW * progress, 18);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(barX - 6, barY + 26, barW + 12, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(game.distance)} m / ${CONFIG.escapeDistance} m — THE FOREST`, barX + barW / 2, barY + 44);

  // Lives, top right.
  for (let i = 0; i < CONFIG.lives; i += 1) {
    drawHeart(ctx, CONFIG.width - pad - 20 - i * 36, pad + 18, 30, i < game.lives);
  }
  // Shield badge.
  if (game.turkey.shield) {
    ctx.fillStyle = '#ffd750';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('🛡 SHIELD', CONFIG.width - pad, pad + 64);
  }
  // Mute / pause hints, bottom right.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('M mute · P pause', CONFIG.width - pad, CONFIG.height - 16);
}

export function drawTitle(ctx, game, time) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.45)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('TURKEY ESCAPE', CONFIG.width / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText("Don't become Thanksgiving dinner!", CONFIG.width / 2, 240);
  // The farmer lurks in the corner of the title.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '22px sans-serif';
  ctx.fillText('The farmer is coming. Run for the forest — 1000 m to freedom.', CONFIG.width / 2, 300);

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.fillStyle = `rgba(255, 217, 77, ${pulse})`;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('PRESS SPACE OR TAP TO RUN', CONFIG.width / 2, 400);
  ctx.fillStyle = '#ffffff';
  ctx.font = '21px sans-serif';
  ctx.fillText('SPACE / ↑ jump (twice for a flap) · ↓ slide · dodge knives, ovens and fences', CONFIG.width / 2, 452);
  ctx.fillText('Grab corn for points and golden feathers for a shield.', CONFIG.width / 2, 484);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`BEST SCORE ${game.best}`, CONFIG.width / 2, 548);
}

export function drawEnd(ctx, game, kind) {
  ctx.fillStyle = kind === 'caught' ? 'rgba(60, 10, 5, 0.55)' : 'rgba(10, 40, 20, 0.5)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  if (kind === 'caught') {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('CAUGHT!', CONFIG.width / 2, 220);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('The farmer got you. Thanksgiving dinner it is…', CONFIG.width / 2, 280);
  } else {
    ctx.fillStyle = '#7be495';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('ESCAPED!', CONFIG.width / 2, 220);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('You made it to the forest. Dinner is cancelled!', CONFIG.width / 2, 280);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(`SCORE ${game.score}`, CONFIG.width / 2, 360);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    `${Math.floor(game.distance)} m run · ${game.corn} corn · ${game.time.toFixed(1)} s`,
    CONFIG.width / 2,
    406,
  );
  const pulse = 0.75 + Math.sin(performance.now() / 280) * 0.25;
  ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Press R or tap to run again', CONFIG.width / 2, 480);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CONFIG.width / 2, CONFIG.height / 2);
  ctx.font = '24px sans-serif';
  ctx.fillText('Press P to keep running', CONFIG.width / 2, CONFIG.height / 2 + 48);
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(f.text, f.x, f.y - f.age * 46);
  }
  ctx.globalAlpha = 1;
}
