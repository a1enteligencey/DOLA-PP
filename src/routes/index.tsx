import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/studio/overview";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/")({
  head: () =>
    studioHead(
      "Creative Workspace",
      "Your independent dashboard for image, video, editing, creative drafts, and workflows.",
    ),
  component: Overview,
});
