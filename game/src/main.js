// Hammer & House — bootstrap and match loop. You throw red, the AI skip
// throws gold; hammer, sweeping and the free-guard zone decide ends.
import { HACK, HOG_LINE_X, countingStones } from './sheet-geometry.js';
import { makeStone, stepStones, anyMoving, simulateShot, speedForWeight, cloneStones } from './stone-physics.js';
import { newMatch, teamToThrow, endComplete, settleEnd, freeGuardViolation, applyFreeGuardRuling } from './match-rules.js';
import { chooseAiShot, evaluateHouse } from './ai-skip.js';
import { recommendShot, intentNote, gradeShot } from './skip-advisor.js';
import { TOUR, DIFFICULTY, loadCareer, saveCareer } from './career-tour.js';
import { drawArena, drawSheet, drawBrushTrail, drawStone, drawSweepers, drawSkipBroom, drawDeliverer, drawWaitingCurlers, drawShotRockTag, drawTargetRing, drawConfetti } from './rink-renderer.js';
import { drawScoreboard, drawSidePanel, drawBanner, drawAimGuide } from './hud-renderer.js';
import { bindInput, defaultAim } from './input-controls.js';
import { createSound } from './sound-synth.js';
import { loadShotScene, runHeadlessTest } from './shot-scenes.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const career = loadCareer();
  const game = {
    sound: createSound(),
    state: null,
    aimAt(x, y) {
      const s = this.state;
      if (s.match.phase !== 'aim' || teamToThrow(s.match) !== 0) return;
      s.aim.angle = Math.atan2(y - HACK.y, x - HACK.x);
      s.aim.broomY = y;
      this.refreshPreview();
    },
    trimCurl(dir) { this.state.aim.spin = dir; this.refreshPreview(); },
    trimWeight(delta) {
      this.state.aim.weight = Math.max(0.04, Math.min(0.99, this.state.aim.weight + delta));
      this.refreshPreview();
    },
    callShot(shot) {
      Object.assign(this.state.aim, { call: shot.call, note: shot.note, weight: shot.weight });
      this.refreshPreview();
    },
    setSweeping(on) { this.state.sweeping = on; },
    // Your skip reads the house before your stone; the rival skip's intent
    // is shown before theirs, so every delivery is a tactical exchange.
    refreshAdvisor() {
      const s = this.state;
      s.advisor = (s.match.phase !== 'over' && teamToThrow(s.match) === 0)
        ? recommendShot(s.match, 0, s.stop.ice) : s.advisor;
    },
    acceptSkipCall() {
      const s = this.state;
      if (!s.advisor || s.match.phase !== 'aim' || teamToThrow(s.match) !== 0) return;
      Object.assign(s.aim, {
        call: s.advisor.call, note: s.advisor.note, angle: s.advisor.angle,
        weight: s.advisor.weight, spin: s.advisor.spin, broomY: s.advisor.broomY,
      });
      this.refreshPreview();
    },
    planAiThrow(delayMs) {
      const s = this.state, m = s.match;
      const skill = Math.min(0.98, s.stop.skill / s.difficulty.error + 0.12);
      const shot = chooseAiShot(m, 1, s.stop.ice, skill);
      const read = recommendShot(m, 1, s.stop.ice);
      s.pendingAiShot = shot;
      s.aiIntent = { call: shot.name, note: intentNote(shot.name), targetId: read?.targetId ?? -1 };
      s.aiAt = performance.now() + delayMs;
    },
    refreshPreview() {
      const s = this.state;
      s.preview = (s.match.phase === 'aim' && teamToThrow(s.match) === 0)
        ? simulateShot(s.match.stones, { ...s.aim, team: 0 }, s.stop.ice).path : null;
    },
    deliver() {
      const s = this.state;
      if (s.match.phase !== 'aim' || teamToThrow(s.match) !== 0) return;
      this.throwStone(0, s.aim);
    },
    throwStone(team, shot) {
      const s = this.state, m = s.match;
      s.beforeThrow = cloneStones(m.stones);
      s.valueBefore = evaluateHouse(m.stones, team);
      const stone = makeStone(team);
      stone.num = m.thrown[team] + 1;
      const speed = speedForWeight(shot.weight);
      stone.vx = Math.cos(shot.angle) * speed;
      stone.vy = Math.sin(shot.angle) * speed;
      stone.spin = shot.spin;
      stone.moving = true;
      m.stones.push(stone);
      m.thrown[team]++;
      m.phase = 'running';
      s.runningStone = stone;
      s.preview = null;
      s.banner = ''; s.bannerSub = '';
      m.lastShot = team === 0 ? `YOU: ${s.aim.call}` : `${s.stop.rival}: ${shot.name || 'SHOT'}`;
      this.sound.deliver();
    },
    finishThrow() {
      const s = this.state, m = s.match;
      const thrown = s.runningStone;
      const team = thrown.team;
      // Hog-line rule: a stone that never crosses and hits nothing is out.
      if (thrown.live && thrown.x < HOG_LINE_X) thrown.live = false;
      const violation = freeGuardViolation(s.beforeThrow || [], m.stones, team);
      if (violation) {
        m.lastShot = applyFreeGuardRuling(m, violation, thrown.id);
        s.banner = 'FREE-GUARD RULE'; s.bannerSub = 'guard restored · delivered stone removed';
        s.bannerUntil = performance.now() + 2200;
      }
      s.runningStone = null;
      s.sweeping = false;
      s.lastGrade = gradeShot(s.valueBefore ?? 0, evaluateHouse(m.stones, team));
      m.lastShot = `${team === 0 ? 'YOUR' : 'THEIR'} STONE: ${s.lastGrade}`;
      if (endComplete(m)) { this.finishEnd(); return; }
      m.phase = 'aim';
      if (teamToThrow(m) === 1) this.planAiThrow(1500);
      else { this.refreshAdvisor(); this.refreshPreview(); }
    },
    finishEnd() {
      const s = this.state, m = s.match;
      const headline = settleEnd(m);
      s.banner = headline;
      s.bannerSub = m.phase === 'over'
        ? (m.winner === 0 ? `YOU WIN ${m.score[0]}–${m.score[1]} · ENTER for the next stop` : `${s.stop.rival} WIN ${m.score[1]}–${m.score[0]} · ENTER to retry`)
        : `END ${m.end} OF ${m.endsTotal} · ${m.hammer === 0 ? 'YOU HOLD HAMMER 🔨' : 'THEY HOLD HAMMER 🔨'}`;
      s.bannerUntil = performance.now() + 3000;
      this.sound.score(!headline.startsWith('THEY'));
      if (m.phase === 'over' && m.winner === 0) {
        career.wins++;
        career.stop = Math.min(TOUR.length - 1, career.stop + 1);
        saveCareer(career);
      }
      if (m.phase !== 'over' && teamToThrow(m) === 1) this.planAiThrow(3200);
      else { this.refreshAdvisor(); this.refreshPreview(); }
    },
    newMatch(stopIndex = career.stop) {
      const stop = TOUR[stopIndex];
      this.state = {
        match: newMatch(stop, this.state?.difficulty?.name || 'PRO'),
        stop, career,
        difficulty: this.state?.difficulty || DIFFICULTY[1],
        aim: defaultAim(), preview: null, brushTrail: [],
        sweeping: false, runningStone: null, beforeThrow: [],
        sweepStamina: 100, advisor: null, aiIntent: null, pendingAiShot: null,
        valueBefore: 0, lastGrade: '',
        banner: `${stop.name}`, bannerSub: `${stop.ends} ends · ${stop.ice.label} · ${stop.rival} hold hammer`,
        bannerUntil: performance.now() + 2400, aiAt: 0, frozen: false, time: 0,
      };
      this.refreshAdvisor();
      this.refreshPreview();
    },
    nextMatch() { this.newMatch(career.stop); },
    cycleDifficulty() {
      const i = DIFFICULTY.indexOf(this.state.difficulty);
      this.state.difficulty = DIFFICULTY[(i + 1) % DIFFICULTY.length];
      this.state.banner = `DIFFICULTY: ${this.state.difficulty.name}`;
      this.state.bannerSub = 'applies to the rival skip from the next stone';
      this.state.bannerUntil = performance.now() + 1600;
    },
    render() {
      const s = this.state;
      drawArena(ctx, s);
      drawSheet(ctx, s);
      drawWaitingCurlers(ctx, s.time);
      drawBrushTrail(ctx, s.brushTrail);
      if (s.match.phase === 'aim') {
        drawDeliverer(ctx, teamToThrow(s.match), s.time);
        if (teamToThrow(s.match) === 0) {
          drawAimGuide(ctx, s.preview, s.aim);
          drawSkipBroom(ctx, s.aim.broomY);
          const target = s.match.stones.find((st) => st.id === s.advisor?.targetId);
          drawTargetRing(ctx, target, s.time);
        } else {
          const target = s.match.stones.find((st) => st.id === s.aiIntent?.targetId);
          drawTargetRing(ctx, target, s.time);
        }
      }
      const shotRock = countingStones(s.match.stones)[0];
      for (const stone of s.match.stones) drawStone(ctx, stone);
      if (s.match.phase === 'running' && s.runningStone) {
        drawDeliverer(ctx, s.runningStone.team, s.time, true);
      }
      drawSweepers(ctx, s.runningStone, s.sweeping, s.time);
      drawShotRockTag(ctx, shotRock);
      if (s.match.phase === 'over' && s.match.winner === 0) drawConfetti(ctx, s.time);
      drawScoreboard(ctx, s);
      drawSidePanel(ctx, s);
      drawBanner(ctx, s);
    },
    update(dt, now) {
      const s = this.state, m = s.match;
      s.time += dt;
      for (const p of s.brushTrail) p.life -= dt * 0.35;
      s.brushTrail = s.brushTrail.filter((p) => p.life > 0);
      if (s.banner && now > s.bannerUntil && !s.frozen) { s.banner = ''; s.bannerSub = ''; }
      if (s.frozen) return;
      if (m.phase === 'aim' && teamToThrow(m) === 1 && s.aiAt && now >= s.aiAt) {
        s.aiAt = 0;
        const shot = s.pendingAiShot || chooseAiShot(m, 1, s.stop.ice, 0.65);
        s.pendingAiShot = null;
        Object.assign(s.aim, { call: shot.name, weight: shot.weight, spin: shot.spin });
        this.throwStone(1, shot);
      }
      // Sweep stamina: hard sweeping drains the sweepers, resting between
      // stones brings them back. Power feeds straight into the physics.
      const sweepingNow = s.sweeping && m.phase === 'running' && s.runningStone?.team === 0;
      if (sweepingNow) s.sweepStamina = Math.max(0, s.sweepStamina - dt * 24);
      else s.sweepStamina = Math.min(100, s.sweepStamina + dt * (m.phase === 'aim' ? 16 : 7));
      if (m.phase === 'running') {
        const sweepPower = 0.25 + 0.75 * (s.sweepStamina / 100);
        const steps = Math.max(1, Math.round(dt / (1 / 120)));
        for (let i = 0; i < steps; i++) {
          const events = stepStones(m.stones, dt / steps, s.stop.ice,
            sweepingNow ? s.runningStone.id : -1, sweepPower);
          for (const e of events) if (e.type === 'hit') this.sound.hit(e.power);
        }
        const stone = s.runningStone;
        if (stone?.live && Math.hypot(stone.vx, stone.vy) > 20) {
          if (s.sweeping && stone.team === 0) {
            s.brushTrail.push({ x: stone.x, y: stone.y, angle: Math.atan2(stone.vy, stone.vx), life: 1 });
            if (s.brushTrail.length % 9 === 0) this.sound.sweep();
          }
        }
        if (!anyMoving(m.stones)) this.finishThrow();
      }
    },
  };
  game.newMatch();
  return game;
}

const canvas = document.getElementById('sheet');
const game = createGame(canvas);
bindInput(canvas, game);
window.addEventListener('keydown', (e) => { if (e.key === 'f') game.cycleDifficulty(); });

const params = new URLSearchParams(location.search);
if (params.get('shot')) loadShotScene(game, params.get('shot'));
if (params.has('test')) {
  const results = runHeadlessTest();
  window.__curlingTest = results;
  document.title = results.every((r) => r.ok) ? 'TEST PASS' : 'TEST FAIL';
  console.log(results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`).join('\n'));
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt, now);
  game.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
