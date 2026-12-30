// Stone physics: sliding friction, curl that grows as the stone slows,
// elastic stone-on-stone collisions, and sweeping that carries the line.
import { HACK, STONE_R, onSheet } from './sheet-geometry.js';

export const WEIGHT = { minSpeed: 150, maxSpeed: 545 };
export function speedForWeight(weight) {
  return WEIGHT.minSpeed + weight * (WEIGHT.maxSpeed - WEIGHT.minSpeed);
}
export function weightForSpeed(speed) {
  return (speed - WEIGHT.minSpeed) / (WEIGHT.maxSpeed - WEIGHT.minSpeed);
}

let nextId = 1;
export function makeStone(team, x = HACK.x, y = HACK.y) {
  return { id: nextId++, team, x, y, vx: 0, vy: 0, spin: 0, live: true, moving: false, swept: 0 };
}

export function cloneStones(stones) {
  return stones.map((s) => ({ ...s }));
}

export function anyMoving(stones) {
  return stones.some((s) => s.live && (Math.abs(s.vx) > 0.6 || Math.abs(s.vy) > 0.6));
}

// One fixed step. ice = { friction, curl } from the venue; sweeping only
// helps the delivered stone while it is the one being brushed, and how
// hard the sweepers can still work (sweepPower 0..1, fed by their stamina)
// decides how much friction and curl the brushes can take away.
export function stepStones(stones, dt, ice, sweepId = -1, sweepPower = 1) {
  const events = [];
  for (const s of stones) {
    if (!s.live) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 0.6) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
    s.moving = true;
    const swept = s.id === sweepId;
    if (swept) s.swept += dt * sweepPower;
    // Curl: lateral bend, stronger late in the run, straightened by sweeping.
    const bend = s.spin * ice.curl * Math.min(2.3, 190 / (speed + 60))
      * (swept ? 1 - 0.62 * sweepPower : 1);
    const px = -s.vy / speed, py = s.vx / speed;
    s.vx += px * bend * dt;
    s.vy += py * bend * dt;
    // Friction: sweeping polishes the pebble, so the stone runs farther —
    // fresh sweepers carry it much farther than tired ones.
    const decel = ice.friction * (swept ? 1 - 0.48 * sweepPower : 1);
    const next = Math.max(0, speed - decel * dt);
    s.vx *= next / speed; s.vy *= next / speed;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (!onSheet(s)) { s.live = false; s.vx = 0; s.vy = 0; events.push({ type: 'out', stone: s }); }
  }
  collideStones(stones, events);
  return events;
}

// Equal-mass elastic collisions with a whisper of energy loss: take-outs
// transfer almost everything, doubles and runbacks stay playable.
export function collideStones(stones, events = []) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy), min = STONE_R * 2;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
      const along = rvx * nx + rvy * ny;
      if (along >= 0) continue;
      const impulse = -along * 0.94;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      b.spin = a.spin * 0.35;
      events.push({ type: 'hit', a, b, power: Math.abs(along) });
    }
  }
  return events;
}

// Fast-forward a delivery on cloned stones; the AI skip searches with this
// and the aim guide previews with it, so both obey the same physics.
export function simulateShot(stones, shot, ice, seconds = 14) {
  const sim = cloneStones(stones);
  const thrown = makeStone(shot.team);
  thrown.id = -99;
  const speed = speedForWeight(shot.weight);
  thrown.vx = Math.cos(shot.angle) * speed;
  thrown.vy = Math.sin(shot.angle) * speed;
  thrown.spin = shot.spin;
  sim.push(thrown);
  const path = [{ x: thrown.x, y: thrown.y }];
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) {
    stepStones(sim, dt, ice, shot.sweep ? thrown.id : -1, shot.sweepPower ?? 1);
    if (Math.round(t / dt) % 6 === 0) path.push({ x: thrown.x, y: thrown.y });
    if (!anyMoving(sim)) break;
  }
  path.push({ x: thrown.x, y: thrown.y });
  return { stones: sim, thrown, path };
}
