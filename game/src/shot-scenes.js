// Screenshot scenes and the headless test: deterministic house positions
// that show the whole game — sheet, house, both teams, brush trail, skip
// call, sweep stamina, end, hammer and score — as a player meets them.
import { HOUSE } from './sheet-geometry.js';
import { makeStone, simulateShot } from './stone-physics.js';
import { scoreEnd, settleEnd, newMatch } from './match-rules.js';
import { chooseAiShot, evaluateHouse } from './ai-skip.js';
import { recommendShot, readHouse, gradeShot } from './skip-advisor.js';
import { TOUR } from './career-tour.js';

const counters = [0, 0];
function placed(team, dx, dy) {
  const s = makeStone(team, HOUSE.x + dx, HOUSE.y + dy);
  s.num = ++counters[team];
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
  counters[0] = 0; counters[1] = 0;
  if (name === 'cover') {
    // Grand Slam, end 7: guard wall up, you lie shot rock, last stones
    // coming and the sweepers carrying a draw around the guards.
    state.stop = TOUR[3]; state.career.stop = 3;
    Object.assign(m, { end: 7, endsTotal: 8, score: [5, 4], hammer: 0, thrown: [6, 7], phase: 'running',
      endScores: [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1]] });
    // Running stone in open ice, sweepers wide of it — no granite pile-up
    // for bodies to disappear into (the round-2 cover's mistake).
    const running = makeStone(0, 492, HOUSE.y + 92);
    running.vx = 152; running.vy = -34; running.spin = 1; running.moving = true;
    running.num = 7; running.swept = 1.9;
    m.stones = [
      placed(0, -8, 6), placed(1, 56, -42), placed(0, -60, 46), placed(1, -122, -88),
      placed(0, -238, -104), placed(1, -282, 58), placed(0, 98, 80), placed(1, -188, 126),
      running,
    ];
    state.lastGrade = 'B — STRONG STONE';
    state.runningStone = running;
    state.sweeping = true;
    state.sweepStamina = 64;
    state.brushTrail = trailBehind(running.x - 24, running.y, 250);
    state.aim = { ...state.aim, call: 'DRAW — SWEEP!', note: 'hold SPACE: carry it to the button', weight: 0.3, spin: 1 };
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'aim') {
    // Your shot with the skip's simulated call on screen and the rival
    // shot rock ringed as the target.
    state.stop = TOUR[2]; state.career.stop = 2;
    Object.assign(m, { end: 3, endsTotal: 8, score: [2, 2], hammer: 1, thrown: [4, 4], phase: 'aim',
      endScores: [[2, 0], [0, 2]] });
    m.stones = [
      placed(1, 18, -16), placed(0, -78, 62), placed(1, -238, -68),
      placed(0, -128, -98), placed(1, 84, 66), placed(0, -268, 40),
    ];
    state.sweepStamina = 88;
    state.lastGrade = 'A — HOUSE TURNED';
    game.refreshAdvisor();
    if (state.advisor) game.acceptSkipCall();
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'sweep') {
    // World Final, last stone, tied: stamina draining, carry adding up.
    state.stop = TOUR[4]; state.career.stop = 4;
    Object.assign(m, { end: 10, endsTotal: 10, score: [6, 6], hammer: 0, thrown: [7, 8], phase: 'running',
      endScores: [[1, 0], [0, 2], [2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1], [0, 0]] });
    const running = makeStone(0, HOUSE.x - 215, HOUSE.y + 38);
    running.vx = 118; running.vy = -14; running.spin = -1; running.moving = true;
    running.num = 8; running.swept = 2.6;
    m.stones = [
      placed(1, -14, 6), placed(0, -64, -70), placed(1, -308, -52),
      placed(0, 72, 64), placed(1, -160, -104), running,
    ];
    state.runningStone = running;
    state.sweeping = true;
    state.sweepStamina = 37;
    state.lastGrade = 'C — USEFUL';
    state.brushTrail = trailBehind(running.x - 20, running.y, 320);
    state.aim = { ...state.aim, call: 'LAST STONE — SWEEP!', note: 'sweeping straightens the curl', weight: 0.32, spin: -1 };
    state.banner = ''; state.bannerSub = '';
  } else if (name === 'score') {
    // Tour won: steal of three, confetti, banner clear of the house.
    state.stop = TOUR[4]; state.career.stop = 4;
    Object.assign(m, { end: 8, endsTotal: 8, score: [8, 5], hammer: 1, thrown: [8, 8], phase: 'over',
      endScores: [[2, 0], [0, 1], [1, 0], [0, 2], [2, 0], [0, 1], [0, 1], [3, 0]], winner: 0 });
    m.stones = [
      placed(0, -4, 4), placed(0, 46, 34), placed(0, -54, -40),
      placed(1, 104, -76), placed(1, -158, 90), placed(0, -252, -52),
    ];
    state.sweepStamina = 52;
    state.lastGrade = 'A — HOUSE TURNED';
    state.aim = { ...state.aim, call: 'YOU WIN 8–5', note: 'press ENTER: next tour stop', weight: 0.3, spin: 1 };
    state.banner = 'YOU SCORE 3 — A STEAL!';
    state.bannerSub = 'WORLD FINAL WON 8–5 · TOUR CHAMPION 🏆';
  }
  if (name !== 'aim') game.refreshAdvisor();
  game.refreshPreview();
}

// Headless proof the whole loop works: draw rests in the house, a take-out
// removes, scoring counts, blank keeps hammer, the AI finds a shot, the
// skip's call is simulated and sane, fresh sweepers out-carry tired ones,
// and a full simulated match reaches a winner.
export function runHeadlessTest() {
  const ice = TOUR[2].ice;
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  counters[0] = 0; counters[1] = 0;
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
  // Skip advisor: against a rival shot rock it must find a call whose
  // simulated house is at least as good as doing nothing.
  const advMatch = newMatch(TOUR[2], 'PRO');
  advMatch.stones = [placed(1, 12, -8), placed(0, -90, 70)];
  advMatch.thrown = [4, 4];
  const advice = recommendShot(advMatch, 0, ice);
  check('skip call simulated', !!advice && advice.value >= evaluateHouse(advMatch.stones, 0));
  const read = readHouse(advMatch);
  check('house read lies + guards', read.lyingTeam === 1 && read.lying === 1);
  check('shot grading swings', gradeShot(0, 120).startsWith('A') && gradeShot(0, -80).startsWith('F'));
  // Sweep stamina physics: fresh brushes carry a draw farther than tired.
  const fresh = simulateShot([], { team: 0, angle: -0.05, weight: 0.28, spin: 1, sweep: true, sweepPower: 1 }, ice);
  const tired = simulateShot([], { team: 0, angle: -0.05, weight: 0.28, spin: 1, sweep: true, sweepPower: 0.25 }, ice);
  const unswept = simulateShot([], { team: 0, angle: -0.05, weight: 0.28, spin: 1 }, ice);
  check('fresh sweepers out-carry tired', fresh.thrown.x > tired.thrown.x && tired.thrown.x > unswept.thrown.x);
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
