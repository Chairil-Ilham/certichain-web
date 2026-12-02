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

- [ ] Register the user-confirmed public issuer wallet and test issuer matching.
- [ ] Add six local knowledge rules and retrieval tests.
- [ ] Add local Express server and hosted AI execution with secure Groq configuration.
- [ ] Add read-only Devnet evidence reader and bounded agent tool loop.
- [ ] Add question and document-hash tools below public verification.
- [ ] Verify AI, safety, hash privacy, and existing verification flows.
