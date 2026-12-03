import { describe, expect, it } from "vitest";
import { catalog, modelsFor, validateDraft } from "@/lib/studio/catalog";
describe("Independent UI-only workspace", () => {
  it("keeps original source models available without connecting a provider", () => {
    expect(catalog.length).toBe(656);
    expect(modelsFor("image").length).toBe(91);
  });
  it("never accepts missing required prompt as a creation draft", () => {
    const model = modelsFor("image")[0];
    if (!model) throw new Error("Missing image model");
    expect(validateDraft(model, { prompt: "   " })).not.toBeNull();
  });
  it("retains original clipping highlight limits", () => {
    const model = modelsFor("clipping")[0];
    if (!model) throw new Error("Missing clipping model");
    expect(
      validateDraft(model, { video_url: "https://example.com/clip.mp4", num_highlights: 61 }),
    ).not.toBeNull();
    expect(
      validateDraft(model, { video_url: "https://example.com/clip.mp4", num_highlights: 60 }),
    ).toBeNull();
  });
  it("does not invent administrative or project management tools", () => {
    expect(modelsFor("admin")).toEqual([]);
    expect(modelsFor("project-manager")).toEqual([]);
  });
});
