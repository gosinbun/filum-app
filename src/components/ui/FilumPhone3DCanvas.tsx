import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';

export interface StageMetrics {
  /** Held hand & 3D Pixel 10 Pro Moonstone scale (0.78 at 1440x900 master reference) */
  heldScale: number;
  /** Held vertical center offset in CSS px (+48px at 1440x900) */
  heldYPx: number;
  /** Section 2 landed 2D & 3D Pixel 10 Pro Moonstone scale (0.90 at 1440x900) */
  landingScale: number;
  /** Exact Three.js world-unit Y coordinate of Section 2's phone slot at p = 1.0 (1 unit = 100px) */
  landingY: number;
  /** Horizontal sway amplitude factor (1.0 on desktop, scaled cleanly on narrow mobile viewports) */
  swayFactor: number;
}

interface FilumPhone3DCanvasProps {
  /** Smooth spring-damped runway scroll progress (0..1) */
  progress: MotionValue<number>;
  /** Live viewport-responsive scale & landing coordinates */
  metricsRef: React.MutableRefObject<StageMetrics>;
  /** Incremented on viewport metric changes to trigger immediate re-render */
  metricsKey: number;
}

// World-unit constants: 1.0 world unit = 100 CSS pixels at z = 0
// Exact match to 2D Google Pixel 10 Pro Moonstone (<FilumMobilePhone /> 286x608px, rounded-[42px])
const PHONE_W = 2.86;
const PHONE_H = 6.08;
const PHONE_D = 0.23;
const PHONE_R = 0.42;
const SCREEN_W = 2.7;
const SCREEN_H = 5.92;
const SCREEN_R = 0.34;
const CAMERA_FOV = 34;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutSine(t: number): number {
  const c = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

/**
 * Create a rounded rectangle / stadium pill THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return shape;
}

/**
 * Create a rounded plane geometry with normalized 0..1 UVs.
 */
function createRoundedPlaneGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const geom = new THREE.ShapeGeometry(createRoundedRectShape(w, h, r), 16);
  const pos = geom.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + w / 2) / w;
    uv[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geom;
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 2
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Draw crisp static 2x Retina (540x1184) Filum Workspace UI texture once on mount
 * matching the exact Filum Android Companion screen.
 */
function createStaticFilumScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 540;
  const H = 1184;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Carbon OLED base
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, W, H);

  // Top Status Bar
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('12:09', 42, 42);

  // Centered Pixel Punch-Hole Selfie Camera
  ctx.beginPath();
  ctx.arc(W / 2, 34, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#000000';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, 34, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#382f5c';
  ctx.fill();

  // Status indicators (neutral gray — zero green)
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.fillRect(W - 122, 36, 4, 8);
  ctx.fillRect(W - 114, 32, 4, 12);
  ctx.fillRect(W - 106, 27, 4, 17);
  ctx.fillRect(W - 98, 22, 4, 22);
  fillRoundRect(ctx, W - 76, 26, 32, 16, 4, 'rgba(161,161,170,0.22)', 'rgba(161,161,170,0.75)', 2);
  ctx.fillStyle = 'rgba(161,161,170,0.85)';
  ctx.fillRect(W - 72, 30, 22, 8);

  // Curved Carbon Hero Surface
  fillRoundRect(ctx, 0, 62, W, 342, [0, 0, 52, 52], '#18181B');
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-20, 290 - i * 24);
    ctx.bezierCurveTo(140, 210 - i * 24, 320, 340 - i * 24, W + 20, 220 - i * 24);
    ctx.stroke();
  }

  // Avatar + Greeting + WORKSTATION-01 pill
  const avGrad = ctx.createLinearGradient(28, 86, 76, 134);
  avGrad.addColorStop(0, '#c4b1f8');
  avGrad.addColorStop(0.55, '#6544b7');
  avGrad.addColorStop(1, '#261a45');
  ctx.beginPath();
  ctx.arc(52, 110, 24, 0, Math.PI * 2);
  ctx.fillStyle = avGrad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A', 52, 117);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 21px Inter, system-ui, sans-serif';
  ctx.fillText('Hey alexdev!', 90, 117);

  fillRoundRect(ctx, 232, 92, 198, 36, 18, 'rgba(38,26,69,0.75)', 'rgba(101,68,183,0.65)', 2);
  ctx.beginPath();
  ctx.arc(252, 110, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#9b7ce8';
  ctx.fill();
  ctx.fillStyle = '#c4b1f8';
  ctx.font = '600 17px JetBrains Mono, monospace';
  ctx.fillText('WORKSTATION-01', 268, 116);

  // Power button icon right
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W - 50, 110, 12, -0.9, Math.PI + 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W - 50, 94);
  ctx.lineTo(W - 50, 108);
  ctx.stroke();

  // Headline
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 38px Inter, system-ui, sans-serif';
  ctx.fillText("Let's vibe-code your", 28, 206);
  ctx.fillText('best project!', 28, 252);

  // CPU / RAM telemetry pill
  fillRoundRect(ctx, 28, 294, 412, 56, 28, 'rgba(0,0,0,0.48)', 'rgba(255,255,255,0.12)', 2);
  ctx.font = '600 19px JetBrains Mono, monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillText('CPU ', 54, 329);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('11%', 102, 329);
  ctx.fillStyle = '#c4b1f8';
  ctx.fillText('(64°C)', 148, 329);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillText('•', 230, 329);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillText('RAM ', 254, 329);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('8.4/32G', 306, 329);

  // Action Pills
  fillRoundRect(ctx, 28, 430, 234, 78, 30, '#141417', 'rgba(255,255,255,0.12)', 2);
  fillRoundRect(ctx, 278, 430, 234, 78, 30, '#141417', 'rgba(255,255,255,0.12)', 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 21px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+ New Project', 145, 477);
  ctx.fillText('Open Folder', 395, 477);
  ctx.textAlign = 'left';

  // Overview Header
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 23px Inter, system-ui, sans-serif';
  ctx.fillText('Overview', 28, 564);
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.font = '500 19px JetBrains Mono, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('Swipe cards', W - 28, 564);
  ctx.textAlign = 'left';

  // Card 1: Tokens
  fillRoundRect(ctx, 28, 592, 234, 306, 42, '#18181B', 'rgba(255,255,255,0.22)', 2);
  fillRoundRect(ctx, 48, 612, 54, 54, 18, 'rgba(255,255,255,0.1)');
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px Inter, system-ui, sans-serif';
  ctx.fillText('⚡', 62, 648);
  fillRoundRect(ctx, 48, 696, 74, 30, 15, 'rgba(59,40,107,0.85)');
  fillRoundRect(ctx, 130, 696, 102, 30, 15, 'rgba(255,255,255,0.12)');
  ctx.fillStyle = '#d5c6ff';
  ctx.font = '700 15px JetBrains Mono, monospace';
  ctx.fillText('Today', 62, 716);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('7d Streak', 140, 716);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px Inter, system-ui, sans-serif';
  ctx.fillText('14.2K Tokens', 48, 766);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 17px Inter, system-ui, sans-serif';
  ctx.fillText('Total 2.18M • 12', 48, 796);
  ctx.fillText('prompts', 48, 818);
  ctx.beginPath();
  ctx.arc(218, 854, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('›', 218, 862);
  ctx.textAlign = 'left';

  // Card 2: Usage
  fillRoundRect(ctx, 278, 592, 234, 306, 42, '#1C1C22', 'rgba(255,255,255,0.12)', 2);
  fillRoundRect(ctx, 298, 612, 54, 54, 18, 'rgba(255,255,255,0.06)');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(325, 639, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  fillRoundRect(ctx, 298, 696, 74, 30, 15, 'rgba(59,40,107,0.85)');
  fillRoundRect(ctx, 380, 696, 86, 30, 15, 'rgba(255,255,255,0.12)');
  ctx.fillStyle = '#d5c6ff';
  ctx.font = '700 15px JetBrains Mono, monospace';
  ctx.fillText('Usage', 312, 716);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('AGY·OC', 392, 716);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px Inter, system-ui, sans-serif';
  ctx.fillText('Gemini 62%', 298, 766);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 17px Inter, system-ui, sans-serif';
  ctx.fillText('AGY 62% • Claude', 298, 796);
  ctx.fillText('100%', 298, 818);
  ctx.beginPath();
  ctx.arc(468, 854, 26, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('›', 468, 862);
  ctx.textAlign = 'left';

  // Page dots
  fillRoundRect(ctx, 224, 922, 34, 8, 4, '#ffffff');
  fillRoundRect(ctx, 268, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');
  fillRoundRect(ctx, 288, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');
  fillRoundRect(ctx, 308, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');

  // Pinned & Top Projects
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 23px Inter, system-ui, sans-serif';
  ctx.fillText('Pinned & Top Projects (6)', 28, 980);
  fillRoundRect(ctx, 28, 1004, W - 56, 84, 24, '#141417', 'rgba(255,255,255,0.1)', 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText('acme-web', 88, 1044);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '500 16px JetBrains Mono, monospace';
  ctx.fillText('C:\\Users\\alex\\projects\\acme-web', 88, 1072);

  // Bottom Floating Pill Navigation Bar (with crisp minimal icon strokes)
  fillRoundRect(ctx, 48, H - 148, W - 96, 102, 51, 'rgba(20,20,25,0.95)', 'rgba(255,255,255,0.14)', 2);
  fillRoundRect(ctx, 64, H - 134, 198, 74, 37, '#ffffff');

  // Workspace grid icon + label
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(86, H - 108, 8, 8);
  ctx.strokeRect(98, H - 108, 8, 8);
  ctx.strokeRect(86, H - 96, 8, 8);
  ctx.strokeRect(98, H - 96, 8, 8);
  ctx.fillStyle = '#09090B';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillText('Workspace', 120, H - 90);

  // Inactive icon circles (Folder / Chat / Settings)
  const centers = [306, 382, 456];
  centers.forEach((cx, idx) => {
    ctx.beginPath();
    ctx.arc(cx, H - 97, 28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 2.4;
    if (idx === 0) {
      // Folder glyph
      ctx.strokeRect(cx - 10, H - 104, 20, 15);
    } else if (idx === 1) {
      // Chat bubble glyph
      ctx.beginPath();
      ctx.roundRect(cx - 10, H - 105, 20, 15, 4);
      ctx.stroke();
    } else {
      // Settings circle glyph
      ctx.beginPath();
      ctx.arc(cx, H - 97, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Gesture handle
  fillRoundRect(ctx, W / 2 - 68, H - 24, 136, 7, 4, 'rgba(255,255,255,0.3)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Silky matte-frosted Google Pixel 10 Pro Moonstone (cool blue-gray slate) backplate texture
 * with authentic glossy dark-chrome Google "G" mark & subtle AO shadow under the camera bar.
 */
function createMoonstoneBackplateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Authentic Moonstone cool blue-gray frosted glass gradient (matches reference photo)
  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, '#9aa4b7');
  grad.addColorStop(0.5, '#8e98ac');
  grad.addColorStop(1, '#7e889c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle satin frosted highlight
  const sheen = ctx.createRadialGradient(280, 380, 30, 260, 480, 480);
  sheen.addColorStop(0, 'rgba(226, 233, 247, 0.22)');
  sheen.addColorStop(0.6, 'rgba(155, 124, 232, 0.08)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 1024);

  // Soft realistic ambient-occlusion drop shadow cast directly beneath the protruding horizontal camera bar
  // Camera bar center is at y = +2.00 in world units (out of PHONE_H = 6.08 -> ~17.1% from top = 175px)
  ctx.save();
  const aoGrad = ctx.createLinearGradient(0, 205, 0, 296);
  aoGrad.addColorStop(0, 'rgba(22, 26, 36, 0.42)');
  aoGrad.addColorStop(0.45, 'rgba(22, 26, 36, 0.16)');
  aoGrad.addColorStop(1, 'rgba(22, 26, 36, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.roundRect(22, 166, 468, 126, 63);
  ctx.fill();
  ctx.restore();

  // Official Glossy Dark-Chrome Google "G" Logo centered dead-middle on the Moonstone backplate
  ctx.save();
  ctx.translate(256, 512);
  ctx.scale(4.2, 4.2);
  ctx.translate(-12, -12);
  const gGrad = ctx.createLinearGradient(2, 2, 22, 22);
  gGrad.addColorStop(0, '#5a6372');
  gGrad.addColorStop(0.42, '#2d323c');
  gGrad.addColorStop(0.7, '#1f232b');
  gGrad.addColorStop(1, '#4c5565');
  ctx.fillStyle = gGrad;
  const googleG = new Path2D(
    'M21.35 11.1H12v3.2h5.35c-.45 2.3-2.35 3.9-5.35 3.9a6.2 6.2 0 1 1 0-12.4c1.65 0 3.1.62 4.2 1.63l2.42-2.42A9.6 9.6 0 1 0 12 21.6c5.55 0 9.6-3.9 9.6-9.4 0-.38-.08-.75-.25-1.1z'
  );
  ctx.fill(googleG);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Multi-coated optical sapphire camera lens texture (deep obsidian glass + blue/magenta/violet AR glint).
 */
function createCameraLensTexture(isPeriscope = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#07080d';
  ctx.fillRect(0, 0, 128, 128);

  if (isPeriscope) {
    // Rounded-rectangular telephoto prism cavity with subtle blue-violet optical reflection
    fillRoundRect(ctx, 18, 14, 92, 100, 20, '#0d1020', '#24293d', 3);
    const pGrad = ctx.createRadialGradient(54, 52, 4, 64, 64, 48);
    pGrad.addColorStop(0, 'rgba(139, 92, 246, 0.78)');
    pGrad.addColorStop(0.35, 'rgba(59, 130, 246, 0.52)');
    pGrad.addColorStop(0.7, 'rgba(30, 20, 62, 0.45)');
    pGrad.addColorStop(1, 'rgba(6, 8, 14, 0.95)');
    fillRoundRect(ctx, 24, 20, 80, 88, 16, pGrad);
    // Tiny inner glint crescent
    ctx.fillStyle = 'rgba(216, 180, 254, 0.42)';
    ctx.beginPath();
    ctx.ellipse(52, 46, 14, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Concentric machined aperture rings
    const outerGrad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
    outerGrad.addColorStop(0, '#090a12');
    outerGrad.addColorStop(0.62, '#131622');
    outerGrad.addColorStop(0.78, '#090a10');
    outerGrad.addColorStop(0.92, '#222736');
    outerGrad.addColorStop(1, '#08090d');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();

    // Inner blue-magenta-violet anti-reflective glass coating (matches reference photo!)
    const opticGrad = ctx.createRadialGradient(54, 52, 3, 64, 64, 34);
    opticGrad.addColorStop(0, 'rgba(167, 139, 250, 0.85)');
    opticGrad.addColorStop(0.28, 'rgba(56, 128, 255, 0.72)');
    opticGrad.addColorStop(0.55, 'rgba(192, 72, 180, 0.48)');
    opticGrad.addColorStop(0.85, 'rgba(18, 22, 42, 0.9)');
    opticGrad.addColorStop(1, '#07080e');
    ctx.fillStyle = opticGrad;
    ctx.beginPath();
    ctx.arc(64, 64, 34, 0, Math.PI * 2);
    ctx.fill();

    // Tiny bright aperture highlight
    ctx.fillStyle = 'rgba(224, 231, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(50, 48, 9, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textured Fresnel crystal glass LED flash matching Pixel 10 Pro right-side flash.
 */
function createFlashTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(28, 26, 2, 32, 32, 30);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#f4efe2');
  grad.addColorStop(0.82, '#cfc8b8');
  grad.addColorStop(1, '#8c8a86');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  // Subtle concentric Fresnel rings
  ctx.strokeStyle = 'rgba(140, 134, 122, 0.35)';
  ctx.lineWidth = 1.5;
  [10, 17, 24].forEach((r) => {
    ctx.beginPath();
    ctx.arc(32, 32, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight procedural studio lightbox cubemap for polished Moonstone alloy & sapphire lens gleams.
 */
function buildStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x141220);

  const stripMat = (color: number, intensity: number) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });

  const topBox = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), stripMat(0xf5f7ff, 2.3));
  topBox.position.set(0, 6.5, 4.5);
  topBox.lookAt(0, 0, 0);
  envScene.add(topBox);

  const rightViolet = new THREE.Mesh(new THREE.PlaneGeometry(6, 12), stripMat(0xa78bfa, 2.5));
  rightViolet.position.set(7.5, 1, -2);
  rightViolet.lookAt(0, 0, 0);
  envScene.add(rightViolet);

  const leftCool = new THREE.Mesh(new THREE.PlaneGeometry(6, 12), stripMat(0xdbe4ff, 1.7));
  leftCool.position.set(-7.5, 0.5, 2.5);
  leftCool.lookAt(0, 0, 0);
  envScene.add(leftCool);

  const backRim = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), stripMat(0xc4b1f8, 1.8));
  backRim.position.set(0, -5, -6);
  backRim.lookAt(0, 0, 0);
  envScene.add(backRim);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Continuous pose curve for the Google Pixel 10 Pro Moonstone across the 500vh sticky runway:
 * - Act 2 (0.17..0.34): Emerges angled in 3D out of the monitor into the reaching open hand, then fingers close
 * - Act 3 (0.34..0.44): Clean steady 3D showcase hold in hand behind "Your Desk. / In Your Pocket." (NO DOM swap)
 * - Act 4 (0.44..0.51): Fingers open & clear cleanly while hand releases upward-left
 * - Act 5 (0.51..0.985): STAY-CENTERED 360° 3D GRAVITY FALL — phone stays dead-center with the user's scroll
 *   (NEVER dropping off-screen so user is NEVER left behind!), spins 360° to showcase the Moonstone matte backplate
 *   & iconic horizontal pill camera bar, then converges pixel-perfectly onto Section 2's rising landing pad (`landingY`)!
 * - Handoff (0.982..0.998): Smooth 0.0px cross-fade straight into Section 2's live interactive 2D Pixel 10 Pro Moonstone!
 */
function computePixelPose(p: number, m: StageMetrics) {
  let opacity = 0;
  if (p >= 0.165) {
    const enter = smoothstep(0.165, 0.23, p);
    const handoffFade = 1 - smoothstep(0.98, 0.998, p);
    opacity = enter * handoffFade;
  }

  const ratio = m.heldScale / 0.78;
  const heldY = -m.heldYPx / 100;

  let x = 0;
  let y = heldY;
  let z = 0;
  let rotX = 0;
  let rotY = 0;
  let rotZ = 0;
  let scale = m.heldScale;

  if (p < 0.34) {
    // Emerges heroically from inside the monitor into the reaching open hand
    const t = easeOutCubic((p - 0.165) / (0.33 - 0.165));
    const rem = 1 - t;
    x = 0.38 * m.swayFactor * rem * Math.sin(t * Math.PI * 0.85);
    y = heldY + 0.84 * ratio * rem * rem;
    z = -2.4 * rem * rem;
    rotY = -0.76 * rem;
    rotX = 0.25 * rem;
    rotZ = 0.15 * rem;
    scale = m.heldScale * (0.83 + 0.17 * t);
  } else if (p >= 0.505) {
    // STAY-IN-CENTER 360° 3D GRAVITY FALL CONVERGING SEAMLESSLY ONTO SECTION 2 (`m.landingY`, `m.landingScale`)!
    const u = clamp((p - 0.505) / (0.98 - 0.505), 0, 1);

    // Full fluid 360° yaw spin showing Moonstone matte backplate + asymmetric horizontal pill camera bar,
    // settling face-forward cleanly at 2π before landing in Section 2!
    const spinCurve = easeInOutSine(clamp((u - 0.03) / 0.85, 0, 1));
    rotY = spinCurve * Math.PI * 2;

    // Smooth sinusoidal pitch & roll damping cleanly to 0 before landing
    const damp = 1 - smoothstep(0.68, 0.96, u);
    rotX = 0.34 * Math.sin(u * Math.PI * 2.0) * damp + 0.14 * Math.sin(u * Math.PI) * damp;
    rotZ = -0.28 * Math.sin(u * Math.PI * 2.0) * damp;

    // Gentle S-curve horizontal sway scaled for viewport width, returning dead-center (x = 0) for landing
    x = -0.48 * m.swayFactor * Math.sin(u * Math.PI * 2.0) * (1 - smoothstep(0.62, 0.96, u));

    // Swoops closer toward viewer right as the Moonstone camera bar passes center (u ≈ 0.48), returns to z = 0
    z = 0.78 * ratio * Math.sin(u * Math.PI) * (1 - smoothstep(0.75, 0.98, u));

    // VERTICAL CENTER LOCK: NEVER falls off bottom of screen on ANY laptop or mobile phone!
    const toCenter = easeInOutSine(clamp(u / 0.28, 0, 1));
    const toLanding = easeInOutSine(clamp((u - 0.68) / 0.3, 0, 1));
    const baseY = heldY * (1 - toCenter) + 0.04 * ratio * toCenter;
    const gravityBob = -0.24 * ratio * Math.sin(u * Math.PI * 2.0) * damp;
    y = baseY * (1 - toLanding) + m.landingY * toLanding + gravityBob * (1 - toLanding);

    // Smoothly transitions from held scale (`m.heldScale`) -> exact Section 2 landed 2D scale (`m.landingScale`)
    const scaleToLanding = smoothstep(0.7, 0.97, u);
    const midScale = m.heldScale * (1 - 0.05 * Math.sin(u * Math.PI));
    scale = midScale * (1 - scaleToLanding) + m.landingScale * scaleToLanding;
  }

  return { x, y, z, rotX, rotY, rotZ, scale, opacity };
}

export const FilumPhone3DCanvas: React.FC<FilumPhone3DCanvasProps> = ({
  progress,
  metricsRef,
  metricsKey,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const renderNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    renderNowRef.current?.();
  }, [metricsKey]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isPerfLite = document.documentElement.classList.contains('perf-lite');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPerfLite ? 1.25 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const domEl = renderer.domElement;
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
    domEl.style.pointerEvents = 'none';
    container.appendChild(domEl);

    const scene = new THREE.Scene();
    const envMap = buildStudioEnvMap(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);

    // 3-Point Studio Lighting Rig tuned for cool Moonstone alloy + Filum violet rim reflections
    scene.add(new THREE.AmbientLight(0xeef2ff, 0.55));

    const keyLight = new THREE.DirectionalLight(0xf8f9ff, 2.2);
    keyLight.position.set(-4.5, 6.5, 8.5);
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight(0x9b7ce8, 2.8);
    violetRim.position.set(6.5, 2.5, -4);
    scene.add(violetRim);

    const coolFill = new THREE.DirectionalLight(0xa5b4fc, 1.2);
    coolFill.position.set(-6, -3, -2.5);
    scene.add(coolFill);

    // --- Build Iconic Google Pixel 10 Pro Moonstone 3D Model ---
    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    // Shift body so FRONT SCREEN plane sits at z = 0 when rot = (0,0,0) -> exact 0.0px match with 2D DOM!
    const bodyHolder = new THREE.Group();
    bodyHolder.position.z = -PHONE_D / 2;
    phoneGroup.add(bodyHolder);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];

    // 1. Polished Moonstone Cool-Slate Metallic Unibody Frame (flat rails, Pixel rounded corners r=0.42)
    const chassisShape = createRoundedRectShape(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: PHONE_D - 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 5,
      curveSegments: 20,
    });
    chassisGeo.center();
    geometriesToDispose.push(chassisGeo);

    const moonstoneMetalMat = new THREE.MeshStandardMaterial({
      color: 0xb6bfd1,
      metalness: 0.9,
      roughness: 0.17,
      envMapIntensity: 1.6,
    });
    materialsToDispose.push(moonstoneMetalMat);
    const chassisMesh = new THREE.Mesh(chassisGeo, moonstoneMetalMat);
    bodyHolder.add(chassisMesh);

    // 2. Iconic Google Pixel Right-Side Keys (POWER ON TOP, VOLUME ROCKER BELOW!) + USB-C port
    const keyMat = new THREE.MeshStandardMaterial({
      color: 0xc8d1e2,
      metalness: 0.94,
      roughness: 0.14,
      envMapIntensity: 1.7,
    });
    const antennaMat = new THREE.MeshStandardMaterial({
      color: 0x5c6578,
      metalness: 0.3,
      roughness: 0.65,
    });
    const darkPortMat = new THREE.MeshStandardMaterial({ color: 0x070709, roughness: 0.9 });
    materialsToDispose.push(keyMat, antennaMat, darkPortMat);

    const powerGeo = new THREE.BoxGeometry(0.048, 0.36, 0.072);
    const volGeo = new THREE.BoxGeometry(0.048, 0.64, 0.072);
    const antennaGeo = new THREE.BoxGeometry(0.022, 0.03, 0.14);
    const usbGeo = new THREE.BoxGeometry(0.32, 0.022, 0.08);
    geometriesToDispose.push(powerGeo, volGeo, antennaGeo, usbGeo);

    const powerBtn = new THREE.Mesh(powerGeo, keyMat);
    powerBtn.position.set(PHONE_W / 2 + 0.012, 0.98, 0);
    bodyHolder.add(powerBtn);

    const volBtn = new THREE.Mesh(volGeo, keyMat);
    volBtn.position.set(PHONE_W / 2 + 0.012, 0.18, 0);
    bodyHolder.add(volBtn);

    // Subtle antenna bands on left/right rails
    [
      [-PHONE_W / 2, 2.35],
      [PHONE_W / 2, 2.35],
      [-PHONE_W / 2, -2.35],
      [PHONE_W / 2, -2.35],
    ].forEach(([ax, ay]) => {
      const band = new THREE.Mesh(antennaGeo, antennaMat);
      band.position.set(ax, ay, 0);
      bodyHolder.add(band);
    });

    const usbPort = new THREE.Mesh(usbGeo, darkPortMat);
    usbPort.position.set(0, -PHONE_H / 2 - 0.002, 0);
    bodyHolder.add(usbPort);

    // 3. Front Slim Uniform Black OLED Bezel + Static 2x Retina Filum Workspace Display
    const frontBezelGeo = createRoundedPlaneGeometry(PHONE_W - 0.055, PHONE_H - 0.055, PHONE_R - 0.025);
    geometriesToDispose.push(frontBezelGeo);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c10,
      metalness: 0.2,
      roughness: 0.12,
      envMapIntensity: 1.2,
    });
    materialsToDispose.push(bezelMat);
    const frontBezel = new THREE.Mesh(frontBezelGeo, bezelMat);
    frontBezel.position.z = PHONE_D / 2 + 0.002;
    bodyHolder.add(frontBezel);

    const screenTex = createStaticFilumScreenTexture(renderer.capabilities.getMaxAnisotropy());
    const screenGeo = createRoundedPlaneGeometry(SCREEN_W, SCREEN_H, SCREEN_R);
    geometriesToDispose.push(screenGeo);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.74,
      roughness: 0.11,
      metalness: 0.08,
      envMapIntensity: 0.9,
    });
    materialsToDispose.push(screenMat);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = PHONE_D / 2 + 0.005;
    bodyHolder.add(screenMesh);

    // 4. Silky Matte-Frosted Moonstone Rear Glass Backplate
    const backTex = createMoonstoneBackplateTexture();
    const backPlateGeo = createRoundedPlaneGeometry(PHONE_W - 0.075, PHONE_H - 0.075, PHONE_R - 0.035);
    geometriesToDispose.push(backPlateGeo);
    const backPlateMat = new THREE.MeshStandardMaterial({
      map: backTex,
      metalness: 0.22,
      roughness: 0.44,
      envMapIntensity: 1.25,
    });
    materialsToDispose.push(backPlateMat);
    const backPlate = new THREE.Mesh(backPlateGeo, backPlateMat);
    backPlate.rotation.y = Math.PI;
    backPlate.position.z = -PHONE_D / 2 - 0.002;
    bodyHolder.add(backPlate);

    // 5. EXACT GOOGLE PIXEL 10 PRO MOONSTONE ASYMMETRIC HORIZONTAL CAMERA BAR (Matches Reference Photo!)
    // Viewing backplate at rotY = PI: local +X = Viewer LEFT, local -X = Viewer RIGHT.
    const barW = 2.66;
    const barH = 0.88;
    const barR = 0.44;
    const barDepth = 0.11;
    const barY = 2.0;

    // Outer Polished Moonstone Metallic Stadium Rim
    const visorShape = createRoundedRectShape(barW, barH, barR);
    const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
      depth: barDepth,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 4,
      curveSegments: 24,
    });
    visorGeo.center();
    geometriesToDispose.push(visorGeo);

    const visorMetalMat = new THREE.MeshStandardMaterial({
      color: 0xc2cbd9,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.75,
    });
    materialsToDispose.push(visorMetalMat);
    const visorHousing = new THREE.Mesh(visorGeo, visorMetalMat);
    visorHousing.position.set(0, barY, -PHONE_D / 2 - barDepth / 2 - 0.01);
    bodyHolder.add(visorHousing);

    // Satin Moonstone Metallic Top Face of the Bar (exposed cleanly on the RIGHT side around Flash & Temp Sensor!)
    const visorFaceZ = -PHONE_D / 2 - barDepth - 0.034;
    const satinDeckGeo = createRoundedPlaneGeometry(barW - 0.06, barH - 0.06, barR - 0.03);
    geometriesToDispose.push(satinDeckGeo);
    const satinDeckMat = new THREE.MeshStandardMaterial({
      color: 0x838d9f,
      metalness: 0.48,
      roughness: 0.36,
      envMapIntensity: 1.3,
    });
    materialsToDispose.push(satinDeckMat);
    const satinDeck = new THREE.Mesh(satinDeckGeo, satinDeckMat);
    satinDeck.rotation.y = Math.PI;
    satinDeck.position.set(0, barY, visorFaceZ);
    bodyHolder.add(satinDeck);

    // Asymmetric Glossy Jet-Black Camera Glass Pill — FLUSH LEFT (~72% of bar width, covers ONLY the 3 cameras!)
    const pillW = 1.88;
    const pillH = 0.78;
    const pillR = 0.39;
    const pillX = 0.34; // viewer LEFT (+X at rotY=PI), leaving exposed Moonstone metallic deck on viewer RIGHT (-X)
    const pillGlassGeo = createRoundedPlaneGeometry(pillW, pillH, pillR);
    geometriesToDispose.push(pillGlassGeo);
    const pillGlassMat = new THREE.MeshStandardMaterial({
      color: 0x090a0e,
      metalness: 0.38,
      roughness: 0.06,
      envMapIntensity: 1.9,
    });
    materialsToDispose.push(pillGlassMat);
    const pillGlass = new THREE.Mesh(pillGlassGeo, pillGlassMat);
    pillGlass.rotation.y = Math.PI;
    pillGlass.position.set(pillX, barY, visorFaceZ - 0.004);
    bodyHolder.add(pillGlass);

    // Multi-Coated Camera Lens Textures + Crystal Flash Texture
    const roundLensTex = createCameraLensTexture(false);
    const periscopeTex = createCameraLensTexture(true);
    const flashTex = createFlashTexture();

    const smallBezelGeo = new THREE.RingGeometry(0.125, 0.16, 28);
    const smallOpticGeo = new THREE.CircleGeometry(0.132, 28);
    const largeBezelGeo = new THREE.RingGeometry(0.2, 0.255, 32);
    const largeOpticGeo = new THREE.CircleGeometry(0.205, 32);
    const periOpticGeo = createRoundedPlaneGeometry(0.25, 0.27, 0.055);
    const tinyDotGeo = new THREE.CircleGeometry(0.022, 16);
    const flashRingGeo = new THREE.RingGeometry(0.118, 0.134, 28);
    const flashDiscGeo = new THREE.CircleGeometry(0.122, 28);
    const tempDiscGeo = new THREE.CircleGeometry(0.122, 28);
    geometriesToDispose.push(
      smallBezelGeo,
      smallOpticGeo,
      largeBezelGeo,
      largeOpticGeo,
      periOpticGeo,
      tinyDotGeo,
      flashRingGeo,
      flashDiscGeo,
      tempDiscGeo
    );

    const darkRingMat = new THREE.MeshStandardMaterial({
      color: 0x202430,
      metalness: 0.86,
      roughness: 0.22,
    });
    const roundOpticMat = new THREE.MeshStandardMaterial({
      map: roundLensTex,
      emissiveMap: roundLensTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.08,
      envMapIntensity: 1.8,
    });
    const periOpticMat = new THREE.MeshStandardMaterial({
      map: periscopeTex,
      emissiveMap: periscopeTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.08,
      envMapIntensity: 1.8,
    });
    const dotMat = new THREE.MeshStandardMaterial({ color: 0x161820, roughness: 0.5 });
    const flashBezelMat = new THREE.MeshStandardMaterial({
      color: 0xd0d8e8,
      metalness: 0.9,
      roughness: 0.18,
    });
    const flashMat = new THREE.MeshStandardMaterial({
      map: flashTex,
      emissiveMap: flashTex,
      emissive: new THREE.Color(0xfff8ea),
      emissiveIntensity: 0.42,
      roughness: 0.2,
      metalness: 0.12,
    });
    const tempSensorMat = new THREE.MeshStandardMaterial({
      color: 0x101218,
      metalness: 0.2,
      roughness: 0.26,
    });
    materialsToDispose.push(
      darkRingMat,
      roundOpticMat,
      periOpticMat,
      dotMat,
      flashBezelMat,
      flashMat,
      tempSensorMat
    );

    const lensZ = visorFaceZ - 0.008;

    // 1. Viewer LEFT (x = +0.86): Smaller Ultrawide Circular Lens
    const uwRing = new THREE.Mesh(smallBezelGeo, darkRingMat);
    uwRing.rotation.y = Math.PI;
    uwRing.position.set(0.86, barY, lensZ);
    const uwLens = new THREE.Mesh(smallOpticGeo, roundOpticMat);
    uwLens.rotation.y = Math.PI;
    uwLens.position.set(0.86, barY, lensZ - 0.002);
    bodyHolder.add(uwRing, uwLens);

    // 2. Viewer CENTER of Pill (x = +0.26): LARGEST Prominent Main Wide Lens
    const mainRing = new THREE.Mesh(largeBezelGeo, darkRingMat);
    mainRing.rotation.y = Math.PI;
    mainRing.position.set(0.26, barY, lensZ);
    const mainLens = new THREE.Mesh(largeOpticGeo, roundOpticMat);
    mainLens.rotation.y = Math.PI;
    mainLens.position.set(0.26, barY, lensZ - 0.002);
    bodyHolder.add(mainRing, mainLens);

    // 3. Viewer RIGHT inside Pill (x = -0.24): Rounded-Square 5x Periscope Telephoto Prism
    const periLens = new THREE.Mesh(periOpticGeo, periOpticMat);
    periLens.rotation.y = Math.PI;
    periLens.position.set(-0.24, barY, lensZ - 0.002);
    bodyHolder.add(periLens);

    // Pinpoint Microphone + Laser AF sensor dots inside the black pill
    const micDot = new THREE.Mesh(tinyDotGeo, dotMat);
    micDot.rotation.y = Math.PI;
    micDot.position.set(0.58, barY - 0.24, lensZ - 0.002);
    const laserDot = new THREE.Mesh(tinyDotGeo, dotMat);
    laserDot.rotation.y = Math.PI;
    laserDot.position.set(-0.48, barY + 0.01, lensZ - 0.002);
    bodyHolder.add(micDot, laserDot);

    // 4. EXPOSED RIGHT MOONSTONE METALLIC DECK (Viewer RIGHT, local x = -0.94):
    //    Top = Crystal LED Flash | Bottom = Equal-Size Matte Jet-Black Temperature Sensor!
    const deckZ = visorFaceZ - 0.005;
    const flashRing = new THREE.Mesh(flashRingGeo, flashBezelMat);
    flashRing.rotation.y = Math.PI;
    flashRing.position.set(-0.94, barY + 0.168, deckZ);
    const flashDisc = new THREE.Mesh(flashDiscGeo, flashMat);
    flashDisc.rotation.y = Math.PI;
    flashDisc.position.set(-0.94, barY + 0.168, deckZ - 0.002);

    const tempDisc = new THREE.Mesh(tempDiscGeo, tempSensorMat);
    tempDisc.rotation.y = Math.PI;
    tempDisc.position.set(-0.94, barY - 0.168, deckZ - 0.002);
    bodyHolder.add(flashRing, flashDisc, tempDisc);

    // Exact Pixel-to-World Camera Resize Handler (0.00px alignment with 2D DOM at rot = 0)
    const updateSize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight - 72;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const vFovRad = (CAMERA_FOV * Math.PI) / 180;
      const worldHeight = h / 100;
      camera.position.set(0, 0, worldHeight / (2 * Math.tan(vFovRad / 2)));
      camera.updateProjectionMatrix();
    };

    // On-Demand Render Function (0.0% idle GPU usage!)
    const renderForProgress = (latest: number) => {
      if (disposed) return;
      const pose = computePixelPose(latest, metricsRef.current);
      domEl.style.opacity = pose.opacity.toFixed(4);
      if (pose.opacity <= 0.002) {
        return;
      }

      phoneGroup.position.set(pose.x, pose.y, pose.z);
      phoneGroup.rotation.set(pose.rotX, pose.rotY, pose.rotZ, 'YXZ');
      phoneGroup.scale.setScalar(pose.scale);
      renderer.render(scene, camera);
    };

    renderNowRef.current = () => renderForProgress(progress.get());

    updateSize();
    renderForProgress(progress.get());

    const ro = new ResizeObserver(() => {
      updateSize();
      renderForProgress(progress.get());
    });
    ro.observe(container);

    const unsubscribe = progress.on('change', (latest) => {
      renderForProgress(latest);
    });

    return () => {
      disposed = true;
      renderNowRef.current = null;
      unsubscribe();
      ro.disconnect();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      screenTex.dispose();
      backTex.dispose();
      roundLensTex.dispose();
      periscopeTex.dispose();
      flashTex.dispose();
      envMap.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [progress, metricsRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    />
  );
};

export default FilumPhone3DCanvas;
