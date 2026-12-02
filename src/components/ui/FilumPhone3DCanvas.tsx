import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';
import type { MobileNavTab } from './FilumMobilePhone';

interface FilumPhone3DCanvasProps {
  /** Smooth spring-damped runway scroll progress (0..1) */
  progress: MotionValue<number>;
  /** Current active mobile UI tab — reflected live on the 3D phone screen texture */
  activeTab: MobileNavTab;
}

// World-unit constants: 1.0 world unit = 100 CSS pixels at z = 0
const PHONE_W = 2.86;
const PHONE_H = 6.08;
const PHONE_D = 0.22;
const PHONE_R = 0.36;
const SCREEN_W = 2.7;
const SCREEN_H = 5.92;
const SCREEN_R = 0.29;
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

function easeInQuad(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c;
}

/**
 * Create a rounded rectangle THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Create a rounded plane geometry with exact normalized 0..1 UVs so the CanvasTexture fits cleanly.
 */
function createRoundedPlaneGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const geom = new THREE.ShapeGeometry(createRoundedRectShape(w, h, r), 14);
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
  r: number,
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
 * Draw a crisp 2x Retina (540x1184) Canvas2D representation of the Filum Android Companion UI
 * synced live to the user's current active tab (`workspace` | `projects` | `sessions` | `settings`).
 */
