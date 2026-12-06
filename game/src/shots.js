// Screenshot staging: ?shot=cover|explore|puzzle|end puts the real game in a
// fixed state and draws one frame of it, so a screenshot is a render of the
// game itself, the same every time, with no playthrough in between.
// The names match the screenshot files: 1-cover, 2-explore, 3-puzzle, 4-end.
import { LINES } from './dialogue.js';

/** The cover: the cliff at dusk, key and oil already found, Lina on the path. */
function stageCover(state) {
  state.screen = 'play';
  state.scene = 'cliff';
  state.hasKey = true;
  state.take('key');
  state.hasOil = true;
  state.take('oil');
  state.cottageOpen = true;
  state.hovered = 'stone';
  state.say(LINES.intro);
}

/** The workshop: drawer open, cloth in hand, lamplight over the bench. */
function stageExplore(state) {
  state.screen = 'play';
  state.scene = 'workshop';
  state.hasKey = true;
  state.take('key');
  state.cottageOpen = true;
  state.drawerOpen = true;
  state.hasOil = true;
  state.take('oil');
  state.hasCloth = true;
  state.take('cloth');
  state.hovered = 'drawer';
  state.say('The workshop smells of oil and old storms. Everything I need is here.');
}

/** The lamp room mid-puzzle: lens polished, tank dry, oil can ready. */
function stagePuzzle(state) {
  state.screen = 'play';
  state.scene = 'lamp';
  state.hasKey = true;
  state.take('key');
  state.hasOil = true;
  state.take('oil');
  state.hasCloth = true;
  state.take('cloth');
  state.hasMatches = true;
  state.take('matches');
  state.lensClean = true;
  state.hovered = 'tank';
  state.selected = 'oil';
  state.say(LINES.tankEmpty);
}

/** The ending: the lamp lit, the beam turning, the ships coming home. */
function stageEnd(state) {
  state.screen = 'ending';
  state.scene = 'lamp';
  state.lensClean = true;
  state.tankFilled = true;
  state.lampLit = true;
  state.moves = 14;
  state.startedAt = Date.now() - 214000; // a believable playthrough: 3m 34s
}

const STAGES = { cover: stageCover, explore: stageExplore, puzzle: stagePuzzle, end: stageEnd };

/**
 * Set `state` to the named shot (cover, explore, puzzle or end; any other
 * name is the cover) and return the screen to draw.
 */
export function stageShot(name, state) {
  const stage = STAGES[name] ?? STAGES.cover;
  stage(state);
  return state.screen;
}
