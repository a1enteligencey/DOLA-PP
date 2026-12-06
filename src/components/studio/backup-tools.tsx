import { useRef, useState } from "react";
import { Archive, Download, LoaderCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBackup, parseBackup, applyBackup, WORKSPACE_NAME_KEY, type StudioBackup, type BackupScope } from "@/lib/studio/backup";
import { downloadBlob } from "@/lib/studio/storage";
import { useWorkspace } from "./workspace-context";
import { Modal } from "./modal";
import { useAccount } from "./account-context";

export function BackupTools({ onPreferencesRestored }: { onPreferencesRestored?: () => void }) {
  const { user } = useAccount();
  const { refresh } = useWorkspace();
  const input = useRef<HTMLInputElement>(null);
  const [scope, setScope] = useState<BackupScope>("workspace");
  const [prepared, setPrepared] = useState<{ blob: Blob; name: string } | null>(null);
  const [backup, setBackup] = useState<StudioBackup | null>(null);
  const [replace, setReplace] = useState(false), [preferences, setPreferences] = useState(false);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [error, setError] = useState("");
  async function prepare() {
    setBusy(true); setError(""); setMessage(""); setPrepared(null);
    try {
      const result = await createBackup(scope);
      const blob = new Blob([JSON.stringify(result)], { type: "application/json" });
      setPrepared({ blob, name: `independent-studio-${scope}-${new Date().toISOString().slice(0, 10)}.json` });
      setMessage("Backup ready to download.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not prepare backup."); }
    finally { setBusy(false); }
  }
  async function inspect(file: File) {
    setBusy(true); setError(""); setMessage("");
    try { setBackup(parseBackup(await file.text())); setReplace(false); setPreferences(false); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read backup."); }
    finally { setBusy(false); }
  }
  async function restore() {
    if (!backup) return;
    setBusy(true); setError("");
    try {
      const result = await applyBackup(backup, replace);
      let preferenceNote = "";
      if (preferences && backup.preferences.workspaceName) {
        try { localStorage.setItem(WORKSPACE_NAME_KEY, backup.preferences.workspaceName); onPreferencesRestored?.(); }
        catch { preferenceNote = " Workspace name could not be restored."; }
      }
      await refresh();
      setBackup(null); setPrepared(null);
      setMessage(`${result.restored} records restored; ${result.skipped} existing records kept.${preferenceNote}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not restore backup."); }
    finally { setBusy(false); }
  }
  return <section className="settings-section" aria-labelledby="backup-heading">
    <h2 id="backup-heading">Local backup & restore</h2>
    <div className="field">
      <label htmlFor="backup-scope">Backup contents</label>
      <select id="backup-scope" className="form-input" value={scope} disabled={busy}
        onChange={(e) => { setScope(e.target.value as BackupScope); setPrepared(null); setMessage(""); }}>
        <option value="workspace">Complete workspace · media, drafts, workflows, preferences</option>
        <option value="drafts">Drafts and their reference media</option>
        <option value="workflows">Workflow settings</option>
      </select>
    </div>
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" disabled={busy} onClick={prepare}>
        {busy ? <LoaderCircle className="animate-spin" /> : <Archive />}Prepare backup
      </Button>
      {prepared && <Button onClick={() => downloadBlob(prepared.blob, prepared.name)}><Download />Download backup</Button>}
      <Button variant="outline" disabled={busy} onClick={() => input.current?.click()}><Upload />Restore backup</Button>
    </div>
    <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Choose a studio backup"
      onChange={(e) => { const file = e.target.files?.[0]; if (file) void inspect(file); e.target.value = ""; }} />
    <p className="field-note">{user ? "Browser-local workspace only; Cloud records are not included or changed. Sign out to view restored local records. " : "Local files only. "}Full backups include uploaded media bytes; unsaved editor changes are not included.</p>
    <p role="status" aria-live="polite" className="field-note">{message}</p>
    {!backup && error && <p role="alert" className="error-message">{error}</p>}
    {backup && <Modal title="Restore studio backup" onClose={() => { if (!busy) { setBackup(null); setError(""); } }}>
      <dl className="backup-summary">
        <div><dt>Saved drafts</dt><dd>{backup.drafts.length}</dd></div>
        <div><dt>Workflows</dt><dd>{backup.workflows.length}</dd></div>
        <div><dt>Media files</dt><dd>{backup.assets.length}</dd></div>
      </dl>
      <div className="field"><label htmlFor="restore-conflicts">When a record already exists</label>
        <select id="restore-conflicts" className="form-input" value={replace ? "replace" : "keep"} disabled={busy}
          onChange={(e) => setReplace(e.target.value === "replace")}>
          <option value="keep">Keep current record</option><option value="replace">Replace with backup record</option>
        </select>
      </div>
      {backup.preferences.workspaceName && <label className="flex items-center gap-3 text-sm mb-5">
        <input type="checkbox" checked={preferences} disabled={busy} onChange={(e) => setPreferences(e.target.checked)} />
        Restore workspace name: {backup.preferences.workspaceName}
      </label>}
      <p className="field-note">Records not present in this backup are kept. No generation will be started.</p>
      {error && <p role="alert" className="error-message">{error}</p>}
      <div className="flex justify-end gap-3 mt-5">
        <Button variant="outline" disabled={busy} onClick={() => setBackup(null)}>Cancel</Button>
        <Button disabled={busy} onClick={restore}>{busy ? <LoaderCircle className="animate-spin" /> : <Upload />}Restore records</Button>
      </div>
    </Modal>}
  </section>;
}