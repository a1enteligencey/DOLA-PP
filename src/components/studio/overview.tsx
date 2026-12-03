import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Film,
  FolderOpen,
  GitBranch,
  History,
  Image,
  Move,
  Plus,
  Upload,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { useWorkspace } from "./workspace-context";
import { catalog, modelsFor } from "@/lib/studio/catalog";
import referenceOne from "@/assets/reference-one.asset.json";
import referenceThree from "@/assets/reference-three.asset.json";
export function Overview() {
  const { assets, drafts, workflows } = useWorkspace();
  return (
    <>
      <PageHeading
        title="Your creative workspace"
        description="A new perspective. A new possibility. Make it yours."
        action={
          <Button asChild>
            <Link to="/studio/$tool" params={{ tool: "image" }}>
              <Plus />
              New creation
            </Link>
          </Button>
        }
      />
      <div className="stats">
        {[
          {
            title: "Saved drafts",
            value: drafts.length,
            note: "Ready for your next idea",
            icon: Image,
          },
          {
            title: "Your assets",
            value: assets.length,
            note: "In your local workspace",
            icon: FolderOpen,
          },
          {
            title: "Workflows",
            value: workflows.length,
            note: "Your creative sequences",
            icon: GitBranch,
          },
          {
            title: "Models in library",
            value: catalog.length,
            note: "From the reference repository",
            icon: Cpu,
          },
        ].map((s) => (
          <div className="stat" key={s.title}>
            <div className="stat-title">
              {s.title}
              <s.icon />
            </div>
            <div className="stat-value">{s.value.toLocaleString()}</div>
            <div className="stat-note">{s.note}</div>
          </div>
        ))}
      </div>
      <div className="section-heading">
        <h2 className="section-title">What will you create?</h2>
        <Button asChild variant="ghost" size="sm">
          <Link to="/tools">
            Explore all tools
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="studio-grid">
        {[
          {
            id: "image",
            title: "Image Studio",
            description: "From a thought to a thousand pixels.",
            image: referenceOne.url,
            icon: Image,
          },
          {
            id: "video",
            title: "Video Studio",
            description: "Stories worth bringing to life.",
            image: referenceThree.url,
            icon: Film,
          },
          {
            id: "edit",
            title: "AI Editing",
            description: "A new take on something you love.",
            image: referenceThree.url,
            icon: WandSparkles,
          },
        ].map((s) => (
          <Link to="/studio/$tool" params={{ tool: s.id }} key={s.id} className="studio-card">
            <div className="studio-card-media">
              <img
                src={s.image}
                alt={
                  s.id === "image"
                    ? "Dew drops on a green leaf, original catalog inspiration"
                    : "Hot air balloons above a green valley, original catalog inspiration"
                }
              />
              <span className="reference-label">Reference inspiration</span>
            </div>
            <div className="studio-card-body">
              <div className="studio-card-title">
                {s.title}
                <ArrowUpRight />
              </div>
              <p>{s.description}</p>
              <div className="studio-card-footer">
                <span>
                  <s.icon size={13} />
                  {modelsFor(s.id).length} models
                </span>
                <span>
                  Open studio
                  <ArrowRight size={12} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="section-heading">
        <h2 className="section-title">Keep your ideas moving</h2>
      </div>
      <div className="quick-row">
        <Link to="/studio/$tool" params={{ tool: "image-to-video" }} className="quick-item">
          <Move />
          <span>Image to Video</span>
          <ArrowUpRight className="arrow" />
        </Link>
        <Link to="/workflows" className="quick-item">
          <GitBranch />
          <span>Build a workflow</span>
          <ArrowUpRight className="arrow" />
        </Link>
        <Link to="/uploads" className="quick-item">
          <Upload />
          <span>Upload an asset</span>
          <ArrowUpRight className="arrow" />
        </Link>
        <Link to="/models" className="quick-item">
          <Cpu />
          <span>Find your model</span>
          <ArrowUpRight className="arrow" />
        </Link>
      </div>
      <div className="section-heading">
        <h2 className="section-title">Recent drafts</h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/history">
            View history
            <ArrowRight />
          </Link>
        </Button>
      </div>
      {drafts.length ? (
        drafts.slice(0, 3).map((d) => (
          <div className="history-item" key={d.id}>
            <div>
              <h3>{catalog.find((m) => m.id === d.modelId)?.name || d.modelId}</h3>
              <p>{d.prompt || "Media transformation draft"}</p>
            </div>
            <span className="badge">Draft · Not generated</span>
          </div>
        ))
      ) : (
        <div className="empty-state">
          <History />
          <h3>A fresh canvas awaits</h3>
          <p>Your saved creation drafts will appear here.</p>
          <Button variant="outline" size="sm" asChild>
            <Link to="/studio/$tool" params={{ tool: "image" }}>
              Create your first draft
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
