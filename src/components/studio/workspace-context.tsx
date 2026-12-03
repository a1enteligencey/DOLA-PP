import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Asset, Draft, Workflow } from "@/lib/studio/types";
import { listItems, saveItem, removeItem } from "@/lib/studio/storage";
import { toast } from "sonner";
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
  const [assets, setAssets] = useState<Asset[]>([]),
    [drafts, setDrafts] = useState<Draft[]>([]),
    [workflows, setWorkflows] = useState<Workflow[]>([]),
    [ready, setReady] = useState(false);
  async function refresh() {
    const [a, d, w] = await Promise.all([
      listItems<Asset>("assets"),
      listItems<Draft>("drafts"),
      listItems<Workflow>("workflows"),
    ]);
    setAssets(a);
    setDrafts(d.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setWorkflows(w);
    setReady(true);
  }
  useEffect(() => {
    refresh().catch(() => toast.error("Browser workspace storage is unavailable."));
  }, []);
  async function upload(files: File[]) {
    let count = 0;
    for (const file of files) {
      if (!/^(image|video|audio)\//.test(file.type)) {
        toast.error(`${file.name}: choose an image, video, or audio file.`);
        continue;
      }
      await saveItem("assets", {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        blob: file,
        createdAt: new Date().toISOString(),
      });
      count++;
    }
    await refresh();
    if (count) toast.success(`${count} file${count > 1 ? "s" : ""} saved in this browser.`);
  }
  async function saveDraft(draft: Draft) {
    await saveItem("drafts", draft);
    await refresh();
  }
  async function saveWorkflow(workflow: Workflow) {
    await saveItem("workflows", workflow);
    await refresh();
  }
  async function remove(store: string, id: string) {
    await removeItem(store, id);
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
