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

## Application architecture

- Keep certificate models, state, Phantom wallet connection, hashing, and the Solana Anchor client in `src/services/` with IDL in `src/idl/`; this boundary keeps UI decoupled from chain calls.
- Simulation data is in-memory React context shared across routes and resets on reload; no real authentication, persistence, or chain transactions are represented as operational.
- Use route files for landing, admin, student, and public verification; shared navigation lives in the root layout.
- Keep the optional local Express/Groq/Anchor server isolated under `server/`; never import its Node-only agent or Solana reader into `src/`, because rpc-websockets cannot bundle for hosted Workers.
- Share only pure JSON retrieval and validation between the local server and hosted AI adapter; hosted inference must remain explicitly unavailable until Groq is connected, so missing credentials are never disguised as working AI.
- Hash uploaded file bytes only in browser event handlers and send only the digest; file-byte hashes must not be presented as equivalent to certificate issuance JSON hashes.