function drawFilumScreenCanvas(canvas: HTMLCanvasElement, tab: MobileNavTab) {
  const W = 540;
  const H = 1184;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base Carbon OLED background
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, W, H);

  // Top Status Bar
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('12:09', 38, 42);

  // Selfie camera dot
  ctx.beginPath();
  ctx.arc(W / 2, 34, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#000000';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle status icons (wifi / signal / battery — neutral gray, zero green)
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.fillRect(W - 122, 36, 4, 8);
  ctx.fillRect(W - 114, 32, 4, 12);
  ctx.fillRect(W - 106, 27, 4, 17);
  ctx.fillRect(W - 98, 22, 4, 22);
  fillRoundRect(ctx, W - 76, 26, 32, 16, 4, 'rgba(161,161,170,0.22)', 'rgba(161,161,170,0.75)', 2);
  ctx.fillStyle = 'rgba(161,161,170,0.85)';
  ctx.fillRect(W - 72, 30, 22, 8);

  if (tab === 'workspace') {
    // Curved Carbon Hero Surface
    fillRoundRect(ctx, 0, 62, W, 342, [0, 0, 52, 52] as unknown as number, '#18181B');
    // Subtle filament wave curves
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

    // Power icon right
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W - 50, 110, 12, -0.9, Math.PI + 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W - 50, 94);
    ctx.lineTo(W - 50, 108);
    ctx.stroke();

    // Hero Headline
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

    // Action Buttons: + New Project & Open Folder
    fillRoundRect(ctx, 28, 430, 234, 78, 30, '#141417', 'rgba(255,255,255,0.12)', 2);
    fillRoundRect(ctx, 278, 430, 234, 78, 30, '#141417', 'rgba(255,255,255,0.12)', 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+ New Project', 145, 477);
    ctx.fillText('Open Folder', 395, 477);
    ctx.textAlign = 'left';

    // Overview Section Header
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 23px Inter, system-ui, sans-serif';
    ctx.fillText('Overview', 28, 564);
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.font = '500 19px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Swipe cards', W - 28, 564);
    ctx.textAlign = 'left';

    // Overview Card 1 (Tokens)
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

    // Overview Card 2 (Usage)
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

    // Page indicator dots
    fillRoundRect(ctx, 224, 922, 34, 8, 4, '#ffffff');
    fillRoundRect(ctx, 268, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');
    fillRoundRect(ctx, 288, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');
    fillRoundRect(ctx, 308, 922, 10, 8, 4, 'rgba(255,255,255,0.22)');

    // Pinned Projects preview row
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
  } else {
    // Projects / Sessions / Settings tab mirror so switching tabs in hand stays 100% continuous in 3D!
    const title = tab === 'projects' ? 'Projects' : tab === 'sessions' ? 'Sessions' : 'Settings';
    const subtitle =
      tab === 'projects'
        ? 'C:\\Users\\alex\\projects · 6 folders'
        : tab === 'sessions'
        ? 'Grouped active history · acme-web'
        : 'Paired host · WORKSTATION-01';

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px Inter, system-ui, sans-serif';
    ctx.fillText(title, 32, 148);
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.font = '500 18px JetBrains Mono, monospace';
    ctx.fillText(subtitle, 32, 184);

    // Search bar or profile header
    fillRoundRect(ctx, 32, 218, W - 64, 68, 24, '#141417', 'rgba(255,255,255,0.12)', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText(
      tab === 'settings' ? '@alexdev · Verified local owner' : `Search ${title.toLowerCase()}...`,
      60,
      260
    );

    const rows =
      tab === 'projects'
        ? [
            ['acme-web', '.git · main', 'C:\\Users\\alex\\projects\\acme-web'],
            ['storefront-api', '.git · feat/pay', 'C:\\Users\\alex\\projects\\storefront-api'],
            ['pulse-analytics', '.git · GitHub', 'C:\\Users\\alex\\projects\\pulse-analytics'],
            ['design-tokens', '.git · GitHub', 'C:\\Users\\alex\\projects\\design-tokens'],
            ['mobile-kit', 'Local folder', 'C:\\Users\\alex\\projects\\mobile-kit'],
          ]
        : tab === 'sessions'
        ? [
            ['Refactor auth middleware', 'Balanced · Idle', 'acme-web · 2 checkpoints saved'],
            ['Add unit tests for checkout', 'Orchestrator', 'acme-web · 1-tap Undo ready'],
            ['Audit workspace path guard', 'High Effort', 'storefront-api · Verified safe'],
            ['Optimize landing animations', 'Balanced', 'design-tokens · Clean tree'],
          ]
        : [
            ['Active Workstation', 'Online', 'WORKSTATION-01 (Windows 11)'],
            ['CLI Providers', '2 Ready', 'Antigravity (agy) · OpenCode'],
            ['Workspace Jail', 'Enforced', 'C:\\Users\\alex\\projects'],
            ['Appearance & Motion', 'Dark OLED', 'Carbon & Filament · Adaptive'],
          ];

    rows.forEach(([name, badge, sub], idx) => {
      const y = 320 + idx * 134;
      fillRoundRect(ctx, 32, y, W - 64, 114, 28, '#141418', 'rgba(255,255,255,0.11)', 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(name, 56, y + 48);
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.font = '500 16px JetBrains Mono, monospace';
      ctx.fillText(sub, 56, y + 82);
      fillRoundRect(ctx, W - 186, y + 26, 130, 32, 16, 'rgba(59,40,107,0.85)');
      ctx.fillStyle = '#d5c6ff';
      ctx.font = '600 14px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(badge.slice(0, 12), W - 121, y + 47);
      ctx.textAlign = 'left';
    });
  }

  // Bottom Floating Pill Navigation Bar (mirrors FilumMobilePhone.tsx)
  fillRoundRect(ctx, 48, H - 148, W - 96, 102, 51, 'rgba(20,20,25,0.95)', 'rgba(255,255,255,0.14)', 2);
  const tabIndex = tab === 'workspace' ? 0 : tab === 'projects' ? 1 : tab === 'sessions' ? 2 : 3;
  const tabLabels = ['Workspace', 'Projects', 'Sessions', 'Settings'];
  const pillWidths = [194, 70, 70, 70];
  let cursorX = 64;
  for (let i = 0; i < 4; i++) {
    const isAct = i === tabIndex;
    const w = isAct ? 194 : 70;
    if (isAct) {
      fillRoundRect(ctx, cursorX, H - 134, w, 74, 37, '#ffffff');
      ctx.fillStyle = '#09090B';
      ctx.font = '700 21px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tabLabels[i], cursorX + w / 2, H - 90);
      ctx.textAlign = 'left';
    } else {
      ctx.beginPath();
      ctx.arc(cursorX + w / 2, H - 97, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.beginPath();
      ctx.arc(cursorX + w / 2, H - 97, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    cursorX += (isAct ? pillWidths[0] : 70) + 12;
  }

  // Subtle bottom Android gesture handle bar
  fillRoundRect(ctx, W / 2 - 68, H - 24, 136, 7, 4, 'rgba(255,255,255,0.28)');
}

/**
 * Draw subtle brushed matte carbon-violet backplate texture with Filum geometric mark.
 */
function createBackplateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, '#1e1b2d');
  grad.addColorStop(0.5, '#151320');
  grad.addColorStop(1, '#100f18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle violet sheen band
  const sheen = ctx.createRadialGradient(360, 260, 20, 320, 320, 360);
  sheen.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
  sheen.addColorStop(0.6, 'rgba(101, 68, 183, 0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 1024);

  // Official Filum Twin-Wave Monolith mark etched onto rear glass backplate
  ctx.save();
  ctx.translate(256, 536);
  ctx.scale(0.42, 0.42);
  ctx.translate(-128, -128);
  ctx.fillStyle = 'rgba(213, 198, 255, 0.44)';
  const filumMark = new Path2D(
    'M 63.0 232.0 A 39.0 39.0 0 0 1 24.0 193.0 V 68.0 A 44.0 44.0 0 0 1 68.0 24.0 H 188.0 A 44.0 44.0 0 0 1 232.0 68.0 V 188.0 A 44.0 44.0 0 0 1 188.0 232.0 H 154.0 V 161.0 A 9.0 9.0 0 0 1 163.0 152.0 H 165.0 A 17.0 17.0 0 0 0 165.0 118.0 H 162.0 A 42.0 42.0 0 0 0 120.0 160.0 V 232.0 H 97.0 V 106.0 A 13.0 13.0 0 0 1 110.0 93.0 H 183.0 A 17.0 17.0 0 0 0 183.0 59.0 H 110.0 A 47.0 47.0 0 0 0 63.0 106.0 Z'
  );
  ctx.fill(filumMark);
  ctx.restore();

  // Subtle etched wordmark near lower back
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FILUM', 256, 880);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight procedural studio environment map for crisp titanium & sapphire lens reflections
 * with zero external HDR asset downloads.
 */
function buildStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0d0b14);

  const stripMat = (color: number, intensity: number) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });

  // Overhead cool-white studio softbox
  const topBox = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), stripMat(0xffffff, 2.4));
  topBox.position.set(0, 6, 4);
  topBox.lookAt(0, 0, 0);
  envScene.add(topBox);

  // Signature Filum Violet rim softbox on right
  const rightViolet = new THREE.Mesh(new THREE.PlaneGeometry(6, 12), stripMat(0x9b7ce8, 3.0));
  rightViolet.position.set(7, 1, -2);
  rightViolet.lookAt(0, 0, 0);
  envScene.add(rightViolet);

  // Deep violet fill on left
  const leftFill = new THREE.Mesh(new THREE.PlaneGeometry(6, 12), stripMat(0x6544b7, 2.0));
  leftFill.position.set(-7, -1, 2);
  leftFill.lookAt(0, 0, 0);
  envScene.add(leftFill);

  // Subtle rim kicker from below-back
  const backKicker = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), stripMat(0xd5c6ff, 1.8));
  backKicker.position.set(0, -5, -6);
  backKicker.lookAt(0, 0, 0);
  envScene.add(backKicker);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Compute smooth, continuous 3D pose of the smartphone across the entire 560vh sticky runway:
 * - Act 2A (0.18..0.28): Floats forward heroically out of the monitor into the reaching open hand
 * - Act 2B (0.28..0.34): Squares up cleanly face-forward as fingers wrap around the bezel
 * - Act 3  (0.34..0.47): Held rock-steady at (0, -0.44, 0), scale 0.87 (exact 0px match to live DOM!)
 * - Act 4  (0.47..0.525): Steady while fingers uncurl & open hand blooms behind
 * - Act 5  (0.525..0.99): Fluid, dynamic 360-degree 3D tumbling gravity fall showcasing titanium rails,
 *                         matte backplate, and triple sapphire camera lenses before dropping into Section 2!
 */
