import * as THREE from 'three';

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function finish(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Floating badge label (used above 3D objects). Returns a canvas texture.
export function makeLabelTexture(text, { tone = 'dark' } = {}) {
  const label = String(text ?? '');
  const fontSize = 52;
  const padX = 28;
  const h = 96;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const font = `700 ${fontSize}px "Segoe UI", Arial, sans-serif`;
  mctx.font = font;
  const textW = Math.ceil(mctx.measureText(label).width);
  const w = Math.max(140, textW + padX * 2 + 16);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const bg = tone === 'light' ? 'rgba(255,255,255,0.94)' : 'rgba(15,23,42,0.88)';
  const fg = tone === 'light' ? '#0f172a' : '#f8fafc';
  roundRect(ctx, 3, 8, w - 6, h - 16, 18);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = tone === 'light' ? 'rgba(15,23,42,0.28)' : 'rgba(148,163,184,0.6)';
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.fillText(label, w / 2, h / 2 + 2);

  return finish(canvas);
}

// Building signboard texture (coloured plate with bold text).
export function makeSignTexture(text, { bg = '#0f172a', fg = '#ffffff' } = {}) {
  const label = String(text ?? '');
  const fontSize = 64;
  const padX = 36;
  const h = fontSize + 44;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const font = `800 ${fontSize}px "Segoe UI", Arial, sans-serif`;
  mctx.font = font;
  const textW = Math.ceil(mctx.measureText(label).width);
  const w = Math.max(180, textW + padX * 2);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  roundRect(ctx, 3, 3, w - 6, h - 6, 16);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.fillText(label, w / 2, h / 2 + 3);

  return finish(canvas);
}

// Flat ground text (used for zone titles). Returns a transparent canvas texture.
export function makeGroundTexture(text) {
  const label = String(text ?? '');
  const fontSize = 84;
  const pad = 20;
  const measure = document.createElement('canvas').getContext('2d');
  const font = `800 ${fontSize}px "Segoe UI", Arial, sans-serif`;
  measure.font = font;
  const textW = Math.ceil(measure.measureText(label).width);
  const w = textW + pad * 2;
  const h = fontSize + pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(label, w / 2, h / 2 + 4);

  return finish(canvas);
}
