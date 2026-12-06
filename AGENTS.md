<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Dashboard architecture
- Keep route pages in `src/routes` and shared workspace UI in `src/components/studio`; the root mounts the shared shell and workspace provider so navigation preserves local state.
- At the UI-only stage, store draft records and uploaded media bytes in IndexedDB and never call generation providers; this makes local actions real without simulating AI outputs.
- Use the source-derived catalog and special-workflow definitions for model controls; keep source attribution and exclude source dummy listings to avoid inventing capabilities.
- Keep visual tokens and reusable workspace styles in `src/styles.css`; use the shared Button for interactive commands to retain consistent states.
- Local backups use the versioned `independent-ai-studio-backup` JSON format, validate every record and media byte length before one IndexedDB transaction, and keep existing records unless replacement is chosen; this prevents partial or silent overwrites.
- Studio dialogs use the Radix-based `Modal`; toggles expose `aria-pressed`, navigation exposes `aria-current`, and the shell provides one skip-linked `<main>` for keyboard and screen-reader users.
- Lovable Cloud holds private profiles, studio records and the private `studio-media` bucket scoped by owner ID; MuAPI remains the preserved generation provider and must not be bypassed after the user declines its connection.
- Share one validated account context; key workspace sessions by account ID and use owner-scoped Cloud reads/writes when signed in, leaving IndexedDB and local backups separate so account changes never import or expose browser-local work automatically.
