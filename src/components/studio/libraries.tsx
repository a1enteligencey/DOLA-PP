import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Download,
  FolderOpen,
  History,
  Info,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { catalog, categories } from "@/lib/studio/catalog";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
import { AssetPreview, downloadAsset } from "./asset-preview";
import { Modal } from "./modal";
import { downloadJSON } from "@/lib/studio/storage";
import type { Asset } from "@/lib/studio/types";
import { useAccount } from "./account-context";
export function ModelLibrary() {
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("all"),
    [limit, setLimit] = useState(24),
    [detail, setDetail] = useState("");
  const models = catalog.filter(
    (m) =>
      (category === "all" || m.category === category) &&
      `${m.name} ${m.provider}`.toLowerCase().includes(search.toLowerCase()),
  );
  const model = catalog.find((m) => m.id === detail);
  return (
    <>
      <PageHeading
        title="Model Library"
        description={`${catalog.length} original models. Find the right starting point.`}
      />
      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input
            className="form-input"
            aria-label="Search models"
            placeholder="Search models or providers…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setLimit(24);
            }}
          />
        </div>
        <select
          aria-label="Model category"
          className="form-input w-auto"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setLimit(24);
          }}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option value={c.id} key={c.id}>
              {c.short}
            </option>
          ))}
        </select>
        <span className="subtle self-center" role="status" aria-live="polite">{models.length} models</span>
      </div>
      <div className="model-grid">
        {models.slice(0, limit).map((m) => (
          <article className="model-card" key={m.id}>
            <div className="flex justify-between items-center">
              <div className="provider-mark">{m.name.slice(0, 1)}</div>
              <span className="badge">{categories.find((c) => c.id === m.category)?.short}</span>
            </div>
            <h3>{m.name}</h3>
            <span className="subtle">{m.provider}</span>
            <p>
              {m.description ||
                `${m.name} ${categories.find((c) => c.id === m.category)?.short.toLowerCase()} model from the reference catalog.`}
            </p>
            <div className="model-card-foot">
              <Button variant="ghost" size="sm" aria-label={`View ${m.name} details`} onClick={() => setDetail(m.id)}>
                <Info />
                Details
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link to="/studio/$tool" params={{ tool: m.category }} search={{ model: m.id }} aria-label={`Use ${m.name}`}>
                  Use model
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!models.length && <div className="empty-state">No models match your search.</div>}
      {models.length > limit && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setLimit(limit + 24)}>
            Load more models
          </Button>
        </div>
      )}
      {model && (
        <Modal title={model.name} onClose={() => setDetail("")}>
          <p className="subtle mb-4">
            {model.provider} · {model.category}
          </p>
          <p className="text-xs leading-relaxed">{model.description}</p>
          <h3 className="text-sm mt-6 mb-3">Supported inputs</h3>
          <div className="flex flex-wrap gap-2">
            {Object.keys(model.inputs).map((k) => (
              <span className="badge" key={k}>
                {k.replaceAll("_", " ")}
                {model.required.includes(k) ? " *" : ""}
              </span>
            ))}
          </div>
          <p className="field-note mt-5">
            Catalog information only. No engine is connected; no pricing or availability is
            guaranteed.
          </p>
        </Modal>
      )}
    </>
  );
}
export function AssetLibrary({ uploadMode = false }: { uploadMode?: boolean }) {
  const { user } = useAccount();
  const { assets, upload, remove } = useWorkspace();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [selected, setSelected] = useState<Asset | null>(null),
    [deleteId, setDeleteId] = useState(""),
    [drag, setDrag] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const filtered = assets.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || a.type.startsWith(filter)),
  );
  async function handle(files: File[]) {
    try {
      await upload(files);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload could not be saved.");
    }
  }
  return (
    <>
      <PageHeading
        title={uploadMode ? "Upload Manager" : "Asset Library"}
        description={
          uploadMode
            ? "Your source media, ready for a new direction."
            : "Your images, videos, and audio in one place."
        }
        action={
          <Button onClick={() => ref.current?.click()}>
            <Upload />
            Upload files
          </Button>
        }
      />
      <input
        ref={ref}
        type="file"
        multiple
        accept="image/*,video/*,audio/*"
        hidden
        aria-label="Choose media files"
        onChange={(e) => {
          if (e.target.files) handle(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
      {uploadMode && (
        <div
          className={`dropzone mb-7 ${drag ? "border-primary" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Choose files to upload"
          onClick={() => ref.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              ref.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            handle(Array.from(e.dataTransfer.files));
          }}
        >
          <Upload />
          <p>Drop files here, or browse your device</p>
          <small>Images, video, and audio · {user ? "saved privately in Cloud" : "stored only in this browser"}</small>
        </div>
      )}
      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input
            aria-label="Search assets"
            className="form-input"
            placeholder="Search your files…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-input w-auto"
          aria-label="Asset type"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All media</option>
          <option value="image">Images</option>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="asset-grid">
          {filtered.map((a) => (
            <article className="asset-card" key={a.id}>
              <div
                className="asset-media"
                role="button"
                tabIndex={0}
                aria-label={`Preview ${a.name}`}
                onClick={() => setSelected(a)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(a);
                  }
                }}
              >
                <AssetPreview asset={a} />
              </div>
              <div className="asset-info">
                <div className="asset-name" title={a.name}>
                  {a.name}
                </div>
                <div className="asset-actions">
                  <span className="subtle">{(a.size / 1024 / 1024).toFixed(2)} MB</span>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Download ${a.name}`}
                      title="Download"
                      onClick={() => downloadAsset(a)}
                    >
                      <Download />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete ${a.name}`}
                      title="Delete"
                      onClick={() => setDeleteId(a.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FolderOpen />
          <h3>{assets.length ? "No matching files" : "Your asset library starts here"}</h3>
          <p>
            {assets.length
              ? "Try a different search or media type."
              : "Upload reference media to build your collection."}
          </p>
          <Button variant="outline" size="sm" onClick={() => ref.current?.click()}>
            <Plus />
            Add files
          </Button>
        </div>
      )}
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <AssetPreview asset={selected} controls />
          <Button className="mt-5 w-full" variant="outline" onClick={() => downloadAsset(selected)}>
            <Download />
            Download original
          </Button>
        </Modal>
      )}
      {deleteId && (
        <Modal title="Delete this file?" onClose={() => setDeleteId("")}>
          <p className="text-xs text-muted-foreground mb-5">
            This removes the file from your current workspace. Your original file is unchanged.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteId("")}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await remove("assets", deleteId);
                  setDeleteId("");
                  toast.success("File removed from workspace.");
                } catch {
                  toast.error("Could not remove file.");
                }
              }}
            >
              <Trash2 />
              Delete file
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function HistoryLibrary() {
  const { drafts, remove } = useWorkspace();
  const [search, setSearch] = useState(""),
    [tab, setTab] = useState("drafts"),
    [deleteId, setDeleteId] = useState("");
  const filtered = drafts.filter((d) =>
    `${d.prompt} ${d.modelId}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Generation History"
        description="Your saved ideas and creative directions."
        action={
          <Button
            variant="outline"
            onClick={() => downloadJSON(drafts, "independent-studio-drafts.json")}
          >
            <Download />
            Export drafts
          </Button>
        }
      />
      <div className="segmented max-w-sm" role="group" aria-label="History view">
        <Button
          size="sm"
          variant={tab === "drafts" ? "secondary" : "ghost"}
          aria-pressed={tab === "drafts"}
          onClick={() => setTab("drafts")}
        >
          Saved drafts ({drafts.length})
        </Button>
        <Button
          size="sm"
          variant={tab === "generated" ? "secondary" : "ghost"}
          aria-pressed={tab === "generated"}
          onClick={() => setTab("generated")}
        >
          Generated media (0)
        </Button>
      </div>
      {tab === "drafts" ? (
        <>
          <div className="search-box mb-6">
            <Search />
            <input
              className="form-input"
              aria-label="Search drafts"
              placeholder="Search your drafts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {filtered.length ? (
            filtered.map((d) => (
              <div className="history-item" key={d.id}>
                <div>
                  <h3>
                    {catalog.find((m) => m.id === d.modelId)?.name || d.modelId}
                    <span className="badge ml-3">Draft</span>
                  </h3>
                  <p>
                    {d.prompt || "Media transformation"} ·{" "}
                    {new Date(d.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="history-actions">
                  <Button variant="secondary" size="sm" asChild>
                    <Link
                      aria-label={`Open draft for ${catalog.find((m) => m.id === d.modelId)?.name || d.modelId}`}
                      to="/studio/$tool"
                      params={{ tool: d.category }}
                      search={{ draft: d.id, model: d.modelId }}
                    >
                      Open
                      <ArrowRight />
                    </Link>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Export draft"
                    aria-label={`Export draft for ${catalog.find((m) => m.id === d.modelId)?.name || d.modelId}`}
                    onClick={() => downloadJSON(d, `${d.id}.json`)}
                  >
                    <Download />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Delete draft"
                    aria-label={`Delete draft for ${catalog.find((m) => m.id === d.modelId)?.name || d.modelId}`}
                    onClick={() => setDeleteId(d.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <History />
              <h3>No saved drafts yet</h3>
              <p>Save a creation draft in any studio to keep it here.</p>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <History />
          <h3>No generated media</h3>
          <p>AI engine not connected. This workspace has not generated any media.</p>
        </div>
      )}
      {deleteId && (
        <Modal title="Delete draft?" onClose={() => setDeleteId("")}>
          <p className="text-xs text-muted-foreground mb-5">
            This draft will be removed from your current workspace history.
          </p>
          <Button
            variant="destructive"
            onClick={async () => {
              try { await remove("drafts", deleteId); setDeleteId(""); }
              catch { toast.error("Could not remove draft."); }
            }}
          >
            <Trash2 />
            Delete draft
          </Button>
        </Modal>
      )}
    </>
  );
}
