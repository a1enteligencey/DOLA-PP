import { createFileRoute } from "@tanstack/react-router";
import { ConnectionOverview } from "@/components/studio/coverage";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/connections")({
  head: () =>
    studioHead(
      "MCP and CLI",
      "Review intentionally deferred external connection configuration for this independent studio.",
    ),
  component: ConnectionOverview,
});
