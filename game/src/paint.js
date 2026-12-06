// Painters: everything the game shows is drawn here from code — no images,
// no fonts beyond the browser's own — so the game runs from static files
// alone and every screenshot is a render of this module.
import { PALETTE, VIEW_WIDTH, VIEW_HEIGHT, SCENE_HEIGHT } from './config.js';
import { ITEMS } from './state.js';

/** A soft-edged ellipse, the brush dab every painted surface is built from. */
export function dab(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A rounded rectangle path, for windows, doors, panels and buttons. */
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Dusk sky with a low sun, drifting cloud bands and the first stars. */
export function paintSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  // Stars, fading in as the eye climbs.
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173.3) % VIEW_WIDTH;
    const y = (i * 61.7) % 210;
    const tw = 0.35 + 0.3 * Math.sin(t / 900 + i);
    dab(ctx, x, y, 1.6, 1.6, '#fff6d8', Math.max(0, tw) * (1 - y / 260));
  }
  // Low sun, half-sunk, with a warm halo.
  const sunX = 980;
  const sunY = 470;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255, 190, 110, 0.85)');
  halo.addColorStop(0.4, 'rgba(255, 140, 70, 0.28)');
  halo.addColorStop(1, 'rgba(255, 140, 70, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  dab(ctx, sunX, sunY, 46, 46, '#ffd9a0', 0.95);
  dab(ctx, sunX, sunY, 34, 34, '#ffedb8', 0.95);
  // Slow cloud bands, darker than the sky behind them.
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 331 + t * 0.006) % (VIEW_WIDTH + 320)) - 160;
    const cy = 70 + i * 46;
    dab(ctx, cx, cy, 150, 15, '#2c3358', 0.55);
    dab(ctx, cx + 60, cy + 8, 110, 12, '#3a3f6e', 0.5);
  }
}

/** The sea under the cliff, with a moonlit path and slow swell lines. */
export function paintSea(ctx, top, t) {
  const g = ctx.createLinearGradient(0, top, 0, SCENE_HEIGHT);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, VIEW_WIDTH, SCENE_HEIGHT - top);
  // Sun path: broken gold on the water.
  for (let i = 0; i < 9; i += 1) {
    const y = top + 14 + i * 9;
    const w = 60 + i * 26 + Math.sin(t / 700 + i * 2) * 8;
    dab(ctx, 980, y, w / 2, 3, '#e8a35c', 0.5 - i * 0.04);
  }
  // Swell lines drifting left.
  ctx.strokeStyle = 'rgba(190, 225, 235, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = top + 26 + i * 16;
    const off = (t * 0.02 + i * 137) % 260;
    ctx.beginPath();
    for (let x = -off; x < VIEW_WIDTH; x += 260) {
      ctx.moveTo(x, y + Math.sin((x + t / 900) / 90) * 3);
      ctx.quadraticCurveTo(x + 40, y - 4, x + 80, y);
    }
    ctx.stroke();
  }
}

/** The lighthouse: striped tower, gallery, lamp room and cap. `lit` burns the lamp. */
export function paintLighthouse(ctx, x, baseY, h, lit, t) {
  const w = h * 0.16;
  const top = baseY - h;
  // Tower: alternating cream and brick-red bands, slightly tapered.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x - w * 0.36, top + 46);
  ctx.lineTo(x + w * 0.36, top + 46);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath();
  ctx.clip();
  const bands = 5;
  for (let i = 0; i < bands; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#f4e8c8' : '#a34a32';
    ctx.fillRect(x - w, top + 46 + (i * (h - 46)) / bands, w * 2, (h - 46) / bands + 1);
  }
  // Weathering dabs on the tower.
  for (let i = 0; i < 26; i += 1) {
    dab(ctx, x - w / 2 + ((i * 47) % w), top + 60 + ((i * 89) % (h - 80)), 7, 4, '#7a3a28', 0.18);
  }
  ctx.restore();
  // Small tower windows.
  for (let i = 0; i < 3; i += 1) {
    const wy = top + 90 + i * ((h - 140) / 3);
    ctx.fillStyle = lit ? '#ffd98a' : '#2c3358';
    rr(ctx, x - 6, wy, 12, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#241f1a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Gallery rail and lamp room.
  ctx.fillStyle = '#241f1a';
  ctx.fillRect(x - w * 0.52, top + 30, w * 1.04, 16);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a4a5e';
  rr(ctx, x - w * 0.34, top + 2, w * 0.68, 30, 4);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, top + 16, 4, x, top + 16, 130);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.9)');
    glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 140, top - 120, 280, 280);
    // The beam, sweeping slowly across the sea.
    const ang = -0.5 + 0.45 * Math.sin(t / 2600);
    ctx.save();
    ctx.translate(x, top + 16);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Cap and finial.
  ctx.fillStyle = '#241f1a';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.42, top + 2);
  ctx.lineTo(x, top - 22);
  ctx.lineTo(x + w * 0.42, top + 2);
  ctx.closePath();
  ctx.fill();
  dab(ctx, x, top - 24, 3, 3, PALETTE.brassLight, 1);
}

