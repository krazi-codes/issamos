import { describe, expect, it } from "vitest";
import { PADDLE_Y, START_LIVES, newGame, step, type GameState } from "./packet-game";

const playing = (over: Partial<GameState> = {}): GameState => ({ ...newGame(), status: "playing", spawnIn: 99, ...over });

describe("packet catcher rules", () => {
  it("starts with 3 lives", () => expect(newGame().lives).toBe(START_LIVES));
  it("catching a packet scores a point", () => {
    const s = step(playing({ items: [{ x: 230, y: PADDLE_Y - 16, kind: "packet" }] }), 0.02, 0);
    expect(s.score).toBe(1);
  });
  it("catching a bug costs a life", () => {
    const s = step(playing({ items: [{ x: 230, y: PADDLE_Y - 16, kind: "bug" }] }), 0.02, 0);
    expect(s.lives).toBe(START_LIVES - 1);
  });
  it("dropping a packet costs a life, letting a bug fall does not", () => {
    const s = step(playing({ paddleX: 0, items: [{ x: 400, y: 319, kind: "packet" }, { x: 300, y: 319, kind: "bug" }] }), 0.05, 0);
    expect(s.lives).toBe(START_LIVES - 1);
  });
  it("game ends at zero lives", () => {
    const s = step(playing({ lives: 1, items: [{ x: 230, y: PADDLE_Y - 16, kind: "bug" }] }), 0.02, 0);
    expect(s.status).toBe("over");
  });
});
