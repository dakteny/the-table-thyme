import { describe, expect, it } from "vitest";
import { menuOnlyRecommendations, preferenceSchema } from "./recommendation";

describe("Menu recommendations", () => {
  it("only recommends dishes on the current menu", () => {
    expect(menuOnlyRecommendations({ items: [
      { id: "ful", reason: "Beans" },
      { id: "invented-pizza", reason: "Not on menu" },
    ] }, ["ful"])).toEqual([{ id: "ful", reason: "Beans" }]);
  });
  it("does not duplicate dishes", () => {
    expect(menuOnlyRecommendations({ items: [
      { id: "ful", reason: "Beans" }, { id: "ful", reason: "Another suggestion" },
    ] }, ["ful"])).toHaveLength(1);
  });
  it("rejects empty dietary preferences before spending on AI", () => {
    expect(preferenceSchema.safeParse({ prefs: "  " }).success).toBe(false);
  });
});
