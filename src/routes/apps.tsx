import { createFileRoute } from "@tanstack/react-router";
import { AppTemplates } from "@/components/studio/coverage";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/apps")({
  head: () =>
    studioHead(
      "App Templates",
      "Explore the five real open-source templates included in the reference repository.",
    ),
  component: AppTemplates,
});
