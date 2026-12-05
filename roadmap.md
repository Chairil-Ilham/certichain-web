# CertiChain MVP

- [x] Landing page and shared simulation wallet navigation.
- [x] Admin issuance, certificate management, and revoke audit.
- [x] Student portfolio, certificate download, and QR modal.
- [x] Public verification and simulated QR scan.
- [x] Verify rules and desktop/mobile flows.

## Blockchain evidence presentation

- [x] Two-column evidence panels in all certificate details and verification results.
- [x] Copy hash, inline verification QR, and consistent CAMPUS-001 issuer.
- [x] Validate every certificate on desktop and phone; preserve existing flows.

## Solana-ready issuance form

- [x] Require and validate every certificate field.
- [x] Guarantee unique certificate IDs and cover both rules with tests.
- [x] Isolate the mock Solana evidence transaction in `solanaService.ts`.
- [x] Show the one-second Devnet loading state and hash success notification.
- [x] Verify issuance end to end on desktop and phone.

## Solana Devnet, Phantom & Anchor integration

- [x] Install locked `@solana/web3.js@1.95.8`, `@coral-xyz/anchor@0.29.0`, and `buffer`.
- [x] Add `src/idl/certichain.json`.
- [x] Implement Phantom connection and Anchor PDA `simpanBuktiToSolana` in `src/services/solanaService.ts`.
- [x] Connect `toggleWallet()` and `issue()` in `src/services/certificates.tsx` and header UI.
- [x] Use local hero image asset in `src/routes/index.tsx`.

## AI assistant, local RAG & read-only Devnet agent

- [x] Register the user-confirmed public issuer wallet and test issuer matching.
- [x] Add six local knowledge rules and retrieval tests.
- [x] Add local Express server and explicit hosted unconfigured-Groq adapter.
- [x] Add read-only Devnet evidence reader and bounded agent tool loop; real CERT-001 lookup returns not found.
- [x] Add question and browser-only document-hash tools below public verification.
- [x] Verify retrieval, input rules, hash-only payload, existing verification, desktop/mobile layouts, and fixture-only trace/source rendering (37 tests pass).
- [ ] Activate and verify live Groq answers and hosted agent — blocked: Groq connection declined; no credential supplied.
- [ ] Exclude local server/.env from Git — blocked: platform refused managed .gitignore edits; no secret-bearing server/.env was created.

## Local demo accounts, student synchronization & AI presentation

- [x] Add local student master and role-based demo login/logout with an admin page gate.
- [x] Prefill issuance from registered students and register manual students after successful issuance.
- [x] Persist certificates locally and show portfolios by selected/logged-in student, preserving the original dummy hashes.
- [x] Clean AI markdown and suppress references/safety citations for out-of-scope RAG results.
- [x] Pass 41 tests and desktop/mobile login, issuance, reload, QR, download, and verification flows; issuance and AI use isolated browser fixtures, not live transactions or inference. Solana service and IDL unchanged.
