// Draws Aru's expressive illustrated portrait onto the HUD circular canvas
export function drawAruPortrait(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Warm golden aura backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 4, w * 0.5, h * 0.5, w * 0.55);
  bg.addColorStop(0, '#ffe394');
  bg.addColorStop(0.55, '#d47c24');
  bg.addColorStop(1, '#3d1d09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Flowing emerald nature scarf behind neck
  ctx.fillStyle = '#2dc76c';
  ctx.beginPath();
  ctx.moveTo(10, 56);
  ctx.quadraticCurveTo(32, 42, 54, 58);
  ctx.lineTo(58, 66);
  ctx.lineTo(6, 66);
  ctx.closePath();
  ctx.fill();

  // White/cream kurta shoulders with gold trim
  ctx.fillStyle = '#fff1d0';
  ctx.beginPath();
  ctx.ellipse(32, 62, 22, 16, 0, Math.PI, 0, false);
  ctx.fill();
  ctx.strokeStyle = '#d99829';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, 50);
  ctx.lineTo(32, 60);
  ctx.lineTo(42, 50);
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#c88052';
  ctx.fillRect(27, 41, 10, 10);

  // Hair back
  ctx.fillStyle = '#241712';
  ctx.beginPath();
  ctx.ellipse(32, 28, 18, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#d99262';
  ctx.beginPath();
  ctx.ellipse(32, 31, 13.5, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rosy cheeks
  ctx.fillStyle = 'rgba(219, 98, 72, 0.35)';
  ctx.beginPath();
  ctx.ellipse(23, 35, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(41, 35, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wavy front dark hair tufts
  ctx.fillStyle = '#211410';
  ctx.beginPath();
  ctx.arc(24, 19, 9, 0, Math.PI * 2);
  ctx.arc(34, 17, 10, 0, Math.PI * 2);
  ctx.arc(43, 22, 7.5, 0, Math.PI * 2);
  ctx.arc(19, 25, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Golden headband ribbon with small emerald gem
  ctx.strokeStyle = '#ffd96a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 22);
  ctx.quadraticCurveTo(32, 18, 46, 23);
  ctx.stroke();
  ctx.fillStyle = '#54f096';
  ctx.beginPath();
  ctx.arc(32, 20.5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(26.5, 31, 3.3, 3.8, 0, 0, Math.PI * 2);
  ctx.ellipse(37.5, 31, 3.3, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241309';
  ctx.beginPath();
  ctx.arc(27, 31.3, 2.1, 0, Math.PI * 2);
  ctx.arc(38, 31.3, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(26.2, 30.2, 0.9, 0, Math.PI * 2);
  ctx.arc(37.2, 30.2, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Warm confident smile
  ctx.strokeStyle = '#6c341d';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(32, 36.5, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}
