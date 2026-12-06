// The three rooms of the game and everything clickable in them.
// Each scene paints its own background and lists its hotspots; a hotspot's
// onClick is the puzzle logic, written as plain state changes and lines.
import { PALETTE, VIEW_WIDTH, SCENE_HEIGHT } from './config.js';
import { LINES, IDLE } from './dialogue.js';
import {
  dab, rr, paintSky, paintSea, paintLighthouse, paintCottage, paintCharacter,
} from './paint.js';

/** Move Lina to another scene and say the scene's idle line. */
export function goTo(state, scene) {
  state.scene = scene;
  state.hovered = null;
  state.selected = null;
  state.say(IDLE[scene]);
}

/** A hotspot the player clicked while holding the wrong item. */
function wrongItem(state) {
  state.say(LINES.wrongItem);
}

// ---------------------------------------------------------------- cliff ---

/** The cliff path at dusk: cottage, tower, sea, and a loose stone. */
export function paintCliff(ctx, state, t) {
  paintSky(ctx, t);
  paintSea(ctx, 470, t);
  // Cliff ground: dark rock falling to the sea, grass on top.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 596);
  ctx.lineTo(0, 512);
  ctx.quadraticCurveTo(320, 470, 640, 505);
  ctx.quadraticCurveTo(960, 540, 1280, 495);
  ctx.lineTo(1280, 596);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 60; i += 1) {
    dab(ctx, (i * 197) % 1280, 496 + ((i * 53) % 26), 14, 5, i % 3 ? PALETTE.grass : PALETTE.grassLight, 0.8);
  }
  // Path stones.
  for (let i = 0; i < 8; i += 1) {
    dab(ctx, 330 + i * 72, 556 + (i % 2) * 12, 26, 8, PALETTE.stoneDark, 0.7);
  }
  paintCottage(ctx, 90, 380, 230, 150);
  paintLighthouse(ctx, 1060, 560, 470, state.lampLit, t);
  // The loose stone, with the key's glint when it is still hidden.
  dab(ctx, 560, 524, 42, 16, PALETTE.stone, 1);
  dab(ctx, 548, 516, 18, 7, PALETTE.stoneDark, 0.8);
  if (!state.hasKey) {
    const glint = 0.5 + 0.5 * Math.sin(t / 300);
    dab(ctx, 574, 514, 5, 3, '#f2c96b', glint);
  }
  // The old signpost.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(418, 400, 8, 92);
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 388, 372, 68, 30, 4);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f4e8c8';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('CLIFF LIGHT', 394, 391);
  // Gulls over the sea.
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const gx = 720 + i * 46 + Math.sin(t / 900 + i) * 6;
    const gy = 128 + i * 18;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 7, gx + 10, gy);
    ctx.stroke();
  }
  paintCharacter(ctx, 700, 556, 1.1, t);
}

export function cliffHotspots(state) {
  return [
    {
      id: 'stone', label: 'Loose Stone', x: 516, y: 498, w: 88, h: 40,
      onClick() {
        if (!state.hasKey) {
          state.hasKey = true;
          state.take('key');
          state.say(LINES.stoneTake);
        } else state.say(LINES.stoneEmpty);
      },
    },
    {
      id: 'cottage', label: 'Cottage Door', x: 248, y: 448, w: 52, h: 84,
      onClick() {
        if (!state.hasKey) state.say(LINES.cottageLocked);
        else if (!state.cottageOpen) {
          state.cottageOpen = true;
          state.say(LINES.cottageUnlock);
          goTo(state, 'workshop');
        } else goTo(state, 'workshop');
      },
    },
    {
      id: 'tower', label: 'Lighthouse Door', x: 1028, y: 498, w: 64, h: 62,
      onClick() {
        state.say(LINES.lampDoor);
        goTo(state, 'lamp');
      },
    },
    {
      id: 'signpost', label: 'Old Signpost', x: 384, y: 368, w: 76, h: 124,
      onClick() { state.say(LINES.signpost); },
    },
    {
      id: 'gulls', label: 'Gulls', x: 700, y: 108, w: 150, h: 60,
      onClick() { state.say(LINES.gulls); },
    },
  ];
}

