// @vitest-environment node
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { applyBackup, createBackup, parseBackup } from "@/lib/studio/backup";
import { readWorkspace, restoreWorkspace } from "@/lib/studio/storage";

const at = "2026-12-04T06:00:00.000Z";
const draft = { id: "11111111-1111-4111-8111-111111111111", modelId: "model", category: "image", prompt: "Original", inputs: { reference_asset_id: "33333333-3333-4333-8333-333333333333" }, createdAt: at, status: "draft" as const };
const workflow = { id: "22222222-2222-4222-8222-222222222222", name: "Sequence", steps: [{ modelId: "model", prompt: "Step" }], createdAt: at };
const asset = { id: "33333333-3333-4333-8333-333333333333", name: "ref.png", type: "image/png", size: 3, blob: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }), createdAt: at };

describe("local studio backup", () => {
  it("restores drafts, workflow settings and reference media bytes", async () => {
    await restoreWorkspace({ drafts: [draft], workflows: [workflow], assets: [asset] }, true);
    const backup = await createBackup("workspace");
    await restoreWorkspace({ drafts: [{ ...draft, prompt: "Changed" }], workflows: [], assets: [] }, true);
    await applyBackup(backup, true);
    const restored = await readWorkspace();
    expect(restored.drafts.find((d) => d.id === draft.id)?.prompt).toBe("Original");
    expect(restored.workflows.find((w) => w.id === workflow.id)?.steps).toEqual(workflow.steps);
    expect(new Uint8Array(await restored.assets[0]!.blob.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]));
  });
  it("keeps current records unless replacement is chosen", async () => {
    const backup = await createBackup("drafts");
    await restoreWorkspace({ drafts: [{ ...draft, prompt: "Current" }], workflows: [], assets: [] }, true);
    await applyBackup(backup, false);
    expect((await readWorkspace()).drafts.find((d) => d.id === draft.id)?.prompt).toBe("Current");
  });
  it("rejects invalid media before restoring anything", async () => {
    const backup = await createBackup("workspace");
    expect(() => parseBackup(JSON.stringify({ ...backup, assets: [{ ...backup.assets[0], size: 4 }] }))).toThrow(/Media bytes/);
  });
});
