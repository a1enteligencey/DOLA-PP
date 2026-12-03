# UI-only dashboard verification

## Scope

The later dashboard brief supersedes the initial full production migration. No provider integration, paid API dependency, payment gateway, purchased credits, GPU provisioning, or Software Vala integration was implemented. Cloud was enabled before this clarification; it is not used by dashboard actions. This is a local UI workspace, not a verified commercial AI generation product.

## Source analysis

The complete public reference was downloaded and inspected without executing its package/lifecycle scripts. Detected Next.js/React web UI, reusable studio package, Electron local inference and Wan2GP runtime, MuAPI request/poll/upload adapters, provider-backed workflows and agents, source model catalogs, MIT license and source tests. The manifest found no application database schema or bundled record/user export.

656 original catalog entries matched published API paths during inspection: 91 image, 124 text-to-video, 93 image-edit, 207 image-to-video, 90 video-edit, 17 lip-sync, 3 recast, 4 motion and 27 audio. No API connection is needed to browse this snapshot. Special draft forms use fields from the original source call sites. Influencer presets and the five genuine source app templates were extracted; `dummyAppsData` was deliberately excluded.

## Automated and browser results

- Five Vitest tests passed: root route matching, source model catalog coverage, required-prompt validation, source clipping bounds, and absence of invented administrative/project models.
- All 28 page paths rendered with a heading, without not-found errors or desktop horizontal overflow: `/`, models, assets, uploads, history, workflows, settings, coverage, tools, apps, connections and 17 studio views.
- Created a real image draft, validated an empty prompt, saved it, read it in History, reopened its original prompt and settings.
- Uploaded a real PNG into IndexedDB, reloaded the page, previewed it in a modal, closed it with Escape, and deleted it through a confirmation dialog.
- Selected the uploaded image in Layers, used the annotation brush and downloaded a PNG export.
- Created a two-step workflow, saved it, reloaded and read it back.
- Searched model names, opened details and closed the dialog.
- Saved a workspace preference and verified it after reload.
- Exercised advanced settings and draft validation in 15 additional source-supported studio screens, including cinema prompt composition and character preset composition.
- Checked seven representative routes at 390×844 and desktop routes at 1440×1000. Verified mobile navigation closes and has no horizontal overflow; viewed settled screenshots.
- Observed zero browser page errors and zero requests to MuAPI or a connector gateway during the central workflow run.
- Latest harness build/typecheck entries were successful.

## What this does not verify

No real AI image, video, audio, clipping, motion graphics, layer decomposition, regional inpainting, agent chat, design-agent reasoning, provider workflow execution, local GPU inference, MCP/CLI calls, authentication, cross-user Cloud data access, production cutover or commercial billing was tested. These are deferred or outside the latest brief. Layers implements local annotation/filter/export, not complete parity with the source's advanced editor. Workflow drafts are local linear sequences, not the provider's executable graph/node schema system. Every catalog variant and all possible input combinations were not individually exercised; model controls are generated from source metadata.

## Data and API notes

There is no application generation API at this stage. UI draft exports contain model IDs, reference endpoint names and settings only; they do not contain credentials or claim a request was submitted. IndexedDB assets include file bytes; workspace record export omits bytes and requires separate media downloads. Clearing browser data deletes local records. No existing source-account history or user records were imported.
