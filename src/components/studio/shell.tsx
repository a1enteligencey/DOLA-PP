import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowUpRight,
  AudioLines,
  Box,
  ChevronRight,
  Clapperboard,
  Cpu,
  Film,
  FolderOpen,
  GitBranch,
  History,
  Image,
  Layers,
  LayoutDashboard,
  Menu,
  Mic,
  Move,
  Scissors,
  Settings2,
  Sparkles,
  Upload,
  WandSparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories } from "@/lib/studio/catalog";
const tools = [
  { id: "image", name: "Image Studio", icon: Image },
  { id: "video", name: "Video Studio", icon: Film },
  { id: "image-to-video", name: "Image to Video", icon: Move },
  { id: "edit", name: "AI Editing", icon: WandSparkles },
  { id: "cinema", name: "Cinema Studio", icon: Clapperboard },
  { id: "audio", name: "Audio Studio", icon: AudioLines },
];
export function StudioShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const title =
    pathname === "/"
      ? "Overview"
      : pathname.startsWith("/studio/")
        ? categories.find((c) => c.id === pathname.split("/")[2])?.name ||
          pathname.split("/")[2]?.replaceAll("-", " ") ||
          "Studio"
        : pathname.slice(1).replaceAll("-", " ");
  return (
    <div className="studio-shell">
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-symbol">
            <Sparkles size={29} />
          </span>
          <span>
            Independent<small>AI STUDIO</small>
          </span>
        </Link>
        <Link
          to="/"
          className="nav-link"
          data-active={pathname === "/"}
          onClick={() => setOpen(false)}
        >
          <LayoutDashboard />
          Overview
        </Link>
        <div className="nav-group">Create</div>
        {tools.map((t) => (
          <Link
            key={t.id}
            to="/studio/$tool"
            params={{ tool: t.id }}
            className="nav-link"
            data-active={pathname === `/studio/${t.id}`}
            onClick={() => setOpen(false)}
          >
            <t.icon />
            {t.name}
          </Link>
        ))}
        <Link
          to="/tools"
          className="nav-link"
          data-active={pathname === "/tools"}
          onClick={() => setOpen(false)}
        >
          <Layers />
          All tools
          <ChevronRight className="ml-auto" />
        </Link>
        <Link
          to="/workflows"
          className="nav-link"
          data-active={pathname === "/workflows"}
          onClick={() => setOpen(false)}
        >
          <GitBranch />
          Workflows
        </Link>
        <div className="nav-group">Workspace</div>
        {[
          { to: "/models", name: "Model Library", icon: Cpu },
          { to: "/assets", name: "Asset Library", icon: FolderOpen },
          { to: "/uploads", name: "Uploads", icon: Upload },
          { to: "/history", name: "History", icon: History },
        ].map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className="nav-link"
            data-active={pathname === t.to}
            onClick={() => setOpen(false)}
          >
            <t.icon />
            {t.name}
          </Link>
        ))}
        <div className="sidebar-foot">
          <Link
            to="/settings"
            className="nav-link"
            data-active={pathname === "/settings"}
            onClick={() => setOpen(false)}
          >
            <Settings2 />
            Settings
          </Link>
          <Link to="/coverage" className="nav-link" onClick={() => setOpen(false)}>
            <Box />
            Source coverage
            <ArrowUpRight className="ml-auto" />
          </Link>
          <div className="local-label">
            <span className="status-dot" />
            Independent workspace
          </div>
        </div>
      </aside>
      <main className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong className="capitalize">{title}</strong>
          </div>
          <div className="topbar-right">
            <span className="mode-tag">UI workspace · Engine offline</span>
            <Link to="/settings" aria-label="Workspace settings" className="avatar">
              IS
            </Link>
          </div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">Independent AI Studio</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
