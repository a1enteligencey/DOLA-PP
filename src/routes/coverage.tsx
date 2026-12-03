import { createFileRoute } from "@tanstack/react-router";
import { SourceCoverage } from "@/components/studio/coverage";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/coverage")({
  head: () =>
    studioHead(
      "Source Coverage",
      "Review original repository capability coverage, licensing, and intentionally deferred integrations.",
    ),
  component: SourceCoverage,
});
