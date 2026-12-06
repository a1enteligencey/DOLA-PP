import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ upsert: vi.fn(), from: vi.fn(), select: vi.fn(), eq: vi.fn(), delete: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
import { readCloudWorkspace, saveCloudDraft, saveCloudWorkflow, removeCloudItem } from "@/lib/studio/cloud-workspace";
beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ upsert: mocks.upsert, select: mocks.select, delete: mocks.delete });
  mocks.upsert.mockResolvedValue({ error: null });
  mocks.select.mockReturnValue({ eq: mocks.eq });
  mocks.delete.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ eq: mocks.eq, data: [], error: null });
});
describe("Private Cloud workspace", () => {
  it("saves drafts under the signed-in owner", async () => {
    await saveCloudDraft("owner-a", { id: "draft-a", modelId: "model-a", category: "image", prompt: "A real draft", inputs: { prompt: "A real draft" }, createdAt: "2026-12-06T13:28:00Z", status: "draft" });
    expect(mocks.from).toHaveBeenCalledWith("studio_drafts");
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "owner-a", id: "draft-a", prompt: "A real draft" }));
  });
  it("saves workflow settings under the signed-in owner", async () => {
    await saveCloudWorkflow("owner-b", { id: "workflow-b", name: "My sequence", steps: [{ modelId: "model-a", prompt: "A scene" }], createdAt: "2026-12-06T13:28:00Z" });
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "owner-b", steps: [{ modelId: "model-a", prompt: "A scene" }] }));
  });
  it("scopes every workspace collection read to its owner", async () => {
    await readCloudWorkspace("owner-a");
    expect(mocks.eq.mock.calls).toEqual([["user_id", "owner-a"], ["user_id", "owner-a"], ["user_id", "owner-a"]]);
  });
  it("scopes draft deletion to the owner as well as the record", async () => {
    await removeCloudItem("owner-a", "drafts", "draft-a");
    expect(mocks.eq.mock.calls).toEqual([["id", "draft-a"], ["user_id", "owner-a"]]);
  });
  it("reports failed saves rather than pretending a draft was saved", async () => {
    mocks.upsert.mockResolvedValue({ error: { message: "Permission denied" } });
    await expect(saveCloudWorkflow("owner-b", { id: "workflow-b", name: "My sequence", steps: [], createdAt: "2026-12-06T13:28:00Z" })).rejects.toThrow("Permission denied");
  });
});