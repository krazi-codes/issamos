import { describe, expect, it } from "vitest";
import { nextTheme, THEMES } from "./theme";

describe("theme switcher", () => {
  it("offers exactly a light and a dark palette", () => {
    expect(THEMES.map((t) => t.label)).toEqual(["Light", "Dark"]);
  });
  it("toggles between the two palettes", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("light");
  });
});
