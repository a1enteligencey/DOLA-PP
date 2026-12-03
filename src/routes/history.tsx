import { createFileRoute } from "@tanstack/react-router";
import { HistoryLibrary } from "@/components/studio/libraries";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/history")({
  head: () =>
    studioHead(
      "Generation History",
      "Review, reopen, export, and manage your saved studio drafts.",
    ),
  component: HistoryLibrary,
});
