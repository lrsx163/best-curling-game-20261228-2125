// Match rules: ends, hammer, blank ends, steals, free-guard zone, scoring.
import { countingStones, inFreeGuardZone } from './sheet-geometry.js';

export const STONES_PER_END = 8; // per team, alternating deliveries

export function newMatch(stop, difficulty) {
  return {
    stop, difficulty, end: 1, endsTotal: stop.ends,
    score: [0, 0], endScores: [], hammer: 1, // rival starts with hammer
    thrown: [0, 0], turn: 0, stones: [], phase: 'aim',
    message: 'END 1 — YOU THROW FIRST, THEY HOLD HAMMER',
    lastShot: '', winner: -1,
  };
}

// Non-hammer throws first; teams then alternate stone by stone.
export function teamToThrow(match) {
  const first = 1 - match.hammer;
  const total = match.thrown[0] + match.thrown[1];
  return total % 2 === 0 ? first : match.hammer;
}

export function endComplete(match) {
  return match.thrown[0] >= STONES_PER_END && match.thrown[1] >= STONES_PER_END;
}

// Closest stone's team scores one per stone nearer than the rival's best.
export function scoreEnd(stones) {
  const counting = countingStones(stones);
  if (!counting.length) return { team: -1, points: 0, counting };
  const team = counting[0].team;
  let points = 0;
  for (const s of counting) {
    if (s.team !== team) break;
    points++;
  }
  return { team, points, counting };
}

// Free-guard zone: before the fifth stone of the end, an opponent guard
// knocked out is put back and the delivered stone is removed.
export function freeGuardViolation(before, after, thrownTeam) {
  const totalBefore = before.length;
  if (totalBefore >= 4) return null;
  for (const old of before) {
    if (old.team === thrownTeam || !old.live || !inFreeGuardZone(old)) continue;
    const now = after.find((s) => s.id === old.id);
    if (now && (!now.live || Math.hypot(now.x - old.x, now.y - old.y) > 4)) {
      return { guardId: old.id, restore: { x: old.x, y: old.y } };
    }
  }
  return null;
}

export function applyFreeGuardRuling(match, violation, thrownId) {
  const guard = match.stones.find((s) => s.id === violation.guardId);
  if (guard) { guard.live = true; guard.x = violation.restore.x; guard.y = violation.restore.y; guard.vx = 0; guard.vy = 0; }
  const thrown = match.stones.find((s) => s.id === thrownId);
  if (thrown) thrown.live = false;
  return 'FREE-GUARD RULE — GUARD RESTORED, STONE REMOVED';
}

// Settle a finished end: points, hammer for the next end, match winner.
// Blank end keeps hammer; scoring without hammer is a steal.
export function settleEnd(match) {
  const { team, points } = scoreEnd(match.stones);
  const row = [0, 0];
  let headline;
  if (team === -1) {
    headline = 'BLANK END — HAMMER STAYS';
  } else {
    row[team] = points;
    match.score[team] += points;
    const steal = team !== match.hammer;
    headline = `${team === 0 ? 'YOU SCORE' : 'THEY SCORE'} ${points}${steal ? ' — A STEAL!' : ''}`;
    match.hammer = 1 - team;
  }
  match.endScores.push(row);
  const lastEnd = match.end >= match.endsTotal;
  if (lastEnd && match.score[0] !== match.score[1]) {
    match.winner = match.score[0] > match.score[1] ? 0 : 1;
    match.phase = 'over';
  } else if (lastEnd) {
    match.endsTotal++; // extra end, hammer decides it
    headline += ' — TIED! EXTRA END';
    match.end++; resetEnd(match);
  } else {
    match.end++; resetEnd(match);
  }
  match.message = headline;
  return headline;
}

export function resetEnd(match) {
  match.stones = [];
  match.thrown = [0, 0];
  match.phase = 'aim';
}
