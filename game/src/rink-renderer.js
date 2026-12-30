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
  // Free-guard zone shaded gold: guards here are protected early in the end.
  ctx.fillStyle = 'rgba(245,185,33,0.20)';
  ctx.fillRect(HOG_LINE_X + 4, SHEET.y + 34, HOUSE.x - HOUSE.r12 - HOG_LINE_X - 8, SHEET.h - 68);
  ctx.fillStyle = '#8a6d00'; ctx.font = '900 19px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('FREE-GUARD ZONE', (HOG_LINE_X + HOUSE.x - HOUSE.r12) / 2, SHEET.y + 60);
  ctx.font = '800 14px Trebuchet MS, sans-serif'; ctx.fillStyle = 'rgba(138,109,0,0.85)';
  ctx.fillText('guards protected · first 4 stones', (HOG_LINE_X + HOUSE.x - HOUSE.r12) / 2, SHEET.y + 82);
  ctx.fillStyle = '#2456a6'; ctx.font = '800 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_LINE_X, SHEET.y + 30);
  ctx.textAlign = 'right'; ctx.fillText('BACK LINE', BACK_LINE_X - 10, SHEET.y + 30); ctx.textAlign = 'center';
  // Venue boards along the top of the sheet fill the empty ice with the
  // occasion: tour stop, rival, and the hammer stakes.
  ctx.fillStyle = state.stop.banner;
  ctx.beginPath(); ctx.roundRect(SHEET.x + 16, SHEET.y + 14, 196, 40, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px Trebuchet MS, sans-serif';
  ctx.fillText(state.stop.name, SHEET.x + 114, SHEET.y + 41);
  // Painted centre-ice crest on the delivery end, so no ice reads empty.
  ctx.strokeStyle = 'rgba(36,86,166,0.30)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(196, HOUSE.y, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,38,61,0.30)';
  ctx.beginPath(); ctx.arc(196, HOUSE.y, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(16,38,63,0.38)'; ctx.font = '900 40px Trebuchet MS, sans-serif';
  ctx.fillText('H&H', 196, HOUSE.y + 2);
  ctx.font = '900 15px Trebuchet MS, sans-serif';
  ctx.fillText('CURLING', 196, HOUSE.y + 28);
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
  ctx.fillStyle = 'rgba(16,38,63,0.30)';
  ctx.beginPath(); ctx.ellipse(stone.x + 5, stone.y + 7, STONE_R, STONE_R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(stone.x - 7, stone.y - 8, 3, stone.x, stone.y, STONE_R + 2);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.65, '#c9d4de'); body.addColorStop(1, '#7e93a6');
  circle(ctx, stone.x, stone.y, STONE_R, body);
  // Team-coloured running band so ownership reads at a glance, even small.
  ctx.strokeStyle = team.color; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#42586e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, stone.x, stone.y, 12.5, team.color);
  ctx.strokeStyle = team.dark; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stone.x - 10, stone.y + 2);
  ctx.quadraticCurveTo(stone.x, stone.y - 13, stone.x + 10, stone.y + 2);
  ctx.stroke();
  if (stone.num) {
    ctx.fillStyle = '#ffffff'; ctx.font = '900 14px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(stone.num), stone.x, stone.y + 12);
  }
  if (isShotRock) {
    ctx.strokeStyle = '#10263f'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R + 8, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#10263f';
    ctx.beginPath(); ctx.roundRect(stone.x - 52, stone.y - STONE_R - 38, 104, 24, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SHOT ROCK', stone.x, stone.y - STONE_R - 21);
  }
}

// Two sweepers flanking the running stone, brooms down when sweeping.
// Big bodies, big brush heads, and a shouted call so the mechanic reads
// even in a 256px screenshot cell.
export function drawSweepers(ctx, stone, sweeping, time) {
  if (!stone || !stone.live) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 8) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  for (const side of [-1, 1]) {
    const x = stone.x + ux * 34 - uy * side * 56;
    const y = stone.y + uy * 34 + ux * side * 56;
    const bob = Math.sin(time * 14 + side * 2) * (sweeping ? 7 : 2);
    ctx.fillStyle = 'rgba(16,38,63,0.25)';
    ctx.beginPath(); ctx.ellipse(x + 3, y + bob + 6, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(stone.x + ux * 22, stone.y + uy * 22); ctx.stroke();
    ctx.fillStyle = sweeping ? '#f5b921' : '#9fc6e8';
    ctx.save();
    ctx.translate(stone.x + ux * 14, stone.y + uy * 14);
    ctx.rotate(Math.atan2(uy, ux));
    ctx.beginPath(); ctx.roundRect(-9, -24, 18, 48, 7); ctx.fill();
    ctx.restore();
    circle(ctx, x, y + bob, 17, TEAM[stone.team].color);
    ctx.strokeStyle = TEAM[stone.team].dark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y + bob, 17, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x, y + bob - 4, 10, '#f2c9a4');
  }
  if (sweeping) {
    ctx.fillStyle = '#d7263d';
    ctx.beginPath(); ctx.roundRect(stone.x - 58, stone.y - 92, 116, 34, 17); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 21px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SWEEP! 🧹', stone.x, stone.y - 68);
  }
}

