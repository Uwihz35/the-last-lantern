// Pointer and keyboard input: hover names a hotspot, a click uses it,
// number keys arm an inventory item, Escape puts it away again.
import { INVENTORY_Y, INVENTORY_HEIGHT, VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { ITEMS } from './state.js';
import { currentHotspots } from './scenes.js';

/** Convert a browser pointer event to game coordinates (the canvas is scaled). */
function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/** The hotspot whose rectangle holds (x, y), or null. */
function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  for (const hotspot of currentHotspots(state)) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) {
      return hotspot;
    }
  }
  return null;
}

/** The inventory slot whose rectangle holds (x, y), or null. */
function inventoryAt(state, x, y) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_HEIGHT) return null;
  const startX = 150;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const slotX = startX + i * 150;
    if (x >= slotX && x <= slotX + 138) return state.inventory[i];
  }
  return null;
}

/**
 * Wire the canvas up. `onTitleClick` runs when the title screen is clicked,
 * `onEndingClick` when the ending screen is clicked, `redraw` after a click
 * so a staged screenshot updates at once.
 */
export function bindInput(canvas, state, { onTitleClick, onEndingClick, redraw }) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    const hotspot = hotspotAt(state, x, y);
    state.hovered = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot || inventoryAt(state, x, y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(canvas, event);
    if (state.screen === 'title') {
      onTitleClick();
      return;
    }
    if (state.screen === 'ending') {
      onEndingClick();
      return;
    }
    const item = inventoryAt(state, x, y);
    if (item) {
      state.selected = state.selected === item ? null : item;
      state.say(state.selected ? `Holding the ${ITEMS[item].name}. Click something to use it on.` : ITEMS[item].blurb);
      redraw();
      return;
    }
    const hotspot = hotspotAt(state, x, y);
    if (!hotspot) return;
    state.moves += 1;
    hotspot.onClick();
    redraw();
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.key === 'Escape') {
      state.selected = null;
      redraw();
      return;
    }
    const index = Number.parseInt(event.key, 10) - 1;
    if (index >= 0 && index < state.inventory.length) {
      const item = state.inventory[index];
      state.selected = state.selected === item ? null : item;
      redraw();
    }
  });
}
