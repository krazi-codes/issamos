import { describe, expect, it } from "vitest";
import { advanceFruit, newFruitGame, sliceFruit, type FruitGame } from "./fruit-game";

const playing = (extra: Partial<FruitGame> = {}): FruitGame => ({ ...newFruitGame(), status: "playing", spawnIn: 99, ...extra });
const fruit = { id: 1, kind: "apple" as const, x: 200, y: 200, vx: 0, vy: 0 };
describe("fruit slicing", () => {
  it("slices fruit crossed by a swipe, awards 10 points, and cannot score it twice", () => {
    const s = sliceFruit(playing({ items: [fruit] }), { x: 100, y: 200 }, { x: 300, y: 200 });
    expect(s.score).toBe(10);
    expect(sliceFruit(s, { x: 100, y: 200 }, { x: 300, y: 200 }).score).toBe(10);
  });
  it("does not slice fruit outside the blade path", () => {
    expect(sliceFruit(playing({ items: [fruit] }), { x: 100, y: 100 }, { x: 300, y: 100 }).score).toBe(0);
  });
  it("starts with three lives and zero points", () => {
    expect(3 - newFruitGame().misses).toBe(3);
    expect(newFruitGame().score).toBe(0);
  });
  it("slicing a bomb costs one life without awarding points", () => {
    const s = sliceFruit(playing({ items: [{ ...fruit, kind: "bomb" }] }), fruit, fruit);
    expect(3 - s.misses).toBe(2);
    expect(s.status).toBe("playing");
    expect(s.score).toBe(0);
    expect(s.items).toHaveLength(0);
  });
  it("ends when a bomb takes the last life", () => {
    expect(sliceFruit(playing({ misses: 2, items: [{ ...fruit, kind: "bomb" }] }), fruit, fruit).status).toBe("over");
  });
  it("ends after three missed fruits, but falling bombs are harmless", () => {
    const fallen = { ...fruit, y: 430, vy: 100 };
    expect(advanceFruit(playing({ misses: 2, items: [fallen] }), 0.02).status).toBe("over");
    expect(advanceFruit(playing({ misses: 2, items: [{ ...fallen, kind: "bomb" }] }), 0.02).misses).toBe(2);
  });
  it("freezes physics and slicing while paused", () => {
    const s = playing({ status: "paused", items: [fruit] });
    expect(advanceFruit(s, 1)).toBe(s);
    expect(sliceFruit(s, fruit, fruit)).toBe(s);
  });
});