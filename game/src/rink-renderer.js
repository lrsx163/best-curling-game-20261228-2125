// Rink renderer: the sheet from above — pebbled ice, painted house,
// granite stones with coloured handles, brush trail, sweepers, crowd.
import { SHEET, HOUSE, HACK, HOG_LINE_X, BACK_LINE_X, STONE_R } from './sheet-geometry.js';

export const TEAM = [
  { name: 'YOU', color: '#d7263d', dark: '#8f1224' },
  { name: 'RIVAL', color: '#f5b921', dark: '#9a6d05' },
];

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function drawArena(ctx, state) {
  const { stop } = state;
  ctx.fillStyle = '#10263f'; ctx.fillRect(0, 0, 1280, 800);
  // Crowd banks top and bottom, denser at bigger venues.
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const heads = Math.floor(340 * stop.crowd) + 60;
  for (let i = 0; i < heads; i++) {
    const top = i % 2 === 0;
    const x = rnd() * 1280, y = top ? 2 + rnd() * 16 : 778 + rnd() * 18;
    ctx.fillStyle = ['#e8b08a', '#c97e56', '#8a5638', '#f2c9a4'][i % 4];
    circle(ctx, x, y, 4.4, ctx.fillStyle);
    ctx.fillStyle = ['#d7263d', '#f5b921', '#3a86c8', '#eaf4ff', '#2e7d5b'][i % 5];
    ctx.fillRect(x - 4.4, y + 3.4, 8.8, 5);
  }
  ctx.fillStyle = stop.banner;
  ctx.fillRect(0, 96, 1280, 7); ctx.fillRect(0, 769, 1280, 7);
}

export function drawSheet(ctx, state) {
  const g = ctx.createLinearGradient(SHEET.x, 0, SHEET.x + SHEET.w, 0);
  g.addColorStop(0, '#eef7ff'); g.addColorStop(0.55, '#dceefb'); g.addColorStop(1, '#cfe6f8');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.fill();
  ctx.strokeStyle = '#7fb2dd'; ctx.lineWidth = 3; ctx.stroke();
  // Pebble speckle, deterministic so screenshots are stable.
  let seed = 31;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  ctx.fillStyle = 'rgba(120,170,215,0.35)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(SHEET.x + rnd() * SHEET.w, SHEET.y + rnd() * SHEET.h, 2, 2);
  }
  // Painted lines: hog, tee, back, centre.
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(HOG_LINE_X, SHEET.y + 8); ctx.lineTo(HOG_LINE_X, SHEET.y + SHEET.h - 8); ctx.stroke();
  ctx.strokeStyle = '#2456a6'; ctx.lineWidth = 4;
  for (const x of [HOUSE.x, BACK_LINE_X]) {
    ctx.beginPath(); ctx.moveTo(x, SHEET.y + 8); ctx.lineTo(x, SHEET.y + SHEET.h - 8); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(36,86,166,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(SHEET.x + 10, HOUSE.y); ctx.lineTo(SHEET.x + SHEET.w - 10, HOUSE.y); ctx.stroke();
  ctx.fillStyle = '#2456a6'; ctx.font = '800 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_LINE_X, SHEET.y + 30);
  ctx.textAlign = 'right'; ctx.fillText('BACK LINE', BACK_LINE_X - 10, SHEET.y + 30); ctx.textAlign = 'center';
  drawHouse(ctx);
  // Hack: two footholds the delivery slides from.
  ctx.fillStyle = '#33475e';
  ctx.beginPath(); ctx.roundRect(HACK.x - 34, HACK.y - 30, 16, 60, 6); ctx.fill();
  ctx.fillStyle = '#eaf4ff'; ctx.font = '800 15px Trebuchet MS, sans-serif';
  ctx.save(); ctx.translate(HACK.x - 26, HACK.y); ctx.rotate(-Math.PI / 2);
  ctx.fillText('HACK', 0, 5); ctx.restore();
  ctx.fillStyle = 'rgba(16,38,63,0.55)'; ctx.font = '900 26px Trebuchet MS, sans-serif';
  ctx.fillText(state.stop.name, 470, SHEET.y + SHEET.h - 22);
}

function drawHouse(ctx) {
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r12, '#2f6fd0');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r12 - 13, '#f4faff');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r8, '#d7263d');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r8 - 12, '#f4faff');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r4, '#2f6fd0');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.button, '#ffffff');
  ctx.strokeStyle = '#10263f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.r12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#10263f'; ctx.font = '900 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('12 FT', HOUSE.x, HOUSE.y - HOUSE.r12 + 24);
  ctx.fillText('BUTTON', HOUSE.x, HOUSE.y + 5);
}

export function drawBrushTrail(ctx, trail) {
  for (const p of trail) {
    ctx.fillStyle = `rgba(255,255,255,${0.85 * p.life})`;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 26, 13, p.angle, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(90,150,205,${0.55 * p.life})`; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x - 20, p.y + i * 5);
      ctx.lineTo(p.x + 20, p.y + i * 5 + (i % 2 ? 3 : -3));
      ctx.stroke();
    }
  }
}

export function drawStone(ctx, stone, isShotRock = false) {
  if (!stone.live) return;
  const team = TEAM[stone.team];
  ctx.fillStyle = 'rgba(16,38,63,0.28)';
  ctx.beginPath(); ctx.ellipse(stone.x + 4, stone.y + 6, STONE_R, STONE_R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(stone.x - 6, stone.y - 7, 3, stone.x, stone.y, STONE_R + 2);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.65, '#c9d4de'); body.addColorStop(1, '#7e93a6');
  circle(ctx, stone.x, stone.y, STONE_R, body);
  ctx.strokeStyle = '#42586e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, stone.x, stone.y, 10.5, team.color);
  ctx.strokeStyle = team.dark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stone.x - 8, stone.y);
  ctx.quadraticCurveTo(stone.x, stone.y - 11, stone.x + 8, stone.y);
  ctx.stroke();
  if (isShotRock) {
    ctx.strokeStyle = '#10263f'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}

// Two sweepers flanking the running stone, brooms down when sweeping.
export function drawSweepers(ctx, stone, sweeping, time) {
  if (!stone || !stone.live) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 8) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  for (const side of [-1, 1]) {
    const x = stone.x + ux * 26 - uy * side * 42;
    const y = stone.y + uy * 26 + ux * side * 42;
    const bob = Math.sin(time * 14 + side) * (sweeping ? 5 : 2);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(stone.x + ux * 16, stone.y + uy * 16); ctx.stroke();
    ctx.fillStyle = sweeping ? '#f5b921' : '#9fc6e8';
    ctx.beginPath(); ctx.roundRect(stone.x + ux * 8 - 13, stone.y + uy * 8 - 6, 26, 12, 5); ctx.fill();
    circle(ctx, x, y + bob, 11, TEAM[stone.team].color);
    circle(ctx, x, y + bob - 3, 6.5, '#f2c9a4');
  }
}

// The skip stands in the house holding the broom you aim at.
export function drawSkipBroom(ctx, aimY) {
  const x = HOUSE.x + 96, y = Math.max(SHEET.y + 60, Math.min(SHEET.y + SHEET.h - 60, aimY));
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 26, y - 34); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#f5b921';
  ctx.beginPath(); ctx.roundRect(x - 6, y - 16, 13, 32, 5); ctx.fill();
  circle(ctx, x + 34, y - 44, 13, '#d7263d');
  circle(ctx, x + 34, y - 48, 7.5, '#f2c9a4');
  ctx.fillStyle = '#10263f'; ctx.font = '900 14px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BROOM', x + 8, y + 34);
}
