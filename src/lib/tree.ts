/**
 * Where each project sits on the home page tree. Coordinates are on a 1400 x 800 stage.
 * The page stretches positions to fill the window but never the projects themselves,
 * so whatever doesn't overlap here doesn't overlap at any window size.
 */
export const STAGE = { w: 1400, h: 800 };
/** Space one project needs around its point: image plus a title of up to two lines. */
export const NODE = { w: 146, up: 52, down: 104 };
/** The top left corner, kept free for the person card. */
export const CARD = { w: 440, h: 300 };
const MIN_STEP = 147;
const MAX_STEP = 205;

export type Pt = [number, number];
export interface TreeItem { id: string; field: string; started: number }
export interface TreeNode { id: string; x: number; y: number; started: number }
export interface Branch { from: Pt[]; nodes: TreeNode[] }
export interface Limb { field: string; y: number; label: Pt; since: number; branches: Branch[] }

/**
 * `curve` runs from the trunk outwards. Its first and last x are the nearest and furthest project.
 * A branch that goes up instead of sideways lists its `slots` one by one.
 */
type BranchShape = { from: Pt[]; max?: number } & ({ curve: Pt[] } | { slots: Pt[] })
interface LimbShape { y: number; label: Pt; branches: BranchShape[] }

/** One entry per field that is the first field of a post. Extra branches take what doesn't fit on the first. */
export const LIMBS: Record<string, LimbShape> = {
  'game-dev': { y: 625, label: [649, 566], branches: [{ from: [], curve: [[525, 590], [325, 606], [84, 560]] }] },
  backend: { y: 600, label: [761, 548], branches: [{ from: [], curve: [[885, 585], [1090, 592], [1320, 572]] }] },
  graphics: {
    y: 470, label: [653, 402], branches: [
      { from: [], curve: [[530, 408], [335, 400], [84, 372]], max: 3 },
      { from: [[634, 448], [588, 345]], slots: [[532, 225], [536, 60]] },
    ],
  },
  hardware: { y: 440, label: [822, 384], branches: [{ from: [], curve: [[975, 404], [1320, 396]] }] },
  ai: { y: 335, label: [743, 214], branches: [{ from: [], curve: [[868, 232], [1065, 188], [1320, 232]] }] },
};

function yOn(curve: Pt[], x: number): number {
  for (let i = 1; i < curve.length; i++) {
    const [xa, ya] = curve[i - 1], [xb, yb] = curve[i];
    const u = (x - xa) / (xb - xa);
    if (u <= 1) return ya + (yb - ya) * u;
  }
  return curve[curve.length - 1][1];
}

/** Points for up to `count` projects, oldest first. */
function place(shape: BranchShape, count: number): Pt[] {
  const n = Math.min(count, shape.max ?? Infinity);
  if ('slots' in shape) return shape.slots.slice(0, n);
  const { curve } = shape;
  const near = curve[0][0], span = curve[curve.length - 1][0] - near;
  const fit = Math.min(n, Math.floor(Math.abs(span) / MIN_STEP) + 1);
  const step = Math.sign(span) * Math.min(MAX_STEP, Math.abs(span) / Math.max(1, fit - 1));
  return Array.from({ length: fit }, (_, i) => [near + i * step, yOn(curve, near + i * step)]);
}

export function layoutTree(items: TreeItem[]): Limb[] {
  const byField = new Map<string, TreeItem[]>();
  for (const it of items) byField.set(it.field, [...(byField.get(it.field) ?? []), it]);

  return [...byField].map(([field, list]) => {
    const shape = LIMBS[field];
    if (!shape) throw new Error(`Field "${field}" has no branch on the home page tree. Add one to LIMBS in src/lib/tree.ts.`);
    let rest = list.sort((a, b) => a.started - b.started || a.id.localeCompare(b.id));
    const since = Math.floor(rest[0].started);
    const branches = shape.branches.map((b) => {
      const spots = place(b, rest.length);
      const nodes = spots.map(([x, y], i) => ({ id: rest[i].id, x, y, started: rest[i].started }));
      rest = rest.slice(spots.length);
      return { from: b.from, nodes };
    });
    if (rest.length) throw new Error(`The "${field}" branch on the home page tree is full (${list.length} projects). Make room in LIMBS in src/lib/tree.ts.`);
    return { field, y: shape.y, label: shape.label, since, branches: branches.filter((b) => b.nodes.length) };
  }).sort((a, b) => b.y - a.y);
}

/** '2022-07' becomes 2022.5. */
export function startedYear(started: string | undefined, date: Date): number {
  const [y, m] = started ? started.split('-').map(Number) : [date.getUTCFullYear(), date.getUTCMonth() + 1];
  return y + (m - 1) / 12;
}