// The skip stands in the house holding the broom you aim at.
export function drawSkipBroom(ctx, aimY) {
  const x = HOUSE.x + 86, y = Math.max(SHEET.y + 70, Math.min(SHEET.y + SHEET.h - 70, aimY));
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 34, y - 46); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#f5b921';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 22, 16, 44, 6); ctx.fill();
  circle(ctx, x + 44, y - 58, 18, '#d7263d');
  ctx.strokeStyle = '#8f1224'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 44, y - 58, 18, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + 44, y - 63, 10.5, '#f2c9a4');
  ctx.fillStyle = '#10263f'; ctx.font = '900 16px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SKIP', x + 40, y - 30);
  ctx.fillText('BROOM', x + 4, y + 42);
}

// The deliverer crouched in the hack while you aim, stone in hand.
export function drawDeliverer(ctx, team, time) {
  const bob = Math.sin(time * 2.4) * 2;
  ctx.fillStyle = 'rgba(16,38,63,0.25)';
  ctx.beginPath(); ctx.ellipse(HACK.x - 52, HACK.y + 10, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33475e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(HACK.x - 58, HACK.y + 16); ctx.lineTo(HACK.x - 30, HACK.y - 2 + bob); ctx.stroke();
  circle(ctx, HACK.x - 46, HACK.y - 14 + bob, 19, TEAM[team].color);
  ctx.strokeStyle = TEAM[team].dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(HACK.x - 46, HACK.y - 14 + bob, 19, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, HACK.x - 46, HACK.y - 20 + bob, 11, '#f2c9a4');
  ctx.fillStyle = '#10263f'; ctx.font = '900 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(team === 0 ? 'YOU THROW' : 'THEY THROW', HACK.x - 18, HACK.y + 52);
}

// Pulsing target ring on the stone a called shot is aimed at.
export function drawTargetRing(ctx, stone, time) {
  if (!stone || !stone.live) return;
  const r = STONE_R + 14 + Math.sin(time * 5) * 4;
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, r + 5, 0, Math.PI * 2); ctx.stroke();
}

// Championship confetti over the house when the tour is won.
export function drawConfetti(ctx, time) {
  let seed = 99;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const colors = ['#d7263d', '#f5b921', '#2f6fd0', '#2e9e62', '#ffffff'];
  for (let i = 0; i < 130; i++) {
    const x = SHEET.x + rnd() * SHEET.w;
    const y = SHEET.y + ((rnd() * SHEET.h + time * (24 + rnd() * 30)) % SHEET.h);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rnd() * Math.PI + time);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
}
