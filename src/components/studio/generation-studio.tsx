import { useEffect, useState, useRef } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Image,
  Info,
  Plus,
  Save,
  Upload,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
import { catalog, categories, defaultInputs, modelsFor, validateDraft } from "@/lib/studio/catalog";
import { downloadJSON } from "@/lib/studio/storage";
import { ExtraFields } from "./model-fields";
import { AssetPreview } from "./asset-preview";
import { Modal } from "./modal";
import { InfluencerControls } from "./influencer-controls";
import { Link } from "@tanstack/react-router";
import { useAccount } from "./account-context";
export function GenerationStudio({
  tool,
  initialModel,
  initialDraft,
}: {
  tool: string;
  initialModel?: string;
  initialDraft?: string;
}) {
  const { user } = useAccount();
  const category = tool === "cinema" || tool === "influencer" ? "image" : tool;
  const models = modelsFor(category);
  const [modelId, setModelId] = useState(initialModel || models[0]?.id || "");
  const model = models.find((m) => m.id === modelId) || models[0];
  const [inputs, setInputs] = useState<Record<string, unknown>>({}),
    [error, setError] = useState(""),
    [advanced, setAdvanced] = useState(false),
    [selectedAsset, setSelectedAsset] = useState(""),
    [showAssets, setShowAssets] = useState(false),
    [saved, setSaved] = useState(false);
  const { assets, drafts, upload, saveDraft } = useWorkspace();
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const next = modelsFor(category).find((m) => m.id === initialModel) || modelsFor(category)[0];
    if (next) {
      setModelId(next.id);
      setInputs(defaultInputs(next));
    }
    setError("");
    setSaved(false);
  }, [category, initialModel]);
  useEffect(() => {
    if (initialDraft) {
      const draft = drafts.find((d) => d.id === initialDraft);
      if (draft) {
        setModelId(draft.modelId);
        setInputs(draft.inputs);
      }
    }
  }, [initialDraft, drafts]);
  function chooseModel(id: string) {
    const m = models.find((m) => m.id === id);
    if (!m) return;
    setModelId(id);
    setInputs({ ...defaultInputs(m), prompt: inputs["prompt"] || "" });
    setSaved(false);
    setError("");
  }
  function setInput(key: string, value: unknown) {
    setInputs((old) => ({ ...old, [key]: value }));
    setSaved(false);
  }
  async function save() {
    if (!model) return;
    const validation = validateDraft(model, inputs);
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    try {
      await saveDraft({
        id: crypto.randomUUID(),
        modelId: model.id,
        category: tool,
        prompt: String(inputs["prompt"] || inputs["edit_prompt"] || inputs["system_prompt"] || ""),
        inputs: { ...inputs, ...(selectedAsset ? { reference_asset_id: selectedAsset } : {}) },
        createdAt: new Date().toISOString(),
        status: "draft",
      });
      setSaved(true);
      toast.success(`Draft saved ${user ? "privately in Lovable Cloud" : "in this browser"}. No generation was started.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save draft.");
    }
  }
  if (!model)
    return (
      <>
        <PageHeading
          title="Studio unavailable"
          description="This tool has no matching source models."
        />
      </>
    );
  const title =
    tool === "cinema"
      ? "Cinema Studio"
      : tool === "influencer"
        ? "AI Influencer"
        : tool === "marketing"
          ? "Marketing Studio"
          : categories.find((c) => c.id === tool)?.name || model.name;
  const asset = assets.find((a) => a.id === selectedAsset);
  return (
    <>
      <PageHeading
        title={title}
        description={
          categories.find((c) => c.id === tool)?.description ||
          "Shape your next creative direction."
        }
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setInputs(defaultInputs(model));
              setSelectedAsset("");
              setError("");
              setSaved(false);
            }}
          >
            <Plus />
            New draft
          </Button>
        }
      />
      <div className="workspace-grid">
        <section className="control-panel">
          <div className="field">
            <label htmlFor="studio-model">Model</label>
            <select
              id="studio-model"
              className="form-input"
              value={model.id}
              onChange={(e) => chooseModel(e.target.value)}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <div className="model-pill">
              <span>{model.provider}</span>
              <span>{models.length} source models</span>
            </div>
          </div>
          {tool === "video" && (
            <div className="segmented" role="group" aria-label="Video mode">
              <span className="text-xs p-2 text-center" aria-current="page">Text to video</span>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/studio/$tool" params={{ tool: "image-to-video" }}>
                  Image to video
                </Link>
              </Button>
            </div>
          )}
          {true && (
            <div className="field">
              <span className="field-label">Reference media</span>
              <div
                className="dropzone"
                role="button"
                tabIndex={0}
                aria-label="Upload reference media"
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileRef.current?.click();
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={async (e) => {
                  e.preventDefault();
                  try {
                    await upload(Array.from(e.dataTransfer.files));
                  } catch {
                    toast.error("Could not save reference media.");
                  }
                }}
              >
                <Upload />
                {asset ? (
                  <p>{asset.name}</p>
                ) : (
                  <>
                    <p>Drop an image, video, or audio file</p>
                    <small>{user ? "Saved privately" : "Saved locally"} · never sent to a provider</small>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                hidden
                aria-label="Choose reference media"
                accept="image/*,video/*,audio/*"
                onChange={async (e) => {
                  if (e.target.files) {
                    try {
                      await upload(Array.from(e.target.files));
                    } catch {
                      toast.error("Could not save reference media.");
                    }
                  }
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full"
                onClick={() => setShowAssets(true)}
              >
                Choose from your assets
              </Button>
            </div>
          )}
          {model.inputs["prompt"] && (
            <div className="field">
              <label htmlFor="prompt">Prompt{model.required.includes("prompt") ? " *" : ""}</label>
              <textarea
                id="prompt"
                className="form-input"
                placeholder="Describe the scene you imagine…"
                value={String(inputs["prompt"] || "")}
                onChange={(e) => setInput("prompt", e.target.value)}
              />
              <div className="field-note flex justify-between">
                <span>Make every detail count.</span>
                <span>{String(inputs["prompt"] || "").length} characters</span>
              </div>
            </div>
          )}
          {tool === "cinema" && (
            <CinemaControls
              onAppend={(text) =>
                setInput(
                  "prompt",
                  `${inputs["prompt"] || ""}${inputs["prompt"] ? ", " : ""}${text}`,
                )
              }
            />
          )}
          {tool === "influencer" && (
            <InfluencerControls
              onAppend={(text) =>
                setInput(
                  "prompt",
                  `${inputs["prompt"] || ""}${inputs["prompt"] ? ", " : ""}${text}`,
                )
              }
            />
          )}
          <ExtraFields model={model} inputs={inputs} setInput={setInput} advanced={advanced} />
          <Button
            variant="ghost"
            size="sm"
            className="w-full mb-3"
            aria-expanded={advanced}
            onClick={() => setAdvanced(!advanced)}
          >
            <ChevronDown />
            {advanced ? "Hide" : "Show"} all model settings
          </Button>
          <div className="engine-notice">
            <Info />
            <span>
              AI engine not connected. Save a draft or export your settings; no generation will be
              started.
            </span>
          </div>
          {error && (
            <p id="studio-error" role="alert" className="error-message">
              {error}
            </p>
          )}
          <Button className="w-full" onClick={save}>
            {saved ? <Check /> : <Save />}
            {saved ? "Draft saved" : "Save creation draft"}
          </Button>
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() =>
              downloadJSON(
                { model: model.id, endpoint: model.endpoint, inputs, engine: "not-connected" },
                `${tool}-draft.json`,
              )
            }
          >
            <Download />
            Export settings
          </Button>
        </section>
        <section className="preview-panel">
          <div className="preview-header">
            <span>Preview workspace</span>
            <span className="badge" role="status">{asset ? "Reference media" : "No output yet"}</span>
          </div>
          <div className="preview-area">
            {asset ? (
              <AssetPreview asset={asset} controls />
            ) : (
              <div className="preview-empty">
                <Image />
                <h3>Your next creation starts here</h3>
                <p>Generated media will appear here when an AI engine is connected.</p>
              </div>
            )}
          </div>
          <div className="preview-bottom">
            <span>
              {asset
                ? "Your uploaded reference · not a generation result"
                : "No generations · No API charges"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              title="Copy prompt"
              aria-label="Copy prompt"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(String(inputs["prompt"] || ""));
                  toast.success("Prompt copied.");
                } catch {
                  toast.error("Clipboard access is unavailable.");
                }
              }}
            >
              <Copy />
            </Button>
          </div>
        </section>
      </div>
      {showAssets && (
        <Modal title="Choose a reference asset" onClose={() => setShowAssets(false)}>
          {assets.length ? (
            <div className="asset-grid">
              {assets.map((a) => (
                <Button
                  key={a.id}
                  variant="outline"
                  className="h-auto p-3 flex-col"
                  aria-label={`Use ${a.name} as reference`}
                  aria-pressed={selectedAsset === a.id}
                  onClick={() => {
                    setSelectedAsset(a.id);
                    setSaved(false);
                    setShowAssets(false);
                  }}
                >
                  <span className="text-xs truncate max-w-full">{a.name}</span>
                </Button>
              ))}
            </div>
          ) : (
            <p className="subtle">No uploaded assets yet. Upload a file to add it here.</p>
          )}
        </Modal>
      )}
    </>
  );
}
function CinemaControls({ onAppend }: { onAppend: (text: string) => void }) {
  const [camera, setCamera] = useState("Full-Frame Cine Digital"),
    [lens, setLens] = useState("Compact Anamorphic"),
    [focal, setFocal] = useState("35"),
    [aperture, setAperture] = useState("f/1.4");
  return (
    <div className="mb-5 border-y border-border py-5">
      <h3 className="text-sm mb-4">Camera direction</h3>
      <div className="field">
        <label htmlFor="camera">Camera</label>
        <select
          id="camera"
          className="form-input"
          value={camera}
          onChange={(e) => setCamera(e.target.value)}
        >
          {[
            "Modular 8K Digital",
            "Full-Frame Cine Digital",
            "Grand Format 70mm Film",
            "Studio Digital S35",
            "Classic 16mm Film",
            "Premium Large Format Digital",
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="lens">Lens</label>
        <select
          id="lens"
          className="form-input"
          value={lens}
          onChange={(e) => setLens(e.target.value)}
        >
          {[
            "Creative Tilt Lens",
            "Compact Anamorphic",
            "Extreme Macro",
            "70s Cinema Prime",
            "Classic Anamorphic",
            "Premium Modern Prime",
            "Warm Cinema Prime",
            "Swirl Bokeh Portrait",
            "Vintage Prime",
            "Halation Diffusion",
            "Clinical Sharp Prime",
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="focal">Focal length</label>
          <select
            id="focal"
            value={focal}
            className="form-input"
            onChange={(e) => setFocal(e.target.value)}
          >
            {["8", "14", "24", "35", "50", "85"].map((v) => (
              <option key={v} value={v}>
                {v}mm
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="aperture">Aperture</label>
          <select
            id="aperture"
            value={aperture}
            className="form-input"
            onChange={(e) => setAperture(e.target.value)}
          >
            {["f/1.4", "f/4", "f/11"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="w-full"
        onClick={() => onAppend(`shot on ${camera}, ${lens}, ${focal}mm, ${aperture}`)}
      >
        <WandSparkles />
        Apply camera direction to prompt
      </Button>
    </div>
  );
}
