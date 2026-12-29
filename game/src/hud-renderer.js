// HUD: scoreboard in the sport's own spirit — ends across the top,
// hammer marked, stones remaining as pips, weight and curl meters.
import { PANEL_X, HOUSE } from './sheet-geometry.js';
import { TEAM } from './rink-renderer.js';
import { STONES_PER_END, scoreEnd, teamToThrow } from './match-rules.js';

function text(ctx, str, x, y, size, color = '#eaf4ff', align = 'left', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawScoreboard(ctx, state) {
  const { match, stop } = state;
  ctx.fillStyle = '#0d2038'; ctx.fillRect(0, 18, 1280, 78);
  text(ctx, 'HAMMER & HOUSE', 26, 52, 30, '#ffe9a8');
  text(ctx, `${stop.name} · ${stop.ice.label}`, 26, 80, 16, '#9fc6e8');
  // You, big.
  ctx.fillStyle = TEAM[0].color; ctx.beginPath(); ctx.roundRect(330, 28, 196, 58, 10); ctx.fill();
  text(ctx, 'YOU', 348, 66, 26, '#ffffff');
  text(ctx, String(match.score[0]), 502, 72, 44, '#ffffff', 'right');
  if (match.hammer === 0) text(ctx, '🔨 HAMMER', 348, 84, 13, '#ffe9a8');
  // End + shot rock.
  text(ctx, `END ${Math.min(match.end, match.endsTotal)} / ${match.endsTotal}`, 640, 56, 30, '#ffffff', 'center');
  const { team, points } = scoreEnd(match.stones);
  const shot = team === -1 ? 'HOUSE EMPTY' : `${team === 0 ? 'YOU' : 'THEY'} LIE ${points}`;
  text(ctx, shot, 640, 82, 17, team === 0 ? '#8fe3a8' : '#ffd166', 'center');
  // Rival, big.
  ctx.fillStyle = TEAM[1].color; ctx.beginPath(); ctx.roundRect(754, 28, 250, 58, 10); ctx.fill();
  text(ctx, stop.rival, 772, 66, 23, '#10263f');
  text(ctx, String(match.score[1]), 984, 72, 44, '#10263f', 'right');
  if (match.hammer === 1) text(ctx, '🔨 HAMMER', 880, 84, 13, '#10263f');
  // Stones remaining pips.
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
  text(ctx, match.phase === 'over' ? 'MATCH OVER'
    : match.phase === 'running' ? 'STONE RUNNING…'
    : throwing === 0 ? 'YOUR SHOT' : `${stop.rival} THROWING`,
    cx, 146, 25, throwing === 0 ? '#8fe3a8' : '#ffd166', 'center');
  text(ctx, aim.call, cx, 186, aim.call.length > 14 ? 25 : 34, '#ffffff', 'center');
  text(ctx, aim.note, cx, 212, 15, '#9fc6e8', 'center', 700);

  // Weight meter with named zones: guard, draw, hit, peel.
  text(ctx, 'WEIGHT', x + 22, 252, 17, '#9fc6e8');
  const zones = [['GUARD', 0.17, '#3a86c8'], ['DRAW', 0.3, '#2e9e62'], ['HIT', 0.62, '#f5b921'], ['PEEL', 0.88, '#d7263d']];
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.roundRect(x + 22, 262, w - 44, 26, 8); ctx.fill();
  for (const [label, at, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 22 + (w - 44) * at - 2, 262, 4, 26);
    text(ctx, label, x + 22 + (w - 44) * at, label === 'GUARD' ? 308 : 326, 13, color, 'center');
  }
  const wx = x + 22 + (w - 44) * aim.weight;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(wx, 254); ctx.lineTo(wx - 10, 238); ctx.lineTo(wx + 10, 238); ctx.closePath(); ctx.fill();
  ctx.fillRect(wx - 3, 262, 6, 26);

  // Curl dial: in-turn bends one way, out-turn the other.
  text(ctx, 'CURL', x + 22, 366, 17, '#9fc6e8');
  text(ctx, aim.spin < 0 ? '◀ IN-TURN' : 'OUT-TURN ▶', cx + 18, 366, 19, '#ffe9a8', 'center');
  ctx.strokeStyle = '#9fc6e8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, 404, 34, Math.PI * 0.15, Math.PI * 0.85, aim.spin < 0); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + aim.spin * 34, 404, 9, 0, Math.PI * 2); ctx.fill();

  // End-by-end scorecard.
  text(ctx, 'SCORECARD', x + 22, 478, 17, '#9fc6e8');
  const rows = match.endScores.length + (match.phase === 'over' ? 0 : 1);
  for (let e = 0; e < Math.min(rows, 10); e++) {
    const y = 504 + e * 21;
    const row = match.endScores[e];
    text(ctx, `E${e + 1}`, x + 26, y, 15, '#9fc6e8');
    text(ctx, row ? String(row[0]) : '·', x + 92, y, 16, '#ff8fa3', 'center');
    text(ctx, row ? String(row[1]) : '·', x + 150, y, 16, '#ffd166', 'center');
    if (e === match.end - 1 && match.phase !== 'over') text(ctx, '◀', x + 196, y, 15, '#8fe3a8');
  }

  text(ctx, `TOUR ${career.stop + 1}/5 · ${difficulty.name}`, cx, 742, 16, '#9fc6e8', 'center');
  if (match.lastShot) text(ctx, match.lastShot, cx, 716, 15, '#eaf4ff', 'center', 700);
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.fillStyle = 'rgba(8,24,46,0.88)';
  ctx.beginPath(); ctx.roundRect(190, 356, 610, 118, 18); ctx.fill();
  ctx.strokeStyle = '#f5b921'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, state.banner, 495, 408, 34, '#ffe9a8', 'center');
  if (state.bannerSub) text(ctx, state.bannerSub, 495, 446, 19, '#eaf4ff', 'center', 700);
}

export function drawAimGuide(ctx, preview, aim) {
  if (!preview || preview.length < 2) return;
  ctx.strokeStyle = 'rgba(16,38,63,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([2, 13]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(preview[0].x, preview[0].y);
  for (const p of preview) ctx.lineTo(p.x, p.y);
  ctx.stroke(); ctx.setLineDash([]);
  const end = preview[preview.length - 1];
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(end.x, end.y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d7263d'; ctx.font = '900 14px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RESTS HERE*', end.x, end.y + 42);
  void aim; void HOUSE;
}
