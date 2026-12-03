# Independent AI Studio

Standalone UI-only creative workspace based on [Open Generative AI](https://github.com/Anil-matcha/Open-Generative-AI). No connection to Software Vala, external AI providers, payments, or GPU services.

## Current scope

- Overview and 656 source-derived model entries across image, video, image editing, image-to-video, video editing, audio, lip sync, recast and motion control.
- Cinema camera/lens direction, original influencer appearance presets, clipping/motion-graphics/marketing/agent draft forms.
- Real local media uploads, previews, downloads and deletion; local draft history and editable workflow sequences.
- Layers workspace with local color adjustments, brush annotations, zoom and PNG export. AI decomposition, regional inpainting, upscaling and source-level advanced layer operations are not implemented at this stage.
- Original app-template references, settings, source coverage and explicit offline MCP/CLI status.

**No generation occurs.** Saving a draft is not submitting a job. Generated history is empty by design. Agent conversations, provider workflow node execution and templates, AI results, MCP/CLI connections, local model installation, API configuration and billing are intentionally deferred.

The standalone source does not implement a native project manager, user-profile settings, or an admin dashboard. These have not been invented. Workspace settings are local browser preferences, not user-account settings.

## Local storage

IndexedDB `independent-studio-workspace` stores `assets` (including Blob bytes), `drafts`, and `workflows`. A workspace name preference is stored locally. Data is device/browser-local, not synced across devices. Clearing browser data removes it. Export workspace JSON for draft records; download original media separately from Assets.

Cloud was provisioned during the initial broader brief, before the dashboard-only clarification. The generated Cloud connection and empty private generation/workflow tables remain unused. This dashboard neither calls their data APIs nor implements account authentication. No provider key was connected.

## Development and deployment

Use Bun with the existing pinned TanStack Start packages:

```sh
bun install
bun run dev
bun run test
bun run build
```

The Lovable preview runs the app automatically. Publish from Lovable when ready; publication is separate from saving source changes. A custom domain and a commercial production launch are not configured. No AI API or GPU cost is incurred by dashboard actions; ordinary hosting/Cloud usage follows workspace billing.

## Source and verification

See `docs/dashboard-verification.md` for tested coverage and limitations. Reference MIT attribution is retained in `src/lib/studio/REFERENCE-LICENSE.txt`. Model availability and reference metadata are a snapshot, not a guarantee of provider pricing or availability. Source dependencies are not copied wholesale; the target retains its existing TanStack/React architecture.
