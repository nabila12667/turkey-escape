// Turkey Escape — the farmer: he chases from the left edge and grabs
// the turkey when the gap closes. His mood is drawn, not told.
export function createFarmer() {
  const farmer = {
    gap: 150, // px behind the turkey
    runPhase: 0,
    angry: 0, // 0..1, rises right after a stumble
  };

  farmer.reset = function reset(startGap) {
    farmer.gap = startGap;
    farmer.angry = 0;
  };

  farmer.update = function update(dt, speed, stumbling) {
    farmer.runPhase += dt * (7 + speed / 80);
    if (farmer.angry > 0) farmer.angry = Math.max(0, farmer.angry - dt * 0.5);
    if (!stumbling) farmer.gap = Math.min(420, farmer.gap + 9 * dt);
  };

  farmer.closeIn = function closeIn(px) {
    farmer.gap = Math.max(0, farmer.gap - px);
    farmer.angry = 1;
  };

  farmer.draw = function draw(ctx, turkeyX, groundY, time) {
    const x = turkeyX - farmer.gap;
    const bob = Math.sin(farmer.runPhase * 2) * 2;
    const step = Math.sin(farmer.runPhase * 2);
    ctx.save();
    ctx.translate(x, groundY + bob);

    // Legs (overalls).
    ctx.strokeStyle = '#3a4a6b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + step * 12, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - step * 12, 0);
    ctx.stroke();
    // Body: plaid shirt and overalls.
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-16, -92, 34, 44);
    ctx.fillStyle = '#3a4a6b';
    ctx.fillRect(-16, -62, 34, 14);
    // Arm reaching forward, pitchfork in hand.
    ctx.strokeStyle = '#e8b48a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(12, -84);
    ctx.lineTo(34, -70);
    ctx.stroke();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(34, -96);
    ctx.lineTo(44, -44);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(38, -96);
    ctx.lineTo(34, -108);
    ctx.moveTo(44, -96);
    ctx.lineTo(44, -110);
    ctx.moveTo(50, -96);
    ctx.lineTo(54, -108);
    ctx.stroke();
    // Head with straw hat.
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(4, -104, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(4, -112, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-6, -126, 20, 12);
    // Angry brows when close.
    if (farmer.angry > 0.3) {
      ctx.strokeStyle = '#1d1d1d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-2, -110);
      ctx.lineTo(4, -107);
      ctx.moveTo(12, -110);
      ctx.lineTo(6, -107);
      ctx.stroke();
    }
    ctx.restore();

    // "!" warning when he is about to grab the bird.
    if (farmer.gap < 60) {
      ctx.save();
      ctx.fillStyle = '#d23b2e';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + 4, groundY - 150 + Math.sin(time * 8) * 4);
      ctx.restore();
    }
  };

  return farmer;
}
