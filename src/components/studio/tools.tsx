import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  AudioLines,
  Bot,
  Box,
  Clapperboard,
  Film,
  GitBranch,
  Image,
  Layers,
  Megaphone,
  Mic,
  Move,
  Scissors,
  Shapes,
  Sparkles,
  Terminal,
  UserRound,
  WandSparkles,
} from "lucide-react";
import { PageHeading } from "./shell";
export const allTools = [
  {
    id: "image",
    title: "Image Studio",
    description: "Text-to-image generation settings.",
    icon: Image,
  },
  {
    id: "video",
    title: "Text to Video",
    description: "Direct scenes from your words.",
    icon: Film,
  },
  {
    id: "image-to-video",
    title: "Image to Video",
    description: "Animate an image reference.",
    icon: Move,
  },
  {
    id: "edit",
    title: "AI Image Editing",
    description: "Transform, upscale and retouch.",
    icon: WandSparkles,
  },
  {
    id: "video-edit",
    title: "Video Editing",
    description: "Video-to-video and enhancement.",
    icon: Film,
  },
  {
    id: "cinema",
    title: "Cinema Studio",
    description: "Camera, lens and visual direction.",
    icon: Clapperboard,
  },
  { id: "audio", title: "Audio Studio", description: "Speech, music and sound.", icon: AudioLines },
  {
    id: "lip-sync",
    title: "Lip Sync",
    description: "Match a voice to a face or video.",
    icon: Mic,
  },
  {
    id: "motion",
    title: "Motion Control",
    description: "Reference motion and object swaps.",
    icon: Move,
  },
  {
    id: "recast",
    title: "Recast Studio",
    description: "Change the subject in your footage.",
    icon: UserRound,
  },
  {
    id: "clipping",
    title: "AI Clipping",
    description: "Prepare highlights from a video.",
    icon: Scissors,
  },
  {
    id: "vibe-motion",
    title: "Vibe Motion",
    description: "Motion graphics and editing drafts.",
    icon: Shapes,
  },
  {
    id: "marketing",
    title: "Marketing Studio",
    description: "Product and avatar video direction.",
    icon: Megaphone,
  },
  {
    id: "influencer",
    title: "AI Influencer",
    description: "Character and appearance presets.",
    icon: Sparkles,
  },
  {
    id: "layers",
    title: "Layers Studio",
    description: "Annotate and adjust source images.",
    icon: Layers,
  },
  { id: "agents", title: "AI Agents", description: "Prepare an agent configuration.", icon: Bot },
  {
    id: "design-agent",
    title: "Design Agent",
    description: "Draft a design conversation.",
    icon: WandSparkles,
  },
];
export function ToolLibrary() {
  return (
    <>
      <PageHeading
        title="Your creative toolkit"
        description="Every source-supported direction, in one independent workspace."
      />
      <div className="model-grid">
        {allTools.map((t) => (
          <Link to="/studio/$tool" params={{ tool: t.id }} key={t.id} className="model-card">
            <div className="flex justify-between items-center">
              <div className="provider-mark">
                <t.icon size={18} />
              </div>
              <ArrowUpRight size={16} className="text-muted-foreground" />
            </div>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <span className="badge">
              {t.id === "layers"
                ? "Local editing + engine draft"
                : "Draft workspace · Engine offline"}
            </span>
          </Link>
        ))}
        <Link to="/workflows" className="model-card">
          <div className="provider-mark">
            <GitBranch size={18} />
          </div>
          <h3>Workflow Studio</h3>
          <p>Compose, save and export creative sequences.</p>
          <span className="badge">Local workflow drafts</span>
        </Link>
        <Link to="/apps" className="model-card">
          <div className="provider-mark">
            <Box size={18} />
          </div>
          <h3>App Templates</h3>
          <p>The original repository’s open-source templates.</p>
          <span className="badge">Reference templates</span>
        </Link>
        <Link to="/connections" className="model-card">
          <div className="provider-mark">
            <Terminal size={18} />
          </div>
          <h3>MCP & CLI</h3>
          <p>Review the future connection boundary.</p>
          <span className="badge">Integration deferred</span>
        </Link>
      </div>
    </>
  );
}
