import { useState } from "react";
import { ArrowUpRight, Copy, Download, Info, Terminal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeading } from "./shell";
import { downloadJSON } from "@/lib/studio/storage";
import templates from "@/lib/studio/app-templates.json";
export function SourceCoverage() {
  return (
    <>
      <PageHeading
        title="Source Coverage"
        description="What comes from the reference, and what is intentionally deferred."
      />
      <div className="engine-notice">
        <Info />
        <span>
          UI-only stage. No generation services are connected and no generated results are
          simulated.
        </span>
      </div>
      <table className="coverage-table">
        <thead>
          <tr>
            <th>Reference capability</th>
            <th>Dashboard scope</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Image, video, audio and editing", "Model selection, input settings and local drafts"],
            ["Cinema", "Camera, lens, focal length and aperture direction"],
            ["AI Influencer", "Original appearance presets and prompt composition"],
            ["Layers", "Local annotation, filters and export; AI decomposition deferred"],
            ["Workflows", "Local sequence drafts, editing and JSON export"],
            ["History and uploads", "Local draft history and real file management"],
            ["Agents and Design Agent", "Configuration and prompt drafts; chat execution deferred"],
            ["Apps", "Five real source templates; dummy app listings excluded"],
            ["MCP, CLI and local GPU", "Connection/runtime work deferred"],
            [
              "Project Manager, User Settings, Admin Dashboard",
              "Not native standalone source capabilities; not invented",
            ],
          ].map(([a, b]) => (
            <tr key={a}>
              <td>{a}</td>
              <td className="text-muted-foreground">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="settings-section">
        <h2>Reference and license</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Based on Anil-matcha/Open-Generative-AI. MIT attribution is preserved in the source. Model
          catalog metadata is a reference snapshot, not a promise of live availability or cost.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <a
            href="https://github.com/Anil-matcha/Open-Generative-AI"
            target="_blank"
            rel="noreferrer"
          >
            View reference repository
            <ArrowUpRight />
          </a>
        </Button>
      </section>
    </>
  );
}
export function AppTemplates() {
  return (
    <>
      <PageHeading
        title="App Templates"
        description="The original source’s five open-source app templates."
      />
      <div className="model-grid">
        {templates.map((t) => (
          <article className="model-card" key={t.name}>
            <div className="provider-mark">{t.name.slice(0, 1)}</div>
            <h3>{t.name}</h3>
            <p>
              External open-source reference template. Not installed or connected to this workspace.
            </p>
            <Button asChild size="sm" variant="outline" className="mt-5">
              <a href={t.repo} target="_blank" rel="noreferrer">
                View source
                <ArrowUpRight />
              </a>
            </Button>
          </article>
        ))}
      </div>
    </>
  );
}
export function ConnectionOverview() {
  const [tab, setTab] = useState("mcp");
  const config = {
    workspace: "Independent AI Studio",
    connection: tab,
    status: "not-configured",
    engines: [],
    credentials: [],
  };
  return (
    <>
      <PageHeading
        title="MCP & CLI"
        description="A separate connection boundary for a future integration stage."
      />
      <div className="segmented max-w-xs" role="group" aria-label="Connection type">
        <Button variant={tab === "mcp" ? "secondary" : "ghost"} aria-pressed={tab === "mcp"} onClick={() => setTab("mcp")}>
          MCP
        </Button>
        <Button variant={tab === "cli" ? "secondary" : "ghost"} aria-pressed={tab === "cli"} onClick={() => setTab("cli")}>
          CLI
        </Button>
      </div>
      <section className="settings-section">
        <Terminal className="text-muted-foreground mb-4" />
        <h2>{tab === "mcp" ? "MCP server" : "Command-line access"}</h2>
        <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
          Not configured. No endpoint, external tool, credential, or generation engine is connected
          at this UI-only stage.
        </p>
        <Button
          variant="outline"
          onClick={() => downloadJSON(config, `${tab}-connection-status.json`)}
        >
          <Download />
          Export connection status
        </Button>
      </section>
    </>
  );
}