// ------------------------------------------------------------- workshop ---

/** The workshop: bench, drawer, shelf, matches and the winding stair. */
export function paintWorkshop(ctx, state, t) {
  // Warm walls and plank floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, '#3a2a1c');
  wall.addColorStop(1, '#241a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(0, 470, VIEW_WIDTH, 126);
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 492 + i * 20);
    ctx.lineTo(VIEW_WIDTH, 492 + i * 20);
    ctx.stroke();
  }
  // Hanging lamp glow.
  const glow = ctx.createRadialGradient(640, 90, 6, 640, 90, 260);
  glow.addColorStop(0, 'rgba(255, 200, 110, 0.4)');
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, -170, 520, 520);
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 62);
  ctx.stroke();
  ctx.fillStyle = '#241f1a';
  rr(ctx, 622, 62, 36, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 627, 68, 26, 14, 3);
  ctx.fill();
  // Window on the dusk sea.
  ctx.fillStyle = '#1b2340';
  rr(ctx, 90, 120, 150, 160, 6);
  ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(96, 226, 138, 48);
  ctx.fillStyle = '#2e5a6e';
  ctx.fillRect(96, 248, 138, 26);
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(165, 120);
  ctx.lineTo(165, 280);
  ctx.moveTo(90, 200);
  ctx.lineTo(240, 200);
  ctx.stroke();
  // Workbench with the locked drawer.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(420, 380, 440, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(440, 406, 18, 110);
  ctx.fillRect(822, 406, 18, 110);
  ctx.fillStyle = state.drawerOpen ? '#5d3a22' : PALETTE.woodLight;
  rr(ctx, 560, 416, 160, 74, 6);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = '#1d1712';
    ctx.fillRect(566, 422, 148, 20);
    ctx.fillStyle = PALETTE.brass;
    dab(ctx, 640, 470, 6, 6, PALETTE.brassLight, 0.9);
  } else {
    dab(ctx, 640, 452, 7, 7, PALETTE.brass, 1);
    ctx.fillStyle = '#241f1a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('LOCKED', 606, 478);
  }
  // Tools on the bench: a wrench, a gear, a coil of wick.
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(460, 372);
  ctx.lineTo(500, 358);
  ctx.stroke();
  dab(ctx, 780, 368, 16, 16, '#6b5a3e', 1);
  dab(ctx, 780, 368, 8, 8, '#241a10', 1);
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(820, 366, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Shelf with jars and the lens cloth.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(950, 240, 230, 12);
  ctx.fillRect(950, 150, 230, 12);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i === 1 ? '#7fa3a8' : '#bfe3ea';
    rr(ctx, 968 + i * 62, 196, 34, 44, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(972 + i * 62, 200, 6, 36);
  }
  if (!state.hasCloth) {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(1060, 128);
    ctx.quadraticCurveTo(1090, 118, 1116, 130);
    ctx.quadraticCurveTo(1110, 146, 1116, 152);
    ctx.quadraticCurveTo(1088, 160, 1060, 150);
    ctx.closePath();
    ctx.fill();
  }
  // Table with the matchbox.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(280, 440, 150, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(292, 454, 12, 62);
  ctx.fillRect(406, 454, 12, 62);
  if (!state.hasMatches) {
    ctx.fillStyle = '#a34a32';
    rr(ctx, 330, 420, 44, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f4e8c8';
    ctx.fillRect(330, 428, 44, 5);
  }
  // The winding stair, up to the lamp room.
  ctx.fillStyle = '#33241a';
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(1130 + i * 8, 470 - i * 24, 140 - i * 8, 22);
  }
  ctx.fillStyle = '#241a10';
  ctx.fillRect(1240, 250, 16, 220);
  // Door back out to the cliff.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 40, 380, 84, 136, 6);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  dab(ctx, 108, 452, 5, 5, PALETTE.brassLight, 1);
  paintCharacter(ctx, 470, 556, 1.05, t);
}

