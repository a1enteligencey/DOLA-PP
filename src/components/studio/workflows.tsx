import { useState } from "react";
import { ArrowDown, Download, GitBranch, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
import { catalog } from "@/lib/studio/catalog";
import { downloadJSON } from "@/lib/studio/storage";
import { Modal } from "./modal";
import type { Workflow } from "@/lib/studio/types";
export function WorkflowStudio() {
  const { workflows, saveWorkflow, remove } = useWorkspace();
  const [editing, setEditing] = useState<Workflow | null>(null),
    [error, setError] = useState(""),
    [deleteId, setDeleteId] = useState("");
  function create() {
    setEditing({
      id: crypto.randomUUID(),
      name: "",
      steps: [{ modelId: catalog[0]?.id || "", prompt: "" }],
      createdAt: new Date().toISOString(),
    });
    setError("");
  }
  function updateStep(index: number, key: "modelId" | "prompt", value: string) {
    setEditing((old) =>
      old
        ? { ...old, steps: old.steps.map((s, i) => (i === index ? { ...s, [key]: value } : s)) }
        : null,
    );
  }
  async function save() {
    if (!editing) return;
    if (!editing.name.trim()) {
      setError("Give your workflow a name.");
      return;
    }
    if (editing.steps.some((s) => !s.prompt.trim())) {
      setError("Add a prompt to each step.");
      return;
    }
    try {
      await saveWorkflow({ ...editing, name: editing.name.trim() });
      setEditing(null);
      toast.success("Workflow draft saved. No engine was run.");
    } catch {
      setError("Could not save workflow.");
    }
  }
  return (
    <>
      <PageHeading
        title="Workflow Studio"
        description="Connect your ideas into a creative sequence."
        action={
          <Button onClick={create}>
            <Plus />
            New workflow
          </Button>
        }
      />
      <div className="engine-notice max-w-2xl">
        <GitBranch />
        <span>
          Workflow drafts only. Execution awaits your AI engine.
        </span>
      </div>
      {workflows.length ? (
        <div className="model-grid">
          {workflows.map((w) => (
            <article className="model-card" key={w.id}>
              <div className="provider-mark">
                <GitBranch size={17} />
              </div>
              <h3>{w.name}</h3>
              <p>{w.steps.length} steps · Draft workflow</p>
              <div className="model-card-foot">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Edit ${w.name}`}
                  onClick={() => {
                    setEditing(w);
                    setError("");
                  }}
                >
                  Edit workflow
                </Button>
                <div>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Export workflow"
                    aria-label={`Export ${w.name}`}
                    onClick={() => downloadJSON(w, `${w.name}.json`)}
                  >
                    <Download />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete workflow"
                    aria-label={`Delete ${w.name}`}
                    onClick={() => setDeleteId(w.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <GitBranch />
          <h3>A great idea rarely stops at one step</h3>
          <p>Create your first workflow draft.</p>
          <Button variant="outline" onClick={create}>
            <Plus />
            New workflow
          </Button>
        </div>
      )}
      {editing && (
        <Modal
          title={workflows.some((w) => w.id === editing.id) ? "Edit workflow" : "New workflow"}
          onClose={() => setEditing(null)}
        >
          <div className="field">
            <label htmlFor="workflow-name">Workflow name</label>
            <input
              id="workflow-name"
              className="form-input"
              placeholder="My creative sequence"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
          </div>
          {editing.steps.map((s, i) => (
            <fieldset className="workflow-step" key={i} aria-label={`Workflow step ${i + 1}`}>
              <div className="workflow-step-header">
                <span>Step {i + 1}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={editing.steps.length === 1}
                  title="Remove step"
                  aria-label={`Remove step ${i + 1}`}
                  onClick={() =>
                    setEditing({
                      ...editing,
                      steps: editing.steps.filter((_, index) => index !== i),
                    })
                  }
                >
                  <Trash2 />
                </Button>
              </div>
              <div className="field">
                <label htmlFor={`step-model-${i}`}>Model</label>
                <select
                  id={`step-model-${i}`}
                  className="form-input"
                  value={s.modelId}
                  onChange={(e) => updateStep(i, "modelId", e.target.value)}
                >
                  {catalog.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} · {m.category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor={`step-prompt-${i}`}>Prompt</label>
                <textarea
                  id={`step-prompt-${i}`}
                  className="form-input"
                  value={s.prompt}
                  onChange={(e) => updateStep(i, "prompt", e.target.value)}
                />
              </div>
              {i < editing.steps.length - 1 && (
                <ArrowDown aria-hidden="true" className="mx-auto text-muted-foreground" size={16} />
              )}
            </fieldset>
          ))}
          <Button
            variant="outline"
            className="w-full"
            onClick={() =>
              setEditing({
                ...editing,
                steps: [...editing.steps, { modelId: catalog[0]?.id || "", prompt: "" }],
              })
            }
          >
            <Plus />
            Add step
          </Button>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <Button className="w-full mt-5" onClick={save}>
            <Save />
            Save workflow draft
          </Button>
        </Modal>
      )}
      {deleteId && (
        <Modal title="Delete workflow?" onClose={() => setDeleteId("")}>
          <p className="subtle mb-5">This removes the workflow from your current workspace.</p>
          <Button
            variant="destructive"
            onClick={async () => {
              try { await remove("workflows", deleteId); setDeleteId(""); }
              catch { toast.error("Could not remove workflow."); }
            }}
          >
            <Trash2 />
            Delete workflow
          </Button>
        </Modal>
      )}
    </>
  );
}
