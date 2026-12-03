import { createFileRoute } from "@tanstack/react-router";
import { AssetLibrary } from "@/components/studio/libraries";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/assets")({
  head: () =>
    studioHead("Asset Library", "Manage your local image, video, and audio reference files."),
  component: AssetLibrary,
});
