// The game's state: where Lina is, what she carries, what she has solved.
// Nothing here touches the canvas; main.js reads it and paint.js draws it.
import { DIALOGUE_HOLD_MS } from './config.js';

// Every object Lina can carry, in the order it joins the inventory strip.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from the day, cut for old locks.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Heavy with lamp oil. It sloshes when shaken.' },
  cloth: { id: 'cloth', name: 'Lens Cloth', blurb: 'Soft, clean cotton for clouded glass.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A dry box of matches. One spark is enough.' },
};

export class GameState {
  constructor() {
    this.screen = 'title'; // title | play | ending
    this.scene = 'cliff'; // cliff | workshop | lamp
    this.inventory = []; // item ids, in pickup order
    this.selected = null; // id of the inventory item armed for use, or null
    this.hovered = null; // id of the hotspot under the pointer, or null
    // Puzzle flags, in the order the chain solves them.
    this.hasKey = false;
    this.cottageOpen = false;
    this.drawerOpen = false;
    this.hasOil = false;
    this.hasCloth = false;
    this.hasMatches = false;
    this.lensClean = false;
    this.tankFilled = false;
    this.lampLit = false;
    this.moves = 0; // clicks that did something, shown on the ending screen
    this.startedAt = Date.now();
    this.dialogue = '';
    this.dialogueUntil = 0;
    this.hint = 'Click what looks interesting. Hover to see its name.';
  }

  /** Put a line in the dialogue bar for a few seconds. */
  say(text) {
    this.dialogue = text;
    this.dialogueUntil = Date.now() + DIALOGUE_HOLD_MS;
  }

  /** The line the bar shows right now: fresh dialogue, else the idle hint. */
  currentLine() {
    return Date.now() < this.dialogueUntil ? this.dialogue : this.hint;
  }

  has(itemId) {
    return this.inventory.includes(itemId);
  }

  take(itemId) {
    if (!this.has(itemId)) this.inventory.push(itemId);
  }

  drop(itemId) {
    this.inventory = this.inventory.filter((id) => id !== itemId);
    if (this.selected === itemId) this.selected = null;
  }

  /** A puzzle is done when the lamp burns: lens clean, tank full, lit. */
  get solved() {
    return this.lensClean && this.tankFilled && this.lampLit;
  }
}
