import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Asset, Draft, Workflow } from "@/lib/studio/types";
import { listItems, saveItem, removeItem } from "@/lib/studio/storage";
import { toast } from "sonner";
import { useAccount } from "./account-context";
import { readCloudWorkspace, saveCloudAsset, saveCloudDraft, saveCloudWorkflow, removeCloudItem } from "@/lib/studio/cloud-workspace";
interface Workspace {
  assets: Asset[];
  drafts: Draft[];
  workflows: Workflow[];
  ready: boolean;
  refresh: () => Promise<void>;
  upload: (files: File[]) => Promise<void>;
  saveDraft: (draft: Draft) => Promise<void>;
  saveWorkflow: (workflow: Workflow) => Promise<void>;
  remove: (store: string, id: string) => Promise<void>;
}
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAccount();
  if (loading) return <p role="status" className="p-6 text-muted-foreground">Opening your workspace…</p>;
  return <WorkspaceSession key={user?.id || "local"} userId={user?.id || null}>{children}</WorkspaceSession>;
}
function WorkspaceSession({ children, userId }: { children: ReactNode; userId: string | null }) {
  const [assets, setAssets] = useState<Asset[]>([]),
    [drafts, setDrafts] = useState<Draft[]>([]),
    [workflows, setWorkflows] = useState<Workflow[]>([]),
    [ready, setReady] = useState(false);
  async function refresh() {
    const local = async () => { const [assets, drafts, workflows] = await Promise.all([
      listItems<Asset>("assets"),
      listItems<Draft>("drafts"),
      listItems<Workflow>("workflows"),
    ]); return { assets, drafts, workflows }; };
    const records = userId ? await readCloudWorkspace(userId) : await local();
    setAssets(records.assets);
    setDrafts(records.drafts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setWorkflows(records.workflows);
    setReady(true);
  }
  useEffect(() => {
    refresh().catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Workspace storage is unavailable."));
  }, []);
  async function upload(files: File[]) {
    let count = 0;
    for (const file of files) {
      if (!/^(image|video|audio)\//.test(file.type)) {
        toast.error(`${file.name}: choose an image, video, or audio file.`);
        continue;
      }
      const asset: Asset = {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        blob: file,
        createdAt: new Date().toISOString(),
      };
      if (userId) await saveCloudAsset(userId, asset);
      else await saveItem("assets", asset);
      count++;
    }
    await refresh();
    if (count) toast.success(`${count} file${count > 1 ? "s" : ""} saved ${userId ? "privately in Lovable Cloud" : "in this browser"}.`);
  }
  async function saveDraft(draft: Draft) {
    if (userId) await saveCloudDraft(userId, draft);
    else await saveItem("drafts", draft);
    await refresh();
  }
  async function saveWorkflow(workflow: Workflow) {
    if (userId) await saveCloudWorkflow(userId, workflow);
    else await saveItem("workflows", workflow);
    await refresh();
  }
  async function remove(store: string, id: string) {
    if (userId) await removeCloudItem(userId, store, id);
    else await removeItem(store, id);
    await refresh();
  }
  return (
    <Context.Provider
      value={{ assets, drafts, workflows, ready, refresh, upload, saveDraft, saveWorkflow, remove }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const context = useContext(Context);
  if (!context) throw new Error("Workspace provider missing");
  return context;
}