export function workshopHotspots(state) {
  return [
    {
      id: 'drawer', label: 'Workbench Drawer', x: 556, y: 412, w: 168, h: 82,
      onClick() {
        if (!state.drawerOpen && !state.hasKey) state.say(LINES.drawerLocked);
        else if (!state.drawerOpen) {
          state.drawerOpen = true;
          state.hasOil = true;
          state.take('oil');
          state.say(LINES.drawerOpen);
        } else state.say(LINES.drawerEmpty);
      },
    },
    {
      id: 'shelf', label: 'Shelf', x: 950, y: 116, w: 230, h: 140,
      onClick() {
        if (!state.hasCloth) {
          state.hasCloth = true;
          state.take('cloth');
          state.say(LINES.shelfTake);
        } else state.say(LINES.shelfEmpty);
      },
    },
    {
      id: 'matches', label: 'Matchbox', x: 326, y: 414, w: 52, h: 32,
      onClick() {
        if (!state.hasMatches) {
          state.hasMatches = true;
          state.take('matches');
          state.say(LINES.matchesTake);
        } else state.say(LINES.matchesEmpty);
      },
    },
    {
      id: 'stairs', label: 'Winding Stair', x: 1120, y: 250, w: 140, h: 246,
      onClick() {
        state.say(LINES.stairsUp);
        goTo(state, 'lamp');
      },
    },
    {
      id: 'doorout', label: 'Path Door', x: 40, y: 380, w: 84, h: 136,
      onClick() {
        state.say(LINES.doorOut);
        goTo(state, 'cliff');
      },
    },
  ];
}

// ----------------------------------------------------------------- lamp ---

/** The lamp room: the great Fresnel lens, the oil tank, the sea beyond. */
export function paintLamp(ctx, state, t) {
  // Round room: deep blue walls, brass ribs, stone floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, '#232c44');
  wall.addColorStop(1, '#141a2c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(120 + i * 260, 0);
    ctx.lineTo(60 + i * 300, SCENE_HEIGHT);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(0, 520, VIEW_WIDTH, 76);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 170, 520);
    ctx.lineTo(i * 170 + 40, 596);
    ctx.stroke();
  }
  // Arched window on the night sea, with two ships waiting for the light.
  ctx.fillStyle = '#16283d';
  rr(ctx, 900, 110, 280, 170, 60);
  ctx.fill();
  ctx.fillStyle = '#2e5a6e';
  ctx.fillRect(910, 220, 260, 50);
  ctx.fillStyle = '#e8a35c';
  ctx.fillRect(910, 196, 260, 24);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#241f1a';
  for (let i = 0; i < 2; i += 1) {
    const sx = 960 + i * 110;
    ctx.beginPath();
    ctx.moveTo(sx - 20, 248);
    ctx.lineTo(sx + 20, 248);
    ctx.lineTo(sx + 12, 258);
    ctx.lineTo(sx - 12, 258);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx, 226);
    ctx.lineTo(sx, 248);
    ctx.lineTo(sx + 12, 244);
    ctx.closePath();
    ctx.fill();
  }
  // The great lens: brass frame, rings of glass, lit from within when clean.
  const cx = 640;
  const cy = 290;
  if (state.lensClean || state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
    glow.addColorStop(0, state.lampLit ? 'rgba(255, 220, 130, 0.75)' : 'rgba(190, 225, 235, 0.3)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 270, cy - 270, 540, 540);
  }
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, cx - 130, cy - 180, 260, 380, 20);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 4;
  ctx.stroke();
  const glass = state.lensClean ? '#cfeef5' : '#8a9a94';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 108 - i * 16, 158 - i * 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 31, 26, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (!state.lensClean) {
    for (let i = 0; i < 14; i += 1) {
      dab(ctx, cx - 90 + ((i * 53) % 180), cy - 140 + ((i * 71) % 280), 12, 6, '#5d564c', 0.5);
    }
  }
  if (state.lampLit) {
    dab(ctx, cx, cy, 40, 56, '#fff3c0', 0.95);
    dab(ctx, cx, cy, 22, 32, '#ffffff', 0.95);
  }
  // The burner and wick at the lens foot.
  ctx.fillStyle = '#241f1a';
  rr(ctx, cx - 46, cy + 168, 92, 26, 6);
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffb347' : '#d9a441';
  dab(ctx, cx, cy + 160, 7, 12, state.lampLit ? '#ff7a2f' : '#f2c96b', 1);
  // The oil tank, with a gauge that reads full once filled.
  ctx.fillStyle = '#4a4a52';
  rr(ctx, 950, 380, 150, 140, 12);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(1000, 356, 50, 26);
  ctx.fillStyle = '#1d1712';
  ctx.beginPath();
  ctx.arc(1025, 420, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f4e8c8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1025, 420);
  const gauge = state.tankFilled ? -0.9 : -2.4;
  ctx.lineTo(1025 + Math.cos(gauge) * 16, 420 + Math.sin(gauge) * 16);
  ctx.stroke();
  ctx.fillStyle = state.tankFilled ? '#e8a35c' : '#3a3f4a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.tankFilled ? 'FULL' : 'EMPTY', 992, 470);
  // Stairs down, back to the workshop.
  ctx.fillStyle = '#33241a';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(60, 500 - i * 20, 150 - i * 12, 18);
  }
  paintCharacter(ctx, 300, 556, 1.05, t);
}