function computePhonePose(p: number) {
  // Visibility window: fades in smoothly as monitor dive completes, drops off bottom cleanly at 0.99
  let opacity = 0;
  if (p >= 0.18 && p <= 0.995) {
    const enter = smoothstep(0.18, 0.25, p);
    const exit = 1 - smoothstep(0.945, 0.992, p);
    opacity = enter * exit;
  }

  // Interactive DOM overlay takes over seamlessly during 0.34..0.47; keep 3D canvas fading softly under DOM
  // so there is zero double border, then snap right back to full 1.0 before fingers release!
  const domTakeover = smoothstep(0.335, 0.352, p) * (1 - smoothstep(0.465, 0.482, p));
  const canvasOpacity = opacity * (1 - domTakeover);

  // Default held pose matching CSS y = +44px (Three.js y = -0.44) & scale = 0.87
  let x = 0;
  let y = -0.44;
  let z = 0;
  let rotX = 0;
  let rotY = 0;
  let rotZ = 0;
  let scale = 0.87;

  if (p < 0.34) {
    // ACT 2A -> 2B: Emerges from inside the monitor with cinematic 3D sweep into the catching open hand!
    const t = easeOutCubic((p - 0.18) / (0.33 - 0.18));
    const rem = 1 - t;
    // Floats forward out of screen depth + gentle arc down into the open palm
    x = 0.42 * rem * Math.sin(t * Math.PI * 0.85);
    y = -0.44 + 0.95 * rem * rem;
    z = -2.8 * rem * rem;
    rotY = -0.78 * rem;
    rotX = 0.26 * rem;
    rotZ = 0.16 * rem;
    scale = 0.72 + 0.15 * t;
  } else if (p >= 0.52) {
    // ACT 5: FLUID, DYNAMIC 3D GRAVITY FALL WITH FULL 360° YAW SPIN & MULTI-AXIS MOMENTUM!
    const u = clamp((p - 0.52) / (0.99 - 0.52), 0, 1);

    // Phase 1 (u: 0..0.18): Break-free slip out of open hand
    // Phase 2 (u: 0.18..0.80): Full dramatic 360° 3D tumble through open air (shows backplate & cameras!)
    // Phase 3 (u: 0.80..1.00): Accelerating descent straightening slightly for Section 2 catch!
    const spinCurve = easeInOutSine(clamp((u - 0.04) / 0.84, 0, 1));
    // Full 360° (2π) smooth revolution + slight residual arrival yaw
    rotY = spinCurve * Math.PI * 2 + 0.14 * Math.sin(u * Math.PI);

    // Organic pitch wave (tilts nose forward, flips back during mid-air spin, levels slightly for entry)
    rotX =
      0.34 * Math.sin(u * Math.PI * 2.15) * (1 - 0.55 * u) +
      0.16 * Math.sin(u * Math.PI);

    // Organic banking/roll (slips left out of hand, sweeps right mid-fall, banks gently left entering Section 2)
    rotZ =
      -0.30 * Math.sin(u * Math.PI * 2.4) * (1 - 0.45 * u) -
      0.14 * smoothstep(0.72, 1.0, u);

    // Sweeping horizontal S-curve air drift returning cleanly to center x = 0 for Section 2
    x = -0.58 * Math.sin(u * Math.PI * 2.0) * (1 - 0.65 * smoothstep(0.65, 1.0, u));

    // Dynamic Z-depth arc: swoops closer toward camera during the backplate spin (u ≈ 0.45) then settles
    z = 0.95 * Math.sin(u * Math.PI * 1.15) * (1 - smoothstep(0.75, 1.0, u));

    // Smooth C1-continuous gravity vertical path:
    // Drops slightly out of hand -> floats dynamically at center while camera tracks fall -> accelerates down off screen!
    const initialSlip = -0.74 * Math.sin(clamp(u / 0.32, 0, 1) * Math.PI * 0.5);
    const midLift = 0.52 * Math.sin(clamp((u - 0.18) / 0.52, 0, 1) * Math.PI);
    const finalPlunge = -6.5 * easeInQuad(clamp((u - 0.68) / 0.32, 0, 1));
    y = -0.44 + initialSlip + midLift + finalPlunge;

    scale = 0.87 - 0.05 * Math.sin(u * Math.PI) + 0.06 * smoothstep(0.75, 1.0, u);
  }

  return { x, y, z, rotX, rotY, rotZ, scale, canvasOpacity };
}

