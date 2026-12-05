import { z } from "zod";
import type { Asset, Draft, Workflow } from "./types";
import { readWorkspace, restoreWorkspace } from "./storage";

export const WORKSPACE_NAME_KEY = "independent-studio-workspace-name";
const id = z.string().uuid();
const timestamp = z.string().datetime();
const inputs = z.record(z.string(), z.json());
const draftSchema = z.object({
  id, modelId: z.string().min(1), category: z.string().min(1),
  prompt: z.string(), inputs, createdAt: timestamp, status: z.literal("draft"),
}).strict();
const workflowSchema = z.object({
  id, name: z.string().min(1),
  steps: z.array(z.object({ modelId: z.string().min(1), prompt: z.string() }).strict()).min(1),
  createdAt: timestamp,
}).strict();
const assetSchema = z.object({
  id, name: z.string().min(1), type: z.string().regex(/^(image|video|audio)\//),
  size: z.number().int().nonnegative(), createdAt: timestamp,
  data: z.string().regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
}).strict();
const backupSchema = z.object({
  format: z.literal("independent-ai-studio-backup"), version: z.literal(1),
  exportedAt: timestamp,
  drafts: z.array(draftSchema), workflows: z.array(workflowSchema), assets: z.array(assetSchema),
  preferences: z.object({ workspaceName: z.string().min(1).max(100).optional() }).strict(),
}).strict();
export type StudioBackup = z.infer<typeof backupSchema>;
export type BackupScope = "workspace" | "drafts" | "workflows";

async function blobBytes(blob: Blob) {
  if (typeof blob.arrayBuffer === "function") return new Uint8Array(await blob.arrayBuffer());
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => reader.result instanceof ArrayBuffer
      ? resolve(new Uint8Array(reader.result)) : reject(new Error("Could not read media bytes."));
    reader.onerror = () => reject(new Error("Could not read media bytes."));
    reader.readAsArrayBuffer(blob);
  });
}
export async function encodeAsset(asset: Asset) {
  const bytes = await blobBytes(asset.blob);
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 32768)
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 32768)));
  return { id: asset.id, name: asset.name, type: asset.type, size: bytes.length,
    createdAt: asset.createdAt, data: btoa(chunks.join("")) };
}
export function decodeAsset(asset: StudioBackup["assets"][number]): Asset {
  const binary = atob(asset.data);
  if (binary.length !== asset.size) throw new Error(`Media bytes do not match the saved size for ${asset.name}.`);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return { id: asset.id, name: asset.name, type: asset.type, size: asset.size,
    createdAt: asset.createdAt, blob: new Blob([bytes], { type: asset.type }) };
}
export function parseBackup(text: string): StudioBackup {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error("Choose a valid studio backup JSON file."); }
  const result = backupSchema.safeParse(raw);
  if (!result.success) throw new Error("This file is not a supported studio backup, or some records are invalid. Nothing was restored.");
  for (const records of [result.data.assets, result.data.drafts, result.data.workflows]) {
    const ids = records.map((record) => record.id);
    if (new Set(ids).size !== ids.length) throw new Error("This backup contains duplicate record IDs. Nothing was restored.");
  }
  result.data.assets.forEach(decodeAsset);
  return result.data;
}
export async function createBackup(scope: BackupScope = "workspace"): Promise<StudioBackup> {
  const workspace = await readWorkspace();
  const drafts = scope === "workflows" ? [] : workspace.drafts;
  const workflows = scope === "drafts" ? [] : workspace.workflows;
  const references = new Set(drafts.map((draft) => draft.inputs["reference_asset_id"]).filter((v): v is string => typeof v === "string"));
  const assets = scope === "workspace" ? workspace.assets : workspace.assets.filter((a) => references.has(a.id));
  let workspaceName: string | null = null;
  try { workspaceName = globalThis.localStorage?.getItem(WORKSPACE_NAME_KEY) ?? null; } catch { /* preferences unavailable */ }
  const backup = { format: "independent-ai-studio-backup" as const, version: 1 as const,
    exportedAt: new Date().toISOString(), drafts, workflows,
    assets: await Promise.all(assets.map(encodeAsset)),
    preferences: scope === "workspace" && workspaceName ? { workspaceName } : {},
  };
  return parseBackup(JSON.stringify(backup));
}
export async function applyBackup(backup: StudioBackup, replace: boolean) {
  // Validate the entire file and all byte lengths before opening a write transaction.
  const validated = parseBackup(JSON.stringify(backup));
  return restoreWorkspace({
    assets: validated.assets.map(decodeAsset), drafts: validated.drafts as Draft[],
    workflows: validated.workflows as Workflow[],
  }, replace);
}