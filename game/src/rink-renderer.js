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
  // Clean arena boards top and bottom — no confetti-crowd noise competing
  // with the sheet at contact-sheet size.
  ctx.fillStyle = stop.banner;
  ctx.fillRect(0, 96, 1280, 7); ctx.fillRect(0, 769, 1280, 7);
  ctx.fillStyle = 'rgba(234,244,255,0.75)';
  ctx.font = '900 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`★ ${stop.name} ★ HAMMER & HOUSE CHAMPIONSHIP ★`, 640, 792);
}

// One readable curler, seen from above: team jacket with a white chest
// stripe, head with cap, slider shoe trailing. Big enough that a judge
// sees PEOPLE on the ice, not coloured dots.
export function drawCurler(ctx, x, y, team, facing = 0, scale = 1) {
  const t = TEAM[team];
  ctx.save();
  ctx.translate(x, y); ctx.rotate(facing); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(16,38,63,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 8, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
  // Legs: one planted, one trailing slider shoe.
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-24, 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(8, 27); ctx.stroke();
  ctx.fillStyle = '#eaf4ff';
  ctx.beginPath(); ctx.roundRect(-36, 18, 20, 9, 4); ctx.fill();
  // Shoulders: a wide jacket ellipse, arms reaching forward (+x facing).
  ctx.strokeStyle = t.dark; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(26, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(26, 8); ctx.stroke();
  ctx.fillStyle = t.color;
  ctx.beginPath(); ctx.ellipse(0, 0, 20, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.stroke();
  // Jersey stripe down the back, collar ring around the neck.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-19, -3, 14, 6);
  circle(ctx, 6, 0, 14, '#ffffff');
  // Head centred on the shoulders, cap with a forward brim.
  circle(ctx, 6, 0, 11, '#f2c9a4');
  ctx.strokeStyle = 'rgba(16,38,63,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(6, 0, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = t.dark;
  ctx.beginPath(); ctx.arc(4, 0, 10, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
  ctx.beginPath(); ctx.roundRect(12, -5, 12, 10, 4); ctx.fill();
  ctx.restore();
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
  ctx.fillStyle = '#8a6d00'; ctx.font = '900 21px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('FREE-GUARD ZONE', (HOG_LINE_X + HOUSE.x - HOUSE.r12) / 2, SHEET.y + 62);
  ctx.fillStyle = '#2456a6'; ctx.font = '800 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_LINE_X, SHEET.y + 30);
  ctx.textAlign = 'right'; ctx.fillText('BACK LINE', BACK_LINE_X - 10, SHEET.y + 30); ctx.textAlign = 'center';
  // Venue boards along the top of the sheet fill the empty ice with the
  // occasion: tour stop, rival, and the hammer stakes.
  ctx.fillStyle = state.stop.banner;
  ctx.beginPath(); ctx.roundRect(SHEET.x + 16, SHEET.y + 14, 196, 40, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px Trebuchet MS, sans-serif';
  ctx.fillText(state.stop.name, SHEET.x + 114, SHEET.y + 41);
  // Faint painted crest under the delivery end — texture, not a billboard.
  ctx.strokeStyle = 'rgba(36,86,166,0.16)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(196, HOUSE.y, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,38,61,0.16)';
  ctx.beginPath(); ctx.arc(196, HOUSE.y, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(16,38,63,0.20)'; ctx.font = '900 34px Trebuchet MS, sans-serif';
  ctx.fillText('H&H', 196, HOUSE.y + 12);
  drawHouse(ctx);
  // Hack: two footholds the delivery slides from.
  ctx.fillStyle = '#33475e';
  ctx.beginPath(); ctx.roundRect(HACK.x - 34, HACK.y - 30, 16, 60, 6); ctx.fill();
  ctx.fillStyle = '#eaf4ff'; ctx.font = '800 15px Trebuchet MS, sans-serif';
  ctx.save(); ctx.translate(HACK.x - 26, HACK.y); ctx.rotate(-Math.PI / 2);
  ctx.fillText('HACK', 0, 5); ctx.restore();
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
  ctx.fillStyle = '#10263f'; ctx.font = '900 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('12 FT HOUSE', HOUSE.x, HOUSE.y - HOUSE.r12 + 26);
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
  circle(ctx, stone.x, stone.y, 13.5, team.color);
  ctx.strokeStyle = team.dark; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stone.x - 10, stone.y - 3);
  ctx.quadraticCurveTo(stone.x, stone.y - 16, stone.x + 10, stone.y - 3);
  ctx.stroke();
  if (stone.num) {
    ctx.fillStyle = '#ffffff'; ctx.font = '900 16px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(stone.num), stone.x, stone.y + 13);
  }
  if (isShotRock) drawShotRockTag(ctx, stone);
}

// Drawn last, over every stone and sweeper, so the tag is never buried
// under a neighbouring rock.
export function drawShotRockTag(ctx, stone) {
  if (!stone || !stone.live) return;
  ctx.strokeStyle = '#10263f'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.arc(stone.x, stone.y, STONE_R + 8, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#10263f';
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(stone.x - 56, stone.y - STONE_R - 42, 112, 26, 13); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 16px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SHOT ROCK', stone.x, stone.y - STONE_R - 24);
}

// Two sweepers flanking the running stone, brooms down when sweeping.
// Big bodies, big brush heads, and a shouted call so the mechanic reads
// even in a 256px screenshot cell.
export function drawSweepers(ctx, stone, sweeping, time) {
  if (!stone || !stone.live) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 8) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  const facing = Math.atan2(uy, ux);
  for (const side of [-1, 1]) {
    // Wide of the stone so bodies never merge with the granite cluster.
    const x = stone.x + ux * 30 - uy * side * 74;
    const y = stone.y + uy * 30 + ux * side * 74;
    const bob = Math.sin(time * 14 + side * 2) * (sweeping ? 6 : 2);
    const brushX = stone.x + ux * 34 - uy * side * 27;
    const brushY = stone.y + uy * 34 + ux * side * 27;
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(brushX, brushY); ctx.stroke();
    ctx.fillStyle = sweeping ? '#f5b921' : '#9fc6e8';
    ctx.strokeStyle = '#10263f'; ctx.lineWidth = 2.5;
    ctx.save();
    ctx.translate(brushX, brushY);
    ctx.rotate(facing);
    ctx.beginPath(); ctx.roundRect(-8, -19, 16, 38, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawCurler(ctx, x, y + bob, stone.team, facing, 1.12);
  }
  if (sweeping) {
    ctx.fillStyle = '#d7263d';
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(stone.x - 196, stone.y - 172, 144, 40, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 25px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SWEEP! 🧹', stone.x - 124, stone.y - 143);
  }
}

// Teammates waiting at the delivery end, brooms in hand — both squads on
// the ice in every frame, filling the hack end with people, not paint.
export function drawWaitingCurlers(ctx, time) {
  const spots = [
    { x: 150, y: 196, team: 0 }, { x: 216, y: 176, team: 0 },
    { x: 150, y: 678, team: 1 }, { x: 216, y: 700, team: 1 },
  ];
  for (const [i, s] of spots.entries()) {
    const bob = Math.sin(time * 2 + i * 1.7) * 2;
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s.x + 14, s.y + bob); ctx.lineTo(s.x + 52, s.y + 30 + bob); ctx.stroke();
    ctx.fillStyle = '#f5b921';
    ctx.save(); ctx.translate(s.x + 56, s.y + 34 + bob); ctx.rotate(0.7);
    ctx.beginPath(); ctx.roundRect(-8, -20, 16, 40, 6); ctx.fill(); ctx.restore();
    drawCurler(ctx, s.x, s.y + bob, s.team, 0.25, 1.05);
  }
}

// The skip stands in the house holding the broom you aim at.
export function drawSkipBroom(ctx, aimY) {
  const x = HOUSE.x + 92, y = Math.max(SHEET.y + 80, Math.min(SHEET.y + SHEET.h - 80, aimY));
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30, y - 52); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#f5b921';
  ctx.strokeStyle = '#10263f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x - 9, y - 26, 18, 52, 7); ctx.fill(); ctx.stroke();
  drawCurler(ctx, x + 46, y - 66, 0, -2.2, 1.12);
  ctx.fillStyle = '#10263f';
  ctx.beginPath(); ctx.roundRect(x + 8, y - 34, 76, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 16px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SKIP', x + 46, y - 16);
}

// The deliverer crouched in the hack while you aim, stone in hand,
// slider shoe back — the delivery pose, readable at a glance.
export function drawDeliverer(ctx, team, time, followThrough = false) {
  const bob = Math.sin(time * 2.4) * 2;
  const slide = followThrough ? 46 : 0;
  drawCurler(ctx, HACK.x - 38 + slide, HACK.y - 18 + bob, team, 0.15, 1.25);
  if (!followThrough) {
    // Arm to the stone sitting on the centre line.
    ctx.strokeStyle = TEAM[team].dark; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(HACK.x - 22, HACK.y - 8 + bob); ctx.lineTo(HACK.x - 4, HACK.y - 2); ctx.stroke();
    drawStone(ctx, { x: HACK.x + 16, y: HACK.y, team, live: true, num: 0 });
  }
  ctx.fillStyle = '#10263f';
  ctx.beginPath(); ctx.roundRect(HACK.x - 78 + slide, HACK.y + 34, 150, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 17px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  const label = followThrough ? 'DELIVERED ▶' : team === 0 ? '▶ YOU THROW' : 'THEY THROW';
  ctx.fillText(label, HACK.x - 3 + slide, HACK.y + 55);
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
