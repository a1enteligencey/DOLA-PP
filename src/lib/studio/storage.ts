import type { Asset, Draft, Workflow } from "./types";
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("independent-studio-workspace", 1);
    request.onupgradeneeded = () => {
      for (const name of ["assets", "drafts", "workflows"])
        request.result.createObjectStore(name, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Workspace storage could not be opened."));
  });
}
export async function listItems<T extends Asset | Draft | Workflow>(store: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(new Error("Could not read workspace."));
    tx.oncomplete = () => db.close();
  });
}
export async function saveItem(store: string, item: Asset | Draft | Workflow) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(new Error("Could not save. Browser storage may be full."));
    };
  });
}
export async function removeItem(store: string, id: string) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(new Error("Could not delete item."));
  });
}
export interface WorkspaceRecords { assets: Asset[]; drafts: Draft[]; workflows: Workflow[] }
const stores = ["assets", "drafts", "workflows"] as const;
export async function readWorkspace(): Promise<WorkspaceRecords> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([...stores], "readonly");
    const assets = tx.objectStore("assets").getAll();
    const drafts = tx.objectStore("drafts").getAll();
    const workflows = tx.objectStore("workflows").getAll();
    tx.oncomplete = () => { db.close(); resolve({ assets: assets.result, drafts: drafts.result, workflows: workflows.result }); };
    tx.onabort = () => { db.close(); reject(new Error("Could not read the workspace backup.")); };
    tx.onerror = () => { /* transaction abort reports the error */ };
  });
}
export async function restoreWorkspace(records: WorkspaceRecords, replace = false) {
  const db = await openDB();
  return new Promise<{ restored: number; skipped: number }>((resolve, reject) => {
    const tx = db.transaction([...stores], "readwrite");
    let restored = 0, skipped = 0;
    for (const store of stores) {
      const objectStore = tx.objectStore(store);
      for (const record of records[store]) {
        const request = objectStore.get(record.id);
        request.onsuccess = () => {
          if (request.result && !replace) { skipped++; return; }
          objectStore.put(record);
          restored++;
        };
      }
    }
    tx.oncomplete = () => { db.close(); resolve({ restored, skipped }); };
    tx.onabort = () => { db.close(); reject(new Error("Restore failed. No workspace records were changed; storage may be full.")); };
    tx.onerror = () => { /* transaction abort reports the error */ };
  });
}
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export function downloadJSON(data: unknown, filename: string) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), filename);
}
