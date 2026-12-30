// The skip's read: your captain studies the house before every stone.
// The recommendation is honest work — every candidate draw, guard, freeze
// and take-out is simulated with the real physics and scored by the house
// it leaves, exactly how the rival AI skip chooses. Press 5 to take the
// call, or ignore it and throw your own shot.
import { HOUSE, countingStones, inFreeGuardZone } from './sheet-geometry.js';
import { simulateShot } from './stone-physics.js';
import { candidateShots, evaluateHouse } from './ai-skip.js';
import { scoreEnd } from './match-rules.js';

const INTENT = {
  DRAW: 'draw to the button',
  GUARD: 'guard the front door',
  'TAKE-OUT': 'clear the shot rock',
  FREEZE: 'freeze onto their stone',
  'HIT & ROLL': 'hit and roll behind cover',
};

export function intentNote(call) {
  return INTENT[call] || 'play the percentage shot';
}

// Who lies what, how many guards stand, and whether a steal is brewing:
// the non-hammer team lying shot rock late in the end is a steal watch.
export function readHouse(match) {
  const { team, points } = scoreEnd(match.stones);
  const guards = match.stones.filter((s) => s.live && inFreeGuardZone(s));
  const thrownTotal = match.thrown[0] + match.thrown[1];
  const stealWatch = team !== -1 && team !== match.hammer && thrownTotal >= 8;
  return {
    lyingTeam: team,
    lying: points,
    guardCount: guards.length,
    yourGuards: guards.filter((s) => s.team === 0).length,
    stealWatch,
    shotRock: countingStones(match.stones)[0] || null,
  };
}

// Best simulated shot for `team`, with the house it is expected to leave
// and the rival stone it is aimed at (for the target ring on screen).
export function recommendShot(match, team, ice) {
  let best = null;
  for (const shot of candidateShots(match, team, ice)) {
    const { stones } = simulateShot(match.stones, { ...shot, team }, ice);
    const value = evaluateHouse(stones, team);
    if (!best || value > best.value) {
      const after = scoreEnd(stones);
      best = { ...shot, value, afterTeam: after.team, afterPoints: after.points };
    }
  }
  if (!best) return null;
  const counting = countingStones(match.stones);
  const target = counting.find((s) => s.team !== team) || null;
  const expected = best.afterTeam === team
    ? `leaves you lying ${best.afterPoints}`
    : best.afterTeam === -1
      ? 'blanks the house clean'
      : `limits them to ${best.afterPoints}`;
  return {
    call: best.name,
    note: intentNote(best.name),
    angle: best.angle,
    weight: best.weight,
    spin: best.spin,
    value: best.value,
    expected,
    targetId: target && best.name !== 'DRAW' && best.name !== 'GUARD' ? target.id : -1,
    broomY: HOUSE.y + Math.tan(best.angle) * (HOUSE.x - 118),
  };
}

// Grade a thrown stone by how much the house swung toward its team:
// the feedback loop that teaches shaped play, shown after every delivery.
export function gradeShot(valueBefore, valueAfter) {
  const swing = valueAfter - valueBefore;
  if (swing >= 90) return 'A — HOUSE TURNED';
  if (swing >= 35) return 'B — STRONG STONE';
  if (swing >= 5) return 'C — USEFUL';
  if (swing >= -25) return 'D — NO HARM DONE';
  return 'F — THEY THANK YOU';
}
