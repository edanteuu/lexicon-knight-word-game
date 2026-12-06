// Board renderer: draws the letter grid as beveled storybook tiles on a
// parchment-and-ember backdrop, with the knight token, the gate, the
// traced path ribbon and the Guardian silhouette. All art is canvas
// shapes and gradients — painterly shading, readable silhouettes, no
// image files.

import { GRID_SIZE } from './grid-builder.js';
import { isEmberTile, chainMultiplier, chainLabel } from './ember-chain.js';

export const TILE = 104;
export const GAP = 10;
export const BOARD_PIXELS = GRID_SIZE * TILE + (GRID_SIZE + 1) * GAP;

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, accent) {
  const grad = ctx.createRadialGradient(BOARD_PIXELS / 2, BOARD_PIXELS * 0.35, 80, BOARD_PIXELS / 2, BOARD_PIXELS / 2, BOARD_PIXELS * 0.85);
  grad.addColorStop(0, '#3a2b57');
  grad.addColorStop(0.55, '#241a3d');
  grad.addColorStop(1, '#120c22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BOARD_PIXELS, BOARD_PIXELS);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(BOARD_PIXELS - 90, 84, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, BOARD_PIXELS - 70, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawTile(ctx, x, y, letter, state, accent) {
  const grad = ctx.createLinearGradient(x, y, x, y + TILE);
  if (state === 'path') { grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(1, '#f5b942'); }
  else if (state === 'ember') { grad.addColorStop(0, '#ffd9a0'); grad.addColorStop(0.55, '#ff9d5c'); grad.addColorStop(1, '#e05d2a'); }
  else if (state === 'weakness') { grad.addColorStop(0, '#ffe3c2'); grad.addColorStop(1, '#e8a04c'); }
  else { grad.addColorStop(0, '#f7ecd2'); grad.addColorStop(1, '#d9c39a'); }
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  roundedRect(ctx, x, y, TILE, TILE, 16);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = state === 'path' ? 5 : (state === 'ember' ? 4 : 2);
  ctx.strokeStyle = state === 'path' ? '#fff3c4' : (state === 'ember' ? '#ffb36a' : 'rgba(90,60,20,0.55)');
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundedRect(ctx, x + 6, y + 5, TILE - 12, 26, 10);
  ctx.fill();
  ctx.fillStyle = state === 'path' ? '#5b3410' : '#3d2a12';
  ctx.font = '700 56px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, x + TILE / 2, y + TILE / 2 + 4);
  if (state === 'weakness') {
    ctx.fillStyle = '#b3540a';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('★', x + TILE - 19, y + 22);
  }
  if (state === 'ember') {
    ctx.fillStyle = '#fff3c4';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('🔥', x + TILE - 20, y + 23);
  }
}

function drawGate(ctx, x, y) {
  ctx.save();
  ctx.translate(x + TILE / 2, y + TILE / 2);
  ctx.strokeStyle = '#7dffb0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-30, 34);
  ctx.lineTo(-30, -8);
  ctx.quadraticCurveTo(0, -40, 30, -8);
  ctx.lineTo(30, 34);
  ctx.stroke();
  ctx.fillStyle = 'rgba(125,255,176,0.25)';
  ctx.beginPath();
  ctx.moveTo(-30, 34);
  ctx.lineTo(-30, -8);
  ctx.quadraticCurveTo(0, -40, 30, -8);
  ctx.lineTo(30, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eafff1';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GATE', 0, 18);
  ctx.restore();
}

function drawKnight(ctx, x, y, facing) {
  ctx.save();
  // Keep the whole knight (sword included) inside the board even
  // on edge tiles.
  const cx = Math.max(40, Math.min(BOARD_PIXELS - 40, x + TILE / 2));
  ctx.translate(cx, y + TILE / 2);
  ctx.scale(facing * 1.85, 1.85);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fd0ff';
  ctx.beginPath();
  ctx.moveTo(-14, 32);
  ctx.lineTo(-10, -6);
  ctx.quadraticCurveTo(0, -16, 10, -6);
  ctx.lineTo(14, 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfe9ff';
  ctx.beginPath();
  ctx.arc(0, -20, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5d73';
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.quadraticCurveTo(18, -30, 12, -16);
  ctx.quadraticCurveTo(4, -24, 0, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8f4ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, 4);
  ctx.lineTo(28, -18);
  ctx.stroke();
  ctx.fillStyle = '#20304a';
  ctx.fillRect(-9, -24, 18, 5);
  ctx.restore();
}

function drawGuardianSilhouette(ctx, chamberIndex, accent, hurtFlash, weakness) {
  // Medallion centred on the junction of the first four tiles, so the
  // Guardian looms over the board without hiding any tile's letter.
  const cx = GAP + TILE + GAP / 2;
  const cy = GAP + TILE + GAP / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fillStyle = '#241640';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.translate(cx, cy - 6);
  ctx.scale(0.8, 0.8);
  ctx.globalAlpha = hurtFlash > 0 ? 1 : 0.92;
  ctx.fillStyle = hurtFlash > 0 ? '#ff8a7a' : '#1a1030';
  const kind = chamberIndex % 4;
  ctx.beginPath();
  if (kind === 0) { // horned imp
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.moveTo(-28, -22); ctx.lineTo(-44, -46); ctx.lineTo(-12, -30);
    ctx.moveTo(28, -22); ctx.lineTo(44, -46); ctx.lineTo(12, -30);
  } else if (kind === 1) { // warden helm
    ctx.moveTo(-34, 30); ctx.lineTo(-30, -18); ctx.quadraticCurveTo(0, -44, 30, -18); ctx.lineTo(34, 30); ctx.closePath();
  } else if (kind === 2) { // serpent coil
    ctx.arc(0, 8, 30, 0, Math.PI * 2);
    ctx.moveTo(-8, -14); ctx.quadraticCurveTo(0, -42, 18, -38); ctx.quadraticCurveTo(30, -30, 22, -18);
  } else { // moth wings
    ctx.ellipse(-26, -6, 26, 14, -0.5, 0, Math.PI * 2);
    ctx.ellipse(26, -6, 26, 14, 0.5, 0, Math.PI * 2);
    ctx.moveTo(0, -22); ctx.lineTo(0, 26);
  }
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-11, -4, 4.5, 0, Math.PI * 2);
  ctx.arc(11, -4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = accent;
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`★${weakness}`, cx, cy + 36);
  ctx.restore();
}

function drawKnightTrail(ctx, knight) {
  // Fading footprints where the knight has already walked, so the
  // board itself shows that spelled words move him.
  const trail = knight.trail || [];
  trail.forEach((tile, i) => {
    const { x, y } = tileOrigin(tile.row, tile.col);
    const fade = 0.16 + 0.5 * ((i + 1) / Math.max(1, trail.length));
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#8fd0ff';
    ctx.beginPath();
    ctx.arc(x + TILE / 2 - 14, y + TILE - 18, 6, 0, Math.PI * 2);
    ctx.arc(x + TILE / 2 + 14, y + TILE - 10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function drawPathArrowhead(ctx, path) {
  if (path.length < 2) return;
  const prev = tileOrigin(path[path.length - 2].row, path[path.length - 2].col);
  const last = tileOrigin(path[path.length - 1].row, path[path.length - 1].col);
  const x1 = prev.x + TILE / 2;
  const y1 = prev.y + TILE / 2;
  const x2 = last.x + TILE / 2;
  const y2 = last.y + TILE / 2;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.translate(x2, y2);
  ctx.rotate(angle);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(-6, -15);
  ctx.lineTo(-6, 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function tileOrigin(row, col) {
  return { x: GAP + col * (TILE + GAP), y: GAP + row * (TILE + GAP) };
}

export function tileAtPoint(px, py) {
  const col = Math.floor((px - GAP) / (TILE + GAP));
  const row = Math.floor((py - GAP) / (TILE + GAP));
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return null;
  const origin = tileOrigin(row, col);
  if (px < origin.x || px > origin.x + TILE || py < origin.y || py > origin.y + TILE) return null;
  return { row, col };
}

function drawChainBadge(ctx, chain) {
  // Compact badge in the board's top-right corner; the GATE arch is
  // redrawn over it afterwards so the exit stays readable.
  if (!chain || chain.chainLevel <= 0) return;
  const label = `🔥 CHAIN ${chainLabel(chain)}`;
  ctx.save();
  ctx.font = '700 22px Georgia, serif';
  const w = ctx.measureText(label).width + 26;
  const x = BOARD_PIXELS - w - 10;
  const y = 10;
  ctx.fillStyle = 'rgba(61,23,10,0.9)';
  roundedRect(ctx, x, y, w, 38, 19);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffb36a';
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 20);
  ctx.restore();
}

export function drawBoard(ctx, view) {
  const { grid, path, knight, gate, chamber, chamberIndex, hurtFlash, popups, chain } = view;
  drawBackdrop(ctx, chamber.accent);
  const pathKeys = new Set(path.map((t) => t.row * GRID_SIZE + t.col));
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const { x, y } = tileOrigin(r, c);
      const letter = grid[r][c];
      const state = pathKeys.has(r * GRID_SIZE + c) ? 'path' : (chain && isEmberTile(chain, r, c) ? 'ember' : (letter === chamber.weakness ? 'weakness' : 'idle'));
      drawTile(ctx, x, y, letter, state, chamber.accent);
      if (r === gate.row && c === gate.col) drawGate(ctx, x, y);
    }
  }
  drawKnightTrail(ctx, knight);
  if (path.length > 1) {
    ctx.strokeStyle = 'rgba(255,243,196,0.95)';
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    path.forEach((tile, i) => {
      const { x, y } = tileOrigin(tile.row, tile.col);
      const cx = x + TILE / 2;
      const cy = y + TILE / 2;
      if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    drawPathArrowhead(ctx, path);
    path.forEach((tile, i) => {
      const { x, y } = tileOrigin(tile.row, tile.col);
      ctx.fillStyle = '#5b3410';
      ctx.beginPath();
      ctx.arc(x + 20, y + 20, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x + 20, y + 21);
    });
  }
  drawGuardianSilhouette(ctx, chamberIndex, chamber.accent, hurtFlash, chamber.weakness);
  const knightOrigin = tileOrigin(knight.row, knight.col);
  drawKnight(ctx, knightOrigin.x, knightOrigin.y, knight.facing);
  drawChainBadge(ctx, chain);
  const gateOrigin = tileOrigin(gate.row, gate.col);
  drawGate(ctx, gateOrigin.x, gateOrigin.y);
  for (const popup of popups || []) {
    ctx.fillStyle = popup.color;
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.max(0, 1 - popup.age / 60);
    ctx.fillText(popup.text, popup.x, popup.y - popup.age * 0.7);
    ctx.globalAlpha = 1;
  }
}