/** The keeper's cottage: stone walls, a shingled roof, one warm window. */
export function paintCottage(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.stone;
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.stoneDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Stone courses.
  ctx.strokeStyle = 'rgba(93, 86, 76, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + (h * i) / 4);
    ctx.lineTo(x + w - 4, y + (h * i) / 4);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = '#5d3a28';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 6);
  ctx.lineTo(x + w / 2, y - 52);
  ctx.lineTo(x + w + 14, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Warm window and door.
  ctx.fillStyle = '#ffd98a';
  rr(ctx, x + 18, y + 26, 34, 40, 4);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 35, y + 26);
  ctx.lineTo(x + 35, y + 66);
  ctx.moveTo(x + 18, y + 46);
  ctx.lineTo(x + 52, y + 46);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x + w - 58, y + h - 78, 42, 78, 6);
  ctx.fill();
  ctx.strokeStyle = '#241f1a';
  ctx.stroke();
  dab(ctx, x + w - 24, y + h - 40, 4, 4, PALETTE.brassLight, 1);
  // Chimney with a curl of smoke.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x + w - 34, y - 62, 22, 44);
  dab(ctx, x + w - 22, y - 78, 10, 6, '#cbbfb2', 0.35);
  dab(ctx, x + w - 12, y - 96, 13, 7, '#cbbfb2', 0.25);
}

/** Lina, the keeper: a hooded cloak, a small lit face, a lantern in her hand. */
export function paintCharacter(ctx, x, y, s, t) {
  const bob = Math.sin(t / 700) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // Lantern glow first, so it sits behind her arm.
  const glow = ctx.createRadialGradient(26, -52, 2, 26, -52, 46);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-24, -102, 100, 100);
  // Cloak.
  ctx.fillStyle = '#3d5a4a';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(14, -98, 16, -78);
  ctx.quadraticCurveTo(24, -40, 30, 0);
  ctx.quadraticCurveTo(0, 6, -30, 0);
  ctx.quadraticCurveTo(-24, -40, -16, -78);
  ctx.quadraticCurveTo(-14, -98, 0, -96);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(20, 40, 30, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -70);
  ctx.quadraticCurveTo(-10, -40, -14, -4);
  ctx.moveTo(8, -70);
  ctx.quadraticCurveTo(10, -40, 14, -4);
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = '#33503f';
  ctx.beginPath();
  ctx.arc(0, -86, 17, 0, Math.PI * 2);
  ctx.fill();
  dab(ctx, 0, -84, 9, 10, '#e8b98d', 1);
  dab(ctx, -4, -86, 1.6, 1.6, '#241f1a', 1);
  dab(ctx, 4, -86, 1.6, 1.6, '#241f1a', 1);
  // Arm to the lantern.
  ctx.strokeStyle = '#33503f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.quadraticCurveTo(22, -58, 26, -52);
  ctx.stroke();
  // The lantern itself.
  ctx.fillStyle = '#241f1a';
  rr(ctx, 19, -58, 14, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 22, -55, 8, 12, 2);
  ctx.fill();
  ctx.restore();
}

