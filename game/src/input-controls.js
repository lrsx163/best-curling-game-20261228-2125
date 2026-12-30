// Input: mouse sets the broom, arrows trim curl and weight, number keys
// call the shot, holding space (or the mouse) sweeps a running stone.
import { HACK, HOUSE } from './sheet-geometry.js';

export const SHOT_CALLS = [
  { key: '1', call: 'DRAW TO BUTTON', weight: 0.3, note: 'rest on the button' },
  { key: '2', call: 'GUARD', weight: 0.17, note: 'park in front of the house' },
  { key: '3', call: 'TAKE-OUT', weight: 0.66, note: 'remove their shot rock' },
  { key: '4', call: 'FREEZE', weight: 0.31, note: 'snuggle up to their stone' },
];

export function bindInput(canvas, game) {
  const toSheet = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toSheet(event);
    game.aimAt(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    game.sound.unlock();
    if (game.state.match.phase === 'running') game.setSweeping(true);
    else game.aimAt(...Object.values(toSheet(event)));
  });
  window.addEventListener('pointerup', () => game.setSweeping(false));
  window.addEventListener('keydown', (event) => {
    const k = event.key;
    if (k === ' ') {
      event.preventDefault();
      game.sound.unlock();
      if (game.state.match.phase === 'running') game.setSweeping(true);
      else game.deliver();
    } else if (k === 'ArrowLeft' || k === 'a') game.trimCurl(-1);
    else if (k === 'ArrowRight' || k === 'd') game.trimCurl(1);
    else if (k === 'ArrowUp' || k === 'w') { event.preventDefault(); game.trimWeight(0.02); }
    else if (k === 'ArrowDown' || k === 's') { event.preventDefault(); game.trimWeight(-0.02); }
    else {
      const shot = SHOT_CALLS.find((s) => s.key === k);
      if (shot) game.callShot(shot);
      if (k === '5') game.acceptSkipCall();
      if (k === 'Enter' && game.state.match.phase === 'over') game.nextMatch();
      if (k === 'n') game.newMatch();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ') game.setSweeping(false);
  });
  document.getElementById('btn-deliver').addEventListener('click', () => game.deliver());
  const sweepBtn = document.getElementById('btn-sweep');
  sweepBtn.addEventListener('pointerdown', () => game.setSweeping(true));
  sweepBtn.addEventListener('pointerup', () => game.setSweeping(false));
  document.getElementById('btn-new').addEventListener('click', () => game.newMatch());
  document.getElementById('btn-sound').addEventListener('click', (event) => {
    event.target.textContent = game.sound.toggle() ? 'SOUND ON' : 'SOUND OFF';
  });
}

export function defaultAim() {
  return {
    angle: Math.atan2(HOUSE.y - 54 - HACK.y, HOUSE.x - HACK.x),
    weight: 0.3, spin: 1, call: 'DRAW TO BUTTON', note: 'rest on the button',
    broomY: HOUSE.y - 54,
  };
}
