import { createFileRoute } from "@tanstack/react-router";
import { ModelLibrary } from "@/components/studio/libraries";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/models")({
  head: () =>
    studioHead(
      "Model Library",
      "Browse original image, video, editing, and audio models and their supported controls.",
    ),
  component: ModelLibrary,
});
