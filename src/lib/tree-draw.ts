import { CARD, STAGE, type Limb, type Pt } from './tree';

type Timed = [x: number, y: number, t: number];
interface Seg { a: Timed; b: Timed; w: number }
interface Leaf { x: number; y: number; r: number; angle: number; alpha: number; color: string; t: number }

const GREENS = ['#3f8f4c', '#2f6f45'];
const UP = -Math.PI / 2;

/**
 * Builds the wood and leaves for a stage of this size (in layout units, at least 1400 x 800)
 * and returns a function that draws the tree as it was at year `t`.
 */
export function makeTree(limbs: (Limb & { color: string })[], first: number, end: number, size: { w: number; h: number }) {
  const X = (x: number) => (x / STAGE.w) * size.w;
  const Y = (y: number) => (y / STAGE.h) * size.h;
  const ground = size.h - 29;
  // Fixed seed: the same tree on every visit.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const segs: Seg[] = [];
  const leaves: Leaf[] = [];
  // Leaves stay away from the person card.
  const free = (x: number, y: number) => x > CARD.w + 8 || y > CARD.h + 8;

  /** Smooth (Catmull-Rom) curve through the points, cut into short pieces that get thinner. */
  function curve(pts: Timed[], w0: number, w1: number, twigs: number, color: string) {
    const p = [pts[0], ...pts, pts[pts.length - 1]];
    const out: Timed[] = [];
    for (let i = 1; i < p.length - 2; i++) {
      for (let s = 0; s < 18; s++) {
        const u = s / 18;
        const at = (k: 0 | 1) => {
          const a = p[i - 1][k], b = p[i][k], c = p[i + 1][k], d = p[i + 2][k];
          return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
        };
        out.push([at(0), at(1), p[i][2] + (p[i + 1][2] - p[i][2]) * u]);
      }
    }
    out.push(pts[pts.length - 1]);
    for (let j = 1; j < out.length; j++) {
      const f = j / out.length, a = out[j - 1], b = out[j];
      segs.push({ a, b, w: w0 + (w1 - w0) * f ** 0.75 });
      if (f > 0.16 && rnd() < twigs) {
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.8);
        twig(b[0], b[1], angle, 40 + rnd() * 48, 1.5 + (1 - f) * 4, a[2] + 0.12, 3, color);
      }
    }
  }

  function twig(x: number, y: number, angle: number, len: number, w: number, t: number, depth: number, color: string) {
    for (let i = 0; i < 4; i++) {
      angle += (rnd() - 0.5) * 0.35;
      angle += Math.atan2(Math.sin(UP - angle), Math.cos(UP - angle)) * 0.17;
      const nx = x + (Math.cos(angle) * len) / 4, ny = y + (Math.sin(angle) * len) / 4;
      if (free(nx, ny)) segs.push({ a: [x, y, t + i * 0.04], b: [nx, ny, t + i * 0.04], w: w * (1 - i / 8) });
      x = nx; y = ny;
      if (depth === 3 && i < 2) continue;
      for (let q = 0; q < 2; q++) {
        const leaf = {
          x: x + (rnd() - 0.5) * 16, y: y + (rnd() - 0.5) * 16, r: 3 + rnd() * 4.5, angle: rnd() * 6.3,
          alpha: 0.35 + rnd() * 0.6, color: rnd() < 0.3 ? color : GREENS[rnd() < 0.5 ? 0 : 1], t: t + 0.1 + rnd() * 0.5,
        };
        if (free(leaf.x, leaf.y)) leaves.push(leaf);
      }
    }
    if (depth === 1) return;
    for (let k = depth === 3 ? 3 : 2; k > 0; k--) {
      twig(x, y, angle + (rnd() - 0.5) * 1.9, len * (0.5 + rnd() * 0.3), w * 0.55, t + 0.14, depth - 1, color);
    }
  }

  // The trunk reaches a height just before the first branch at or above it starts.
  const trunkTime = (y: number, fallback: number) =>
    Math.min(fallback, ...limbs.filter((l) => l.y <= y).map((l) => l.branches[0].nodes[0].started - 0.45));
  const trunk: Pt[] = [[696, 625], [702, 470], [694, 335]];
  curve([
    [X(700) + 4, ground + 1, first - 0.6],
    ...trunk.map(([x, y]): Timed => [X(x), Y(y), trunkTime(y, end - 0.6)]),
    [X(702), Y(210), end - 0.4], [X(690), Y(120), end - 0.1],
  ], 60, 5, 0.12, '#3fb950');
  for (const [dx, dy] of [[-120, 22], [-62, 34], [70, 32], [132, 20]]) {
    const t = first - 0.6;
    const x = X(700) + 4;
    curve([[x + dx * 0.12, ground - 26, t], [x + dx * 0.5, ground - 3, t], [x + dx, ground - 7 + dy * 0.5, t]], 24, 2, 0, '');
  }

  for (const limb of limbs) {
    limb.branches.forEach(({ from, nodes }, i) => {
      const t0 = nodes[0].started;
      const tip = nodes[nodes.length - 1];
      const side = tip.x < 700 ? -1 : 1;
      const start: Pt[] = i === 0 ? [[698, limb.y]] : from;
      curve([
        ...start.map(([x, y], k): Timed => [X(x), Y(y), t0 - 0.35 * (start.length - k)]),
        ...nodes.map((n): Timed => [X(n.x), Y(n.y) + 8, n.started]),
        [Math.max(15, Math.min(size.w - 15, X(tip.x) + side * 85)), Y(tip.y) - 42, tip.started + 0.2],
      ], (i === 0 ? 12 : 10) + nodes.length * 5, 3, 0.3, limb.color);
    });
  }
  // This year's growth still has to be visible at the end of the slider.
  for (const s of segs) s.a[2] = Math.min(s.a[2], end - 0.04);
  for (const l of leaves) l.t = Math.min(l.t, end - 0.16 + (l.angle % 0.1) / 3);

  const grown = (t: number, birth: number, span: number) => {
    const g = Math.max(0, Math.min(1, (t - birth) / span));
    return g * (2 - g);
  };

  return function draw(cv: HTMLCanvasElement, t: number) {
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(cv.clientWidth * ratio), h = Math.round(cv.clientHeight * ratio);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.setTransform(w / size.w, 0, 0, h / size.h, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);

    ctx.save();
    ctx.translate(X(700), ground);
    ctx.scale(1, 0.07);
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 520);
    glow.addColorStop(0, '#2f6f4566');
    glow.addColorStop(1, '#2f6f4500');
    ctx.fillStyle = glow;
    ctx.fillRect(-520, -520, 1040, 1040);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, size.w, ground);
    ctx.clip();
    ctx.lineCap = 'round';
    for (const [color, size, shift] of [['#3d3029', 1, 0], ['#6f5848', 0.62, -0.12]] as const) {
      ctx.strokeStyle = color;
      for (const s of segs) {
        if (t < s.a[2]) continue;
        const width = s.w * (0.3 + 0.7 * grown(t, s.a[2], s.w > 20 ? 5 : 1));
        const o = shift * width;
        ctx.lineWidth = Math.max(0.6, width * size);
        ctx.beginPath();
        ctx.moveTo(s.a[0] + o, s.a[1] + o);
        ctx.lineTo(s.b[0] + o, s.b[1] + o);
        ctx.stroke();
      }
    }
    ctx.restore();

    for (const l of leaves) {
      if (t < l.t) continue;
      const r = l.r * grown(t, l.t, 0.12);
      ctx.globalAlpha = l.alpha;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(l.x, l.y, r, r / 2, l.angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}
