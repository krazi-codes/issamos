export type Point = { x: number; y: number };
export type Fruit = Point & { id: number; vx: number; vy: number; kind: "apple" | "orange" | "melon" | "bomb" };
export type FruitGame = { items: Fruit[]; score: number; misses: number; status: "ready" | "playing" | "paused" | "over"; spawnIn: number; nextId: number; reason: string };
export const WIDTH = 600;
export const HEIGHT = 400;
export const RADIUS = 24;
export const newFruitGame = (): FruitGame => ({ items: [], score: 0, misses: 0, status: "ready", spawnIn: 0.2, nextId: 0, reason: "" });

export function intersectsSlice(a: Point, b: Point, fruit: Point): boolean {
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((fruit.x - a.x) * dx + (fruit.y - a.y) * dy) / length));
  return Math.hypot(fruit.x - a.x - t * dx, fruit.y - a.y - t * dy) <= RADIUS;
}

export function sliceFruit(s: FruitGame, a: Point, b: Point): FruitGame {
  if (s.status !== "playing") return s;
  const hit = s.items.filter(f => intersectsSlice(a, b, f));
  const misses = Math.min(3, s.misses + hit.filter(f => f.kind === "bomb").length);
  return { ...s, misses, score: s.score + hit.filter(f => f.kind !== "bomb").length * 10, items: s.items.filter(f => !hit.includes(f)), status: misses === 3 ? "over" : "playing", reason: misses === 3 ? "No lives left." : "" };
}

export function advanceFruit(s: FruitGame, elapsed: number, random: () => number = Math.random): FruitGame {
  if (s.status !== "playing") return s;
  const dt = Math.min(elapsed, 0.04);
  const moving = s.items.map(f => ({ ...f, x: f.x + f.vx * dt, y: f.y + f.vy * dt, vy: f.vy + 440 * dt }));
  const fallen = moving.filter(f => f.y > HEIGHT + RADIUS && f.vy > 0);
  const misses = Math.min(3, s.misses + fallen.filter(f => f.kind !== "bomb").length);
  const next: FruitGame = { ...s, items: moving.filter(f => !fallen.includes(f)), misses, spawnIn: s.spawnIn - dt };
  if (misses === 3) return { ...next, status: "over", reason: "Three fruits escaped your blade." };
  if (next.spawnIn <= 0) {
    const kinds = ["apple", "orange", "melon"] as const;
    const kind = s.nextId > 2 && random() < 0.18 ? "bomb" : kinds[s.nextId % 3] ?? "apple";
    const x = 90 + random() * 420;
    next.items.push({ id: s.nextId, kind, x, y: HEIGHT + 20, vx: (WIDTH / 2 - x) * 0.3, vy: -470 - random() * 60 });
    next.nextId++;
    next.spawnIn = Math.max(0.45, 0.95 - s.score / 1000);
  }
  return next;
}