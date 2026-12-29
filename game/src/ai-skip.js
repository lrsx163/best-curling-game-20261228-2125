// The AI skip: it does not cheat the physics — it simulates candidate
// draws, guards, freezes and take-outs with the same stone physics the
// player throws under, scores the house each one leaves, and plays the
// best. Difficulty is execution error added after the choice.
import { HOUSE, HACK, distToButton, inHouse } from './sheet-geometry.js';
import { simulateShot, weightForSpeed } from './stone-physics.js';
import { scoreEnd } from './match-rules.js';

export function evaluateHouse(stones, team) {
  const { team: scoring, points } = scoreEnd(stones);
  let value = 0;
  if (scoring === team) value += points * 100;
  if (scoring === 1 - team) value -= points * 100;
  for (const s of stones) {
    if (!s.live) continue;
    const d = distToButton(s);
    if (inHouse(s)) value += (s.team === team ? 1 : -1) * Math.max(0, 46 - d * 0.24);
    else if (s.x > 330 && s.x < HOUSE.x && Math.abs(s.y - HOUSE.y) < 120) {
      value += s.team === team ? 7 : -7; // a guard in front of the house
    }
  }
  return value;
}

function angleTo(x, y) { return Math.atan2(y - HACK.y, x - HACK.x); }
function drawWeight(ice, extra = 0) {
  // Speed whose friction run ends at the button, plus a touch for curl.
  return weightForSpeed(Math.sqrt(2 * ice.friction * (HOUSE.x - HACK.x + extra)));
}

export function candidateShots(match, team, ice) {
  const shots = [];
  const draw = drawWeight(ice);
  for (const spin of [-1, 1]) {
    for (const dy of [-46, -22, 0, 22, 46]) {
      shots.push({ name: 'DRAW', angle: angleTo(HOUSE.x, HOUSE.y + dy - spin * 34), weight: draw, spin });
      shots.push({ name: 'GUARD', angle: angleTo(HOUSE.x - 235, HOUSE.y + dy * 0.7 - spin * 26), weight: drawWeight(ice, -235), spin });
    }
    for (const s of match.stones) {
      if (!s.live || s.team === team) continue;
      shots.push({ name: 'TAKE-OUT', angle: angleTo(s.x, s.y - spin * 12), weight: Math.min(0.97, draw + 0.34), spin });
      shots.push({ name: 'FREEZE', angle: angleTo(s.x - 38, s.y - spin * 20), weight: drawWeight(ice, s.x - HOUSE.x - 34), spin });
      shots.push({ name: 'HIT & ROLL', angle: angleTo(s.x, s.y - spin * 20), weight: Math.min(0.9, draw + 0.2), spin });
    }
  }
  return shots;
}

export function chooseAiShot(match, team, ice, skill, rng = Math.random) {
  let best = null;
  for (const shot of candidateShots(match, team, ice)) {
    const { stones } = simulateShot(match.stones, { ...shot, team }, ice);
    const value = evaluateHouse(stones, team) + rng() * 2;
    if (!best || value > best.value) best = { ...shot, value };
  }
  // Execution error: club skips miss the broom, world skips barely do.
  const miss = (1.08 - skill) * 0.011;
  best.angle += (rng() * 2 - 1) * miss;
  best.weight = Math.max(0.05, Math.min(0.99, best.weight + (rng() * 2 - 1) * miss * 2.4));
  return best;
}
