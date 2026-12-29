// Packet Catcher — pure game rules (no React / DOM). The canvas only draws this state.

export const W = 480;
export const H = 320;
export const PADDLE_W = 72;
export const PADDLE_H = 12;
export const PADDLE_Y = H - 28;
export const PADDLE_SPEED = 420; // px/s for keyboard
export const ITEM_SIZE = 16;
export const START_LIVES = 3;
export const BASE_FALL = 110; // px/s
export const FALL_PER_POINT = 4; // speed-up per caught packet
export const BASE_SPAWN = 0.9; // seconds between spawns
export const MIN_SPAWN = 0.35;
export const BUG_CHANCE = 0.28;

export type Item = { x: number; y: number; kind: "packet" | "bug" };
export type GameState = {
  status: "ready" | "playing" | "over";
  paddleX: number; // left edge
  items: Item[];
  score: number;
  lives: number;
  spawnIn: number;
  flash: number; // seconds of hit flash remaining
};

export function newGame(): GameState {
  return { status: "ready", paddleX: (W - PADDLE_W) / 2, items: [], score: 0, lives: START_LIVES, spawnIn: 0.4, flash: 0 };
}

export function fallSpeed(score: number) {
  return BASE_FALL + score * FALL_PER_POINT;
}

export function spawnInterval(score: number) {
  return Math.max(MIN_SPAWN, BASE_SPAWN - score * 0.02);
}

export function clampPaddle(x: number) {
  return Math.max(0, Math.min(W - PADDLE_W, x));
}

function caught(item: Item, paddleX: number) {
  const bottom = item.y + ITEM_SIZE;
  return (
    bottom >= PADDLE_Y &&
    item.y <= PADDLE_Y + PADDLE_H &&
    item.x + ITEM_SIZE >= paddleX &&
    item.x <= paddleX + PADDLE_W
  );
}

/** Advance the simulation by dt seconds. `dir` is keyboard input (-1, 0, 1). */
export function step(s: GameState, dt: number, dir: number, rand: () => number = Math.random): GameState {
  if (s.status !== "playing") return s;
  dt = Math.min(dt, 0.05);
  const paddleX = clampPaddle(s.paddleX + dir * PADDLE_SPEED * dt);
  let { score, lives, spawnIn } = s;
  const flash = Math.max(0, s.flash - dt);
  let hit = false;

  const v = fallSpeed(score);
  const items: Item[] = [];
  for (const it of s.items) {
    const moved = { ...it, y: it.y + v * dt };
    if (caught(moved, paddleX)) {
      if (moved.kind === "packet") score += 1;
      else {
        lives -= 1;
        hit = true;
      }
      continue;
    }
    if (moved.y > H) {
      if (moved.kind === "packet") {
        lives -= 1; // dropped packet
        hit = true;
      }
      continue;
    }
    items.push(moved);
  }

  spawnIn -= dt;
  if (spawnIn <= 0) {
    items.push({ x: rand() * (W - ITEM_SIZE), y: -ITEM_SIZE, kind: rand() < BUG_CHANCE ? "bug" : "packet" });
    spawnIn = spawnInterval(score);
  }

  return {
    status: lives <= 0 ? "over" : "playing",
    paddleX,
    items,
    score,
    lives: Math.max(0, lives),
    spawnIn,
    flash: hit ? 0.25 : flash,
  };
}
