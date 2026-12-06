import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { Asset, Draft, Workflow } from "./types";
import type { WorkspaceRecords } from "./storage";

function json(value: unknown): NonNullable<Json> { return JSON.parse(JSON.stringify(value)) as NonNullable<Json>; }
function check(error: { message: string } | null) { if (error) throw new Error(error.message); }
export async function readCloudWorkspace(userId: string): Promise<WorkspaceRecords> {
  const [d, w, a] = await Promise.all([
    supabase.from("studio_drafts").select("*").eq("user_id", userId),
    supabase.from("workflows").select("*").eq("user_id", userId),
    supabase.from("studio_assets").select("*").eq("user_id", userId),
  ]);
  check(d.error); check(w.error); check(a.error);
  const assets = await Promise.all((a.data || []).map(async (row): Promise<Asset> => {
    const result = await supabase.storage.from("studio-media").download(row.storage_path);
    check(result.error);
    if (!result.data) throw new Error(`Could not download ${row.name}.`);
    return { id: row.id, name: row.name, type: row.mime_type, size: row.size, blob: result.data, createdAt: row.created_at };
  }));
  return {
    assets,
    drafts: (d.data || []).map((r) => ({ id: r.id, modelId: r.model_id, category: r.category, prompt: r.prompt, inputs: r.inputs as Record<string, unknown>, createdAt: r.created_at, status: "draft" })),
    workflows: (w.data || []).map((r) => ({ id: r.id, name: r.name, steps: r.steps as unknown as Workflow["steps"], createdAt: r.created_at })),
  };
}
export async function saveCloudDraft(userId: string, draft: Draft) {
  check((await supabase.from("studio_drafts").upsert({ id: draft.id, user_id: userId, model_id: draft.modelId, category: draft.category, prompt: draft.prompt, inputs: json(draft.inputs), created_at: draft.createdAt })).error);
}
export async function saveCloudWorkflow(userId: string, workflow: Workflow) {
  check((await supabase.from("workflows").upsert({ id: workflow.id, user_id: userId, name: workflow.name, steps: json(workflow.steps), created_at: workflow.createdAt })).error);
}
export async function saveCloudAsset(userId: string, asset: Asset) {
  const path = `${userId}/${asset.id}`;
  check((await supabase.storage.from("studio-media").upload(path, asset.blob, { contentType: asset.type })).error);
  const result = await supabase.from("studio_assets").insert({ id: asset.id, user_id: userId, name: asset.name, mime_type: asset.type, size: asset.size, storage_path: path, created_at: asset.createdAt });
  if (result.error) { await supabase.storage.from("studio-media").remove([path]); check(result.error); }
}
export async function removeCloudItem(userId: string, store: string, id: string) {
  if (store === "assets") {
    const row = await supabase.from("studio_assets").select("storage_path").eq("id", id).eq("user_id", userId).maybeSingle();
    check(row.error);
    if (!row.data) return;
    check((await supabase.storage.from("studio-media").remove([row.data.storage_path])).error);
    check((await supabase.from("studio_assets").delete().eq("id", id).eq("user_id", userId)).error);
  } else if (store === "drafts" || store === "workflows") {
    check((await supabase.from(store === "drafts" ? "studio_drafts" : "workflows").delete().eq("id", id).eq("user_id", userId)).error);
  } else throw new Error("Unknown workspace collection.");
}