// Boot and render loop for The Last Lantern.
// One animation frame draws the current screen; the loop keeps the sea, the
// beam and the hover glow moving, and a ?shot= URL draws a single staged
// frame instead, for screenshots.
import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { GameState } from './state.js';
import { LINES } from './dialogue.js';
import { SCENES, currentHotspots } from './scenes.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import {
  paintDialogueBar, paintInventory, paintTitle, paintEnding, paintHotspotGlow,
} from './paint.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = new GameState();
window.__lantern = state; // live state for playtesting and debugging

/** Draw the scene Lina stands in, then its hover glow, bars and strip. */
function drawPlay(t) {
  const scene = SCENES[state.scene];
  scene.paint(ctx, state, t);
  if (state.hovered) {
    const hotspot = currentHotspots(state).find((h) => h.id === state.hovered);
    if (hotspot) paintHotspotGlow(ctx, hotspot, t);
  }
  paintDialogueBar(ctx, state.currentLine());
  paintInventory(ctx, state);
}

/** One frame: title, play or ending, at the game's fixed resolution. */
function draw(t) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (state.screen === 'title') paintTitle(ctx, t);
  else if (state.screen === 'ending') {
    paintEnding(ctx, state, t);
    paintDialogueBar(ctx, LINES.lampLit);
    paintInventory(ctx, state);
  } else drawPlay(t);
}

function loop(t) {
  draw(t);
  requestAnimationFrame(loop);
}

bindInput(canvas, state, {
  onTitleClick() {
    state.screen = 'play';
    state.startedAt = Date.now();
    state.say(LINES.intro);
  },
  onEndingClick() {
    // A fresh game: new state, same canvas.
    const fresh = new GameState();
    Object.assign(state, fresh);
    state.screen = 'title';
  },
  redraw() {
    draw(performance.now());
  },
});

// A ?shot= URL stages one frame for a screenshot and holds it still.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  draw(1200);
} else {
  requestAnimationFrame(loop);
}
