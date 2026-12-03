import { createFileRoute } from "@tanstack/react-router";
import { WorkflowStudio } from "@/components/studio/workflows";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/workflows")({
  head: () =>
    studioHead(
      "Workflow Studio",
      "Build and export local creative workflow drafts with original model choices.",
    ),
  component: WorkflowStudio,
});
