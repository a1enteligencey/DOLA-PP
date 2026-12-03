import { createFileRoute } from "@tanstack/react-router";
import { ToolLibrary } from "@/components/studio/tools";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/tools")({
  head: () =>
    studioHead(
      "Creative Toolkit",
      "Browse all source-supported image, video, audio, cinema, editing, and creative tools.",
    ),
  component: ToolLibrary,
});
