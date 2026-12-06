import { useEffect, useState } from "react";
import { Download, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
import { downloadJSON } from "@/lib/studio/storage";
import { BackupTools } from "./backup-tools";
import { AccountPanel } from "./account-panel";
import { useAccount } from "./account-context";
export function WorkspaceSettings() {
  const { user } = useAccount();
  const [name, setName] = useState("Independent workspace"),
    [error, setError] = useState("");
  const { drafts, workflows, assets } = useWorkspace();
  useEffect(() => {
    try {
      setName(localStorage.getItem("independent-studio-workspace-name") || "Independent workspace");
    } catch {
      /* browser storage unavailable */
    }
  }, []);
  return (
    <>
      <PageHeading
        title="Workspace Settings"
        description="Your independent workspace, your creative space."
      />
      <AccountPanel />
      <section className="settings-section">
        <h2>Workspace</h2>
        <div className="field">
          <label htmlFor="workspace-name">Workspace name</label>
          <input
            id="workspace-name"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
          />
        </div>
        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}
        <Button
          onClick={() => {
            if (!name.trim()) {
              setError("Enter a workspace name.");
              return;
            }
            try {
              localStorage.setItem("independent-studio-workspace-name", name.trim());
              setError("");
              toast.success("Workspace name saved in this browser.");
            } catch {
              setError("Browser storage is unavailable.");
            }
          }}
        >
          <Save />
          Save settings
        </Button>
      </section>
      <BackupTools onPreferencesRestored={() => setName(localStorage.getItem("independent-studio-workspace-name") || "Independent workspace")} />
      <section className="settings-section">
        <h2>Workspace data</h2>
        <div className="field-note mb-5">
          {drafts.length} drafts · {workflows.length} workflows · {assets.length} assets
          <br />
          {user ? "Signed-in drafts, workflows and uploads are saved privately in Lovable Cloud. Local backups remain separate." : "Workspace files and drafts stay in this browser. Clearing browser data removes them."}
        </div>
        <Button
          variant="outline"
          onClick={() =>
            downloadJSON(
              { drafts, workflows, assets: assets.map(({ blob, ...a }) => a) },
              "workspace-export.json",
            )
          }
        >
          <Download />
          Export workspace records
        </Button>
        <p className="field-note">
          Media bytes are not included. Download original files from the Asset Library.
        </p>
      </section>
      <section className="settings-section">
        <h2>AI engine</h2>
        <div className="engine-notice">
          <ShieldCheck />
          <span>
            Not connected. No API keys, provider integrations, payments, or GPU configuration are
            active in this dashboard.
          </span>
        </div>
      </section>
    </>
  );
}