export function lampHotspots(state) {
  return [
    {
      id: 'lens', label: 'Great Lens', x: 520, y: 108, w: 240, h: 330,
      onClick() {
        if (state.selected === 'cloth' && !state.lensClean) {
          state.lensClean = true;
          state.drop('cloth');
          state.say(LINES.lensClean);
        } else if (!state.lensClean) state.say(LINES.lensDirty);
        else state.say(LINES.lensDone);
      },
    },
    {
      id: 'tank', label: 'Oil Tank', x: 946, y: 352, w: 158, h: 172,
      onClick() {
        if (state.selected === 'oil' && !state.tankFilled) {
          state.tankFilled = true;
          state.drop('oil');
          state.say(LINES.tankFill);
        } else if (!state.tankFilled) state.say(LINES.tankEmpty);
        else state.say(LINES.tankFull);
      },
    },
    {
      id: 'lamp', label: 'Lamp Burner', x: 590, y: 448, w: 100, h: 60,
      onClick() {
        if (!state.lensClean) state.say(LINES.lampDirty);
        else if (!state.tankFilled) state.say(LINES.lampNoOil);
        else if (!state.hasMatches) state.say(LINES.lampNoMatch);
        else if (state.selected === 'matches' || state.selected === null) {
          state.lampLit = true;
          state.drop('matches');
          state.say(LINES.lampLit);
          state.screen = 'ending';
        } else wrongItem(state);
      },
    },
    {
      id: 'window', label: 'Sea Window', x: 900, y: 110, w: 280, h: 170,
      onClick() { state.say(LINES.lampLit ? LINES.nothingHere : 'Two ships wait in the dark, watching for a light that is not there.'); },
    },
    {
      id: 'stairsdown', label: 'Stairs Down', x: 56, y: 380, w: 160, h: 140,
      onClick() {
        state.say(LINES.stairsDown);
        goTo(state, 'workshop');
      },
    },
  ];
}

// ------------------------------------------------------------ the lookup ---

/** Every scene, by id: its painter, its hotspots and its idle line. */
export const SCENES = {
  cliff: { paint: paintCliff, hotspots: cliffHotspots, idle: IDLE.cliff },
  workshop: { paint: paintWorkshop, hotspots: workshopHotspots, idle: IDLE.workshop },
  lamp: { paint: paintLamp, hotspots: lampHotspots, idle: IDLE.lamp },
};

/** Hotspots for the scene Lina is standing in right now. */
export function currentHotspots(state) {
  return SCENES[state.scene].hotspots(state);
}
