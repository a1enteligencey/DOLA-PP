import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceSettings } from "@/components/studio/settings";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/settings")({
  head: () =>
    studioHead(
      "Workspace Settings",
      "Manage local workspace preferences and export your independent studio records.",
    ),
  component: WorkspaceSettings,
});