/** The little painted icon each inventory item shows in the strip. */
export function paintItemIcon(ctx, id, x, y, size) {
  const s = size / 44;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-6, -6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 16);
    ctx.moveTo(10, 10);
    ctx.lineTo(16, 4);
    ctx.moveTo(14, 14);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a6a55';
    rr(ctx, -14, -8, 26, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#5d4f3d';
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.quadraticCurveTo(18, -16, 16, -24);
    ctx.lineTo(10, -24);
    ctx.quadraticCurveTo(10, -14, 2, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillRect(-14, -12, 10, 5);
  } else if (id === 'cloth') {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.quadraticCurveTo(0, -18, 16, -8);
    ctx.quadraticCurveTo(12, 6, 16, 14);
    ctx.quadraticCurveTo(0, 20, -16, 12);
    ctx.quadraticCurveTo(-12, 0, -16, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8b09a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.quadraticCurveTo(0, -8, 12, -2);
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(0, 0, 12, 6);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a34a32';
    rr(ctx, -16, -10, 32, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f4e8c8';
    ctx.fillRect(-16, -4, 32, 4);
    ctx.fillStyle = '#e8b98d';
    rr(ctx, -12, -18, 4, 10, 2);
    ctx.fill();
    ctx.fillStyle = '#a34a32';
    dab(ctx, -10, -18, 2.5, 2.5, '#7a2f1e', 1);
  }
  ctx.restore();
}

/** The pulsing amber ring and name tag a hovered hotspot wears. */
export function paintHotspotGlow(ctx, hotspot, t) {
  const pulse = 0.55 + 0.3 * Math.sin(t / 240);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 179, 71, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t / 40;
  rr(ctx, hotspot.x, hotspot.y, hotspot.w, hotspot.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.85)';
  ctx.font = '600 17px Georgia, serif';
  const label = hotspot.label;
  const tw = ctx.measureText(label).width;
  const lx = Math.min(Math.max(hotspot.x + hotspot.w / 2 - tw / 2 - 10, 8), VIEW_WIDTH - tw - 20);
  const ly = hotspot.y - 30 < 8 ? hotspot.y + hotspot.h + 8 : hotspot.y - 30;
  rr(ctx, lx, ly, tw + 20, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(label, lx + 10, ly + 18);
  ctx.restore();
}

/** The dialogue bar: dark parchment, Lina's line in cream. */
export function paintDialogueBar(ctx, text) {
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(0, 600, VIEW_WIDTH, 58);
  ctx.fillStyle = '#3a2f24';
  ctx.fillRect(0, 600, VIEW_WIDTH, 2);
  ctx.fillStyle = '#f4e8c8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(text, 28, 637);
}

/** The inventory strip: brass-rimmed slots, icons, names, selected glow. */
export function paintInventory(ctx, state) {
  ctx.fillStyle = '#241c14';
  ctx.fillRect(0, 664, VIEW_WIDTH, 56);
  ctx.fillStyle = '#3a2f24';
  ctx.fillRect(0, 664, VIEW_WIDTH, 2);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '600 13px Georgia, serif';
  ctx.fillText('INVENTORY', 28, 697);
  const startX = 150;
  state.inventory.forEach((id, i) => {
    const x = startX + i * 150;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#4a3418' : '#33291d';
    rr(ctx, x, 672, 138, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.amber : '#6b5a3e';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    paintItemIcon(ctx, id, x + 26, 692, 34);
    ctx.fillStyle = selected ? '#ffe9b8' : '#e8dcc0';
    ctx.font = '600 16px Georgia, serif';
    ctx.fillText(ITEMS[id].name, x + 48, 697);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8d7f68';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Empty pockets — the cliff path may hide something.', 150, 697);
  }
  // Moves counter, bottom right.
  ctx.fillStyle = '#8d7f68';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.moves} moves`, VIEW_WIDTH - 28, 697);
  ctx.textAlign = 'left';
}

/** The title screen: the tower at dusk, the name, one line of invitation. */
export function paintTitle(ctx, t) {
  paintSky(ctx, t);
  paintSea(ctx, 470, t);
  // Cliff silhouette.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 596);
  ctx.lineTo(0, 500);
  ctx.quadraticCurveTo(300, 460, 560, 510);
  ctx.quadraticCurveTo(900, 560, 1280, 500);
  ctx.lineTo(1280, 596);
  ctx.closePath();
  ctx.fill();
  paintLighthouse(ctx, 1010, 540, 430, false, t);
  paintCottage(ctx, 120, 430, 210, 130);
  paintCharacter(ctx, 620, 560, 1.15, t);
  // Title card.
  ctx.fillStyle = 'rgba(20, 16, 12, 0.55)';
  rr(ctx, 300, 92, 680, 150, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST LANTERN', 640, 158);
  ctx.fillStyle = '#e8a35c';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('a point-and-click tale of one keeper, one storm, one light', 640, 196);
  ctx.fillStyle = '#f4e8c8';
  ctx.font = '600 24px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere to begin', 640, 292);
  ctx.globalAlpha = 1;
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  ctx.fillText('Hover to name what you see · Click to look, take and use · Keys 1–4 pick an item', 640, 330);
  ctx.textAlign = 'left';
}

/** The ending: dawn breaks, the beam turns, the ships come home. */
export function paintEnding(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  g.addColorStop(0, '#2c3358');
  g.addColorStop(0.6, '#c96f3f');
  g.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  paintSea(ctx, 430, t);
  // Rocky foreground the keeper and the tower stand on.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(0, 596);
  ctx.lineTo(0, 524);
  ctx.quadraticCurveTo(400, 500, 760, 522);
  ctx.quadraticCurveTo(1080, 540, 1280, 516);
  ctx.lineTo(1280, 596);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 40; i += 1) {
    dab(ctx, (i * 211) % 1280, 528 + ((i * 47) % 22), 12, 4, PALETTE.grass, 0.7);
  }
  paintLighthouse(ctx, 1010, 520, 430, true, t);
  paintCharacter(ctx, 620, 556, 1.15, t);
  // Three little ships on the horizon, sailing toward the light.
  for (let i = 0; i < 3; i += 1) {
    const sx = 180 + i * 190 + Math.sin(t / 3000 + i) * 8;
    const sy = 452 + i * 10;
    ctx.fillStyle = '#241f1a';
    ctx.beginPath();
    ctx.moveTo(sx - 22, sy);
    ctx.lineTo(sx + 22, sy);
    ctx.lineTo(sx + 14, sy + 10);
    ctx.lineTo(sx - 14, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx, sy - 26);
    ctx.lineTo(sx, sy);
    ctx.lineTo(sx + 14, sy - 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(20, 16, 12, 0.6)';
  rr(ctx, 280, 84, 720, 150, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', 640, 150);
  ctx.fillStyle = '#f4e8c8';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Three ships turn for home. The keeper smiles, and sleeps at last.', 640, 192);
  const seconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  ctx.fillText(`Finished in ${state.moves} moves · ${seconds} seconds · Click to play again`, 640, 292);
  ctx.textAlign = 'left';
}