export const FilumPhone3DCanvas: React.FC<FilumPhone3DCanvasProps> = ({ progress, activeTab }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTexRef = useRef<THREE.CanvasTexture | null>(null);
  const renderOnceRef = useRef<(() => void) | null>(null);

  // Redraw screen CanvasTexture live whenever activeTab changes in hand or Section 2
  useEffect(() => {
    if (screenCanvasRef.current && screenTexRef.current) {
      drawFilumScreenCanvas(screenCanvasRef.current, activeTab);
      screenTexRef.current.needsUpdate = true;
      renderOnceRef.current?.();
    }
  }, [activeTab]);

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
    renderer.toneMappingExposure = 1.15;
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

    // 3-Point Studio Lighting Rig (Cool Key + Signature Violet Rim + Soft Fill)
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const keyLight = new THREE.DirectionalLight(0xf6f3ff, 2.2);
    keyLight.position.set(-4, 6, 8);
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight(0x9b7ce8, 3.2);
    violetRim.position.set(6, 2, -4);
    scene.add(violetRim);

    const leftRim = new THREE.DirectionalLight(0x6544b7, 1.4);
    leftRim.position.set(-6, -3, -3);
    scene.add(leftRim);

    // --- Build Photorealistic Flagship 3D Smartphone Group ---
    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    // Offset internal mesh so the FRONT SCREEN sits cleanly at z = 0 when rot = (0,0,0) -> exact 0px DOM match!
    const bodyHolder = new THREE.Group();
    bodyHolder.position.z = -PHONE_D / 2;
    phoneGroup.add(bodyHolder);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];

    // 1. Extruded Chamfered Titanium Unibody Frame
    const chassisShape = createRoundedRectShape(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: PHONE_D - 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 16,
    });
    chassisGeo.center();
    geometriesToDispose.push(chassisGeo);

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x242230,
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.5,
    });
    materialsToDispose.push(titaniumMat);
    const chassisMesh = new THREE.Mesh(chassisGeo, titaniumMat);
    bodyHolder.add(chassisMesh);

    // 2. Physical Side Android Buttons (Volume Rocker + Power Key on right metallic rail)
    const buttonMat = new THREE.MeshStandardMaterial({
      color: 0x3b384d,
      metalness: 0.92,
      roughness: 0.2,
    });
    materialsToDispose.push(buttonMat);

    const volGeo = new THREE.BoxGeometry(0.045, 0.56, 0.075);
    const pwrGeo = new THREE.BoxGeometry(0.045, 0.36, 0.075);
    const usbGeo = new THREE.BoxGeometry(0.32, 0.02, 0.08);
    geometriesToDispose.push(volGeo, pwrGeo, usbGeo);

    const volBtn = new THREE.Mesh(volGeo, buttonMat);
    volBtn.position.set(PHONE_W / 2 + 0.01, 1.15, 0);
    bodyHolder.add(volBtn);

    const pwrBtn = new THREE.Mesh(pwrGeo, buttonMat);
    pwrBtn.position.set(PHONE_W / 2 + 0.01, 0.32, 0);
    bodyHolder.add(pwrBtn);

    const darkPortMat = new THREE.MeshStandardMaterial({ color: 0x070709, roughness: 0.9 });
    materialsToDispose.push(darkPortMat);
    const usbPort = new THREE.Mesh(usbGeo, darkPortMat);
    usbPort.position.set(0, -PHONE_H / 2 - 0.002, 0);
    bodyHolder.add(usbPort);

    // 3. Front Bezel Glass + Live-Synced High-Res Filum Screen CanvasTexture
    const frontBezelGeo = createRoundedPlaneGeometry(PHONE_W - 0.06, PHONE_H - 0.06, PHONE_R - 0.03);
    geometriesToDispose.push(frontBezelGeo);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0f,
      metalness: 0.2,
      roughness: 0.14,
      envMapIntensity: 1.2,
    });
    materialsToDispose.push(bezelMat);
    const frontBezel = new THREE.Mesh(frontBezelGeo, bezelMat);
    frontBezel.position.z = PHONE_D / 2 + 0.002;
    bodyHolder.add(frontBezel);

    const screenCanvas = document.createElement('canvas');
    drawFilumScreenCanvas(screenCanvas, activeTab);
    screenCanvasRef.current = screenCanvas;

    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    screenTexRef.current = screenTex;

    const screenGeo = createRoundedPlaneGeometry(SCREEN_W, SCREEN_H, SCREEN_R);
    geometriesToDispose.push(screenGeo);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.72,
      roughness: 0.12,
      metalness: 0.08,
      envMapIntensity: 0.9,
    });
    materialsToDispose.push(screenMat);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = PHONE_D / 2 + 0.005;
    bodyHolder.add(screenMesh);

    // 4. Matte Carbon-Violet Rear Backplate + Flagship Triple-Lens Camera Island
    const backTex = createBackplateTexture();
    const backPlateGeo = createRoundedPlaneGeometry(PHONE_W - 0.08, PHONE_H - 0.08, PHONE_R - 0.04);
    geometriesToDispose.push(backPlateGeo);
    const backPlateMat = new THREE.MeshStandardMaterial({
      map: backTex,
      metalness: 0.38,
      roughness: 0.36,
      envMapIntensity: 1.35,
    });
    materialsToDispose.push(backPlateMat);
    const backPlate = new THREE.Mesh(backPlateGeo, backPlateMat);
    backPlate.rotation.y = Math.PI;
    backPlate.position.z = -PHONE_D / 2 - 0.002;
    bodyHolder.add(backPlate);

    // Raised Rear Camera Island Plateau (upper-left when looking at rear -> x = +0.68 in phone local space!)
    const islandShape = createRoundedRectShape(0.96, 1.48, 0.22);
    const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 12,
    });
    islandGeo.center();
    geometriesToDispose.push(islandGeo);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x161422,
      metalness: 0.78,
      roughness: 0.18,
      envMapIntensity: 1.6,
    });
    materialsToDispose.push(islandMat);
    const cameraIsland = new THREE.Mesh(islandGeo, islandMat);
    cameraIsland.position.set(0.68, 1.96, -PHONE_D / 2 - 0.032);
    bodyHolder.add(cameraIsland);

    // 3 Sapphire Glass Camera Lenses + Titanium Outer Rings + LED Flash
    const ringGeo = new THREE.CylinderGeometry(0.19, 0.205, 0.045, 28);
    const lensGlassGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.052, 28);
    const irisGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.056, 20);
    const flashGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.025, 20);
    geometriesToDispose.push(ringGeo, lensGlassGeo, irisGeo, flashGeo);

    const lensRingMat = new THREE.MeshStandardMaterial({
      color: 0x45405c,
      metalness: 0.95,
      roughness: 0.16,
    });
    const sapphireMat = new THREE.MeshStandardMaterial({
      color: 0x161029,
      metalness: 0.92,
      roughness: 0.06,
      envMapIntensity: 2.2,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x4c2f96,
      metalness: 0.9,
      roughness: 0.12,
      emissive: new THREE.Color(0x2d1b63),
      emissiveIntensity: 0.7,
    });
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0xf4e8d1,
      emissive: new THREE.Color(0xfff1d6),
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    materialsToDispose.push(lensRingMat, sapphireMat, irisMat, flashMat);

    const lensPositions: Array<[number, number]> = [
      [0.86, 2.38],
      [0.86, 1.96],
      [0.86, 1.54],
    ];
    lensPositions.forEach(([lx, ly]) => {
      const lensGroup = new THREE.Group();
      lensGroup.position.set(lx, ly, -PHONE_D / 2 - 0.065);
      lensGroup.rotation.x = Math.PI / 2;
      lensGroup.add(new THREE.Mesh(ringGeo, lensRingMat));
      lensGroup.add(new THREE.Mesh(lensGlassGeo, sapphireMat));
      lensGroup.add(new THREE.Mesh(irisGeo, irisMat));
      bodyHolder.add(lensGroup);
    });

    const flashMesh = new THREE.Mesh(flashGeo, flashMat);
    flashMesh.rotation.x = Math.PI / 2;
    flashMesh.position.set(0.42, 2.18, -PHONE_D / 2 - 0.056);
    bodyHolder.add(flashMesh);

    // Exact Pixel-to-World Camera Resize Handler (0.00px alignment with DOM at rot = 0)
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

    // On-Demand Render Function (0% GPU burn when user is not scrolling!)
    const renderForProgress = (latest: number) => {
      if (disposed) return;
      const pose = computePhonePose(latest);
      domEl.style.opacity = pose.canvasOpacity.toFixed(4);
      if (pose.canvasOpacity <= 0.002) {
        return;
      }

      phoneGroup.position.set(pose.x, pose.y, pose.z);
      phoneGroup.rotation.set(pose.rotX, pose.rotY, pose.rotZ, 'YXZ');
      phoneGroup.scale.setScalar(pose.scale);
      renderer.render(scene, camera);
    };

    renderOnceRef.current = () => renderForProgress(progress.get());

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
      renderOnceRef.current = null;
      unsubscribe();
      ro.disconnect();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      screenTex.dispose();
      backTex.dispose();
      envMap.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [progress]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    />
  );
};

export default FilumPhone3DCanvas;
