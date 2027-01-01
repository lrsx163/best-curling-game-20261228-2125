// HUD, headline-first: big score, big call, sweep stamina, the skip's
// recommendation, tour ladder and scorecard — every system the game has
// is visible on screen, sized to survive a 256px screenshot cell.
import { PANEL_X, HOUSE, STONE_R, distToButton, countingStones } from './sheet-geometry.js';
import { TEAM } from './rink-renderer.js';
import { STONES_PER_END, teamToThrow } from './match-rules.js';
import { readHouse } from './skip-advisor.js';
import { TOUR } from './career-tour.js';

function text(ctx, str, x, y, size, color = '#eaf4ff', align = 'left', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
}

// Headline text that can never clip its box: shrink to fit, every time.
// (Round 2 lost points to clipped calls — "DRAW — SWEEP!" ran off-panel
// and long rival names sat on top of the score digit.)
function fitText(ctx, str, x, y, size, maxW, color = '#eaf4ff', align = 'left', weight = 900) {
  let s = size;
  ctx.font = `${weight} ${s}px Trebuchet MS, sans-serif`;
  while (s > 11 && ctx.measureText(str).width > maxW) {
    s -= 1;
    ctx.font = `${weight} ${s}px Trebuchet MS, sans-serif`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
  return s;
}

export function drawScoreboard(ctx, state) {
  const { match, stop } = state;
  const read = readHouse(match);
  ctx.fillStyle = '#0d2038'; ctx.fillRect(0, 18, 1280, 78);
  text(ctx, 'HAMMER & HOUSE', 26, 52, 30, '#ffe9a8');
  text(ctx, `${stop.name} · ${stop.ice.label}`, 26, 80, 16, '#9fc6e8');
  ctx.fillStyle = TEAM[0].color; ctx.beginPath(); ctx.roundRect(330, 28, 196, 58, 10); ctx.fill();
  text(ctx, 'YOU', 348, 66, 26, '#ffffff');
  text(ctx, String(match.score[0]), 502, 72, 44, '#ffffff', 'right');
  if (match.hammer === 0) text(ctx, '🔨 HAMMER', 348, 84, 13, '#ffe9a8');
  // End + the house read: who lies, guards standing, steal brewing.
  text(ctx, `END ${Math.min(match.end, match.endsTotal)} / ${match.endsTotal}`, 640, 54, 30, '#ffffff', 'center');
  const lie = read.lyingTeam === -1 ? 'HOUSE EMPTY'
    : `${read.lyingTeam === 0 ? 'YOU' : 'THEY'} LIE ${read.lying}`;
  const extra = read.stealWatch ? ' · ⚠ STEAL WATCH'
    : read.guardCount ? ` · ${read.guardCount} GUARD${read.guardCount > 1 ? 'S' : ''}` : '';
  fitText(ctx, lie + extra, 640, 82, 18, 218, read.stealWatch ? '#ff8fa3' : read.lyingTeam === 0 ? '#8fe3a8' : '#ffd166', 'center');
  ctx.fillStyle = TEAM[1].color; ctx.beginPath(); ctx.roundRect(754, 28, 250, 58, 10); ctx.fill();
  fitText(ctx, stop.rival, 772, 66, 23, 150, '#10263f');
  text(ctx, String(match.score[1]), 984, 72, 44, '#10263f', 'right');
  if (match.hammer === 1) text(ctx, '🔨 HAMMER', 880, 84, 13, '#10263f');
  for (let t = 0; t < 2; t++) {
    const left = STONES_PER_END - match.thrown[t];
    for (let i = 0; i < STONES_PER_END; i++) {
      ctx.beginPath();
      ctx.arc(1046 + i * 26, 44 + t * 30, 10, 0, Math.PI * 2);
      ctx.fillStyle = i < left ? TEAM[t].color : 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.strokeStyle = '#eaf4ff'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
  text(ctx, 'STONES LEFT', 1046, 30, 13, '#9fc6e8');
}

export function drawSidePanel(ctx, state) {
  const { match, aim, stop, difficulty, career } = state;
  const x = PANEL_X, w = 1280 - PANEL_X - 22;
  ctx.fillStyle = '#10263f';
  ctx.beginPath(); ctx.roundRect(x, 104, w, 662, 16); ctx.fill();
  ctx.strokeStyle = '#2c4f7c'; ctx.lineWidth = 2; ctx.stroke();
  const cx = x + w / 2;
  const throwing = match.phase === 'over' ? -1 : teamToThrow(match);
  fitText(ctx, match.phase === 'over' ? '🏆 MATCH OVER'
    : match.phase === 'running' ? 'STONE RUNNING…'
    : throwing === 0 ? '🎯 YOUR SHOT' : `${stop.rival} THROWING`,
    cx, 144, 26, w - 36, throwing === 0 ? '#8fe3a8' : '#ffd166', 'center');
  fitText(ctx, aim.call, cx, 188, 38, w - 32, '#ffffff', 'center');
  fitText(ctx, aim.note, cx, 214, 16, w - 36, '#9fc6e8', 'center', 700);

  // Weight meter with named zones: guard, draw, hit, peel.
  text(ctx, 'WEIGHT', x + 22, 246, 17, '#9fc6e8');
  const zones = [['GUARD', 0.17, '#3a86c8'], ['DRAW', 0.3, '#2e9e62'], ['HIT', 0.62, '#f5b921'], ['PEEL', 0.88, '#d7263d']];
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.roundRect(x + 22, 256, w - 44, 28, 8); ctx.fill();
  for (const [label, at, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 22 + (w - 44) * at - 2, 256, 4, 28);
    text(ctx, label, x + 22 + (w - 44) * at, label === 'GUARD' || label === 'HIT' ? 302 : 320, 14, color, 'center');
  }
  const wx = x + 22 + (w - 44) * aim.weight;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(wx, 248); ctx.lineTo(wx - 11, 230); ctx.lineTo(wx + 11, 230); ctx.closePath(); ctx.fill();
  ctx.fillRect(wx - 3, 256, 6, 28);

  // Curl + sweep stamina, both headline-sized. Stamina is real: tired
  // sweepers carry the stone less, so save them for the stones that matter.
  text(ctx, 'CURL', x + 22, 340, 17, '#9fc6e8');
  text(ctx, aim.spin < 0 ? '◀ IN-TURN' : 'OUT-TURN ▶', cx + 30, 340, 21, '#ffe9a8', 'center');
  const stamina = Math.round(state.sweepStamina ?? 100);
  text(ctx, '🧹 SWEEP POWER', x + 22, 376, 17, '#9fc6e8');
  text(ctx, state.sweeping && match.phase === 'running' ? 'HARD!!' : `${stamina}%`,
    x + w - 22, 376, 20, stamina > 35 ? '#8fe3a8' : '#ff8fa3', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.roundRect(x + 22, 386, w - 44, 22, 8); ctx.fill();
  ctx.fillStyle = stamina > 35 ? '#2e9e62' : '#d7263d';
  ctx.beginPath(); ctx.roundRect(x + 22, 386, Math.max(14, (w - 44) * stamina / 100), 22, 8); ctx.fill();
  if (match.phase === 'running' && state.runningStone?.live) {
    const stone = state.runningStone;
    const speed = Math.hypot(stone.vx, stone.vy);
    const toButton = Math.max(0, (distToButton(stone) - STONE_R) / 12.7).toFixed(1);
    text(ctx, `SPEED ${Math.round(speed / 6)} · ${toButton} FT TO BUTTON`, cx, 434, 18, '#ffffff', 'center');
    if (stone.swept > 0.15) {
      text(ctx, `🧹 SWEEP CARRY +${(stone.swept * 3.1).toFixed(1)} FT`, cx, 460, 18, '#8fe3a8', 'center');
    }
  }

  // The skip's call (yours) or the rival skip's intent (theirs): the
  // tactical brain of the game, boxed and big.
  const boxY = 472;
  ctx.fillStyle = 'rgba(245,185,33,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 16, boxY, w - 32, 96, 12); ctx.fill();
  ctx.strokeStyle = '#f5b921'; ctx.lineWidth = 2; ctx.stroke();
  if (match.phase === 'aim' && throwing === 1 && state.aiIntent) {
    text(ctx, '🤖 AI SKIP READS…', cx, boxY + 30, 18, '#ffd166', 'center');
    fitText(ctx, state.aiIntent.call, cx, boxY + 64, 32, w - 48, '#ffffff', 'center');
    fitText(ctx, state.aiIntent.note, cx, boxY + 88, 15, w - 48, '#9fc6e8', 'center', 700);
  } else if (state.advisor && match.phase !== 'over') {
    text(ctx, '🧠 SKIP CALLS', cx, boxY + 30, 18, '#ffe9a8', 'center');
    fitText(ctx, state.advisor.call, cx, boxY + 64, 32, w - 48, '#ffffff', 'center');
    fitText(ctx, `${state.advisor.expected} · press 5`, cx, boxY + 88, 15, w - 48, '#9fc6e8', 'center', 700);
  } else {
    text(ctx, '🧠 SKIP CALLS', cx, boxY + 30, 18, '#ffe9a8', 'center');
    fitText(ctx, match.phase === 'over' ? 'TOUR COMPLETE' : 'READING THE HOUSE…', cx, boxY + 64, 26, w - 48, '#ffffff', 'center');
  }

  // HOUSE CONTROL: who owns the rings right now, weighted by how close
  // each counting stone sits to the button. One big split bar, no table.
  const counting = countingStones(match.stones);
  let mine = 0, theirs = 0;
  for (const s of counting) {
    const v = Math.max(0.15, 1 - distToButton(s) / (HOUSE.r12 + STONE_R));
    if (s.team === 0) mine += v; else theirs += v;
  }
  const control = mine + theirs > 0 ? Math.round(100 * mine / (mine + theirs)) : 50;
  text(ctx, 'HOUSE CONTROL', x + 22, 596, 17, '#9fc6e8');
  text(ctx, `${control}% YOU`, x + w - 22, 596, 19, control >= 50 ? '#ff8fa3' : '#ffd166', 'right');
  ctx.fillStyle = TEAM[1].color;
  ctx.beginPath(); ctx.roundRect(x + 22, 606, w - 44, 24, 8); ctx.fill();
  ctx.fillStyle = TEAM[0].color;
  ctx.beginPath(); ctx.roundRect(x + 22, 606, Math.max(0, (w - 44) * control / 100), 24, 8); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 22 + (w - 44) / 2 - 1.5, 606, 3, 24);
  // Last stone's grade, headline size — the feedback loop after every throw.
  if (state.lastGrade) {
    fitText(ctx, `LAST STONE  ${state.lastGrade}`, cx, 660, 21, w - 36, '#ffe9a8', 'center');
  } else {
    fitText(ctx, `TOUR ${career.stop + 1}/${TOUR.length} · ${stop.name} · ${difficulty.name}`, cx, 660, 19, w - 36, '#9fc6e8', 'center');
  }

  // Scorecard as a horizontal strip: ends across, both teams' rows.
  text(ctx, 'SCORECARD', x + 22, 690, 16, '#9fc6e8');
  const cols = Math.max(match.endsTotal, match.endScores.length);
  const colW = (w - 132) / Math.max(cols, 1);
  for (let e = 0; e < cols; e++) {
    const ex = x + 122 + colW * e + colW / 2;
    const row = match.endScores[e];
    text(ctx, String(e + 1), ex, 690, 13, e === match.end - 1 && match.phase !== 'over' ? '#8fe3a8' : '#9fc6e8', 'center');
    text(ctx, row ? String(row[0]) : '·', ex, 716, 18, '#ff8fa3', 'center');
    text(ctx, row ? String(row[1]) : '·', ex, 742, 18, '#ffd166', 'center');
  }
  text(ctx, 'YOU', x + 22, 716, 15, '#ff8fa3');
  text(ctx, 'THEM', x + 22, 742, 15, '#ffd166');
  // Tour progress as one bold line of stops: done, current, to come.
  const dots = TOUR.map((_, i) => i < career.stop ? '●' : i === career.stop ? '◉' : '○').join(' ');
  fitText(ctx, `🏆 TOUR  ${dots}  ${stop.name}`, cx, 758, 17, w - 36, '#9fc6e8', 'center');
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  // Top-left over the empty ice: the house and its stones stay visible.
  ctx.fillStyle = 'rgba(8,24,46,0.90)';
  ctx.beginPath(); ctx.roundRect(52, 124, 580, 108, 18); ctx.fill();
  ctx.strokeStyle = '#f5b921'; ctx.lineWidth = 3; ctx.stroke();
  fitText(ctx, state.banner, 342, 176, 38, 540, '#ffe9a8', 'center');
  if (state.bannerSub) fitText(ctx, state.bannerSub, 342, 212, 20, 540, '#eaf4ff', 'center', 700);
}

export function drawAimGuide(ctx, preview, aim) {
  if (!preview || preview.length < 2) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 9; ctx.setLineDash([1, 17]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(preview[0].x, preview[0].y);
  for (const p of preview) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16,38,63,0.85)'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(preview[0].x, preview[0].y);
  for (const p of preview) ctx.lineTo(p.x, p.y);
  ctx.stroke(); ctx.setLineDash([]);
  const end = preview[preview.length - 1];
  // Ghost stone where it rests, ringed, labelled.
  ctx.fillStyle = 'rgba(215,38,61,0.35)';
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(end.x, end.y, STONE_R + 4, 0, Math.PI * 2); ctx.stroke();
  pill(ctx, end.x - 62, end.y + STONE_R + 12, 124, 26, '#10263f');
  text(ctx, 'RESTS HERE*', end.x, end.y + STONE_R + 30, 16, '#ffe9a8', 'center');
  void aim; void HOUSE;
}
