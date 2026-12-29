// Screenshot scenes and the headless test: deterministic house positions
// that show the whole game — sheet, house, both teams, brush trail,
// end, hammer and score — exactly as a player would meet them.
import { HOUSE } from './sheet-geometry.js';
import { makeStone, simulateShot } from './stone-physics.js';
import { scoreEnd, settleEnd, newMatch } from './match-rules.js';
import { chooseAiShot } from './ai-skip.js';
import { TOUR } from './career-tour.js';

function placed(team, dx, dy) {
  const s = makeStone(team, HOUSE.x + dx, HOUSE.y + dy);
  return s;
}
function trailBehind(x, y, length = 190) {
  const trail = [];
  for (let i = 0; i < 16; i++) {
    trail.push({ x: x - i * (length / 16), y: y + Math.sin(i * 0.9) * 7, angle: 0.06, life: 1 - i / 20 });
  }
  return trail;
}

export function loadShotScene(game, name) {
  const { state } = game;
  const m = state.match;
  state.frozen = true;
  if (name === 'cover') {
    state.stop = TOUR[3]; state.career.stop = 3;
    Object.assign(m, { end: 7, endsTotal: 8, score: [5, 4], hammer: 0, thrown: [6, 7], phase: 'running',
      endScores: [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1]] });
    const running = makeStone(0, 545, HOUSE.y - 58);
    running.vx = 150; running.vy = 22; running.spin = 1; running.moving = true;
    m.stones = [
      placed(0, -6, 10), placed(1, 44, -38), placed(0, -96, 66), placed(1, -128, -14),
      placed(0, -238, -88), placed(1, -268, 52), placed(0, 88, 74), running,
    ];
    state.runningStone = running;
    state.sweeping = true;
    state.brushTrail = trailBehind(running.x - 24, running.y, 230);
    state.aim = { ...state.aim, call: 'DRAW — SWEEP!', note: 'hold SPACE: carry it to the button', weight: 0.3, spin: 1 };
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'aim') {
    Object.assign(m, { end: 3, endsTotal: 8, score: [2, 2], hammer: 1, thrown: [4, 4], phase: 'aim',
      endScores: [[2, 0], [0, 2]] });
    m.stones = [placed(1, 18, -16), placed(0, -72, 58), placed(1, -232, -64), placed(0, -120, -92)];
    state.aim = { ...state.aim, call: 'TAKE-OUT', note: 'remove their shot rock', weight: 0.66, spin: -1 };
    game.aimAt(HOUSE.x + 18, HOUSE.y - 4);
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'sweep') {
    state.stop = TOUR[4]; state.career.stop = 4;
    Object.assign(m, { end: 9, endsTotal: 10, score: [6, 6], hammer: 0, thrown: [7, 8], phase: 'running',
      endScores: [[1, 0], [0, 2], [2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1]] });
    const running = makeStone(0, HOUSE.x - 205, HOUSE.y + 34);
    running.vx = 118; running.vy = -14; running.spin = -1; running.moving = true;
    m.stones = [placed(1, -14, 6), placed(0, -58, -64), placed(1, -248, 18), placed(0, 66, 58), running];
    state.runningStone = running;
    state.sweeping = true;
    state.brushTrail = trailBehind(running.x - 20, running.y, 300);
    state.aim = { ...state.aim, call: 'LAST STONE — SWEEP!', note: 'sweeping straightens the curl', weight: 0.32, spin: -1 };
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'score') {
    state.stop = TOUR[4]; state.career.stop = 4;
    Object.assign(m, { end: 8, endsTotal: 8, score: [8, 5], hammer: 1, thrown: [8, 8], phase: 'over',
      endScores: [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1], [0, 1], [3, 0]], winner: 0 });
    m.stones = [placed(0, -4, 4), placed(0, 40, 30), placed(0, -48, -36), placed(1, 96, -70), placed(1, -150, 84)];
    state.aim = { ...state.aim, call: 'YOU WIN 8–5', note: 'press ENTER: next tour stop', weight: 0.3, spin: 1 };
    state.banner = 'YOU SCORE 3 — A STEAL!';
    state.bannerSub = 'WORLD FINAL WON 8–5 · TOUR CHAMPION';
  }
  game.refreshPreview();
}

// Headless proof the whole loop works: draw rests in the house, a take-out
// removes, scoring counts, blank keeps hammer, the AI finds a shot, and a
// full simulated match reaches a winner.
export function runHeadlessTest() {
  const ice = TOUR[2].ice;
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const draw = simulateShot([], { team: 0, angle: -0.08, weight: 0.3, spin: 1 }, ice);
  check('draw rests in house', Math.hypot(draw.thrown.x - HOUSE.x, draw.thrown.y - HOUSE.y) < 152);
  const victim = placed(1, 0, 0);
  const hit = simulateShot([victim], { team: 0, angle: 0, weight: 0.7, spin: 1 }, ice);
  check('take-out removes shot rock', !hit.stones[0].live || Math.hypot(hit.stones[0].x - HOUSE.x, hit.stones[0].y - HOUSE.y) > 90);
  const scored = scoreEnd([placed(0, 5, 0), placed(0, 30, 20), placed(1, 80, 0)]);
  check('scoring counts two', scored.team === 0 && scored.points === 2);
  const blank = newMatch(TOUR[0], 'PRO');
  blank.hammer = 1; blank.stones = [];
  settleEnd(blank);
  check('blank end keeps hammer', blank.hammer === 1 && blank.end === 2);
  const aiMatch = newMatch(TOUR[2], 'PRO');
  aiMatch.stones = [placed(0, 10, 0)];
  const aiShot = chooseAiShot(aiMatch, 1, ice, 0.65, () => 0.5);
  check('ai skip chooses a shot', !!aiShot && aiShot.weight > 0);
  // Full match, both skips searching: must finish with a winner.
  const match = newMatch(TOUR[0], 'PRO');
  let guard = 0;
  while (match.phase !== 'over' && guard++ < 40) {
    match.stones = [];
    for (let stone = 0; stone < 16; stone++) {
      const team = stone % 2 === 0 ? 1 - match.hammer : match.hammer;
      const shot = chooseAiShot(match, team, TOUR[0].ice, 0.5, () => 0.5);
      const { stones } = simulateShot(match.stones, { ...shot, team }, TOUR[0].ice);
      match.stones = stones.filter((s) => s.live);
    }
    match.thrown = [8, 8];
    settleEnd(match);
  }
  check('full match reaches a winner', match.phase === 'over' && match.winner >= 0);
  return results;
}
