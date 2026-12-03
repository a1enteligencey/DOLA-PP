import { createFileRoute } from "@tanstack/react-router";
import { AssetLibrary } from "@/components/studio/libraries";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/uploads")({
  head: () =>
    studioHead(
      "Upload Manager",
      "Upload and preview reference media in your independent browser workspace.",
    ),
  component: () => <AssetLibrary uploadMode />,
});
