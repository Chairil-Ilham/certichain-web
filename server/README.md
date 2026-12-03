# CertiChain AI — local server

1. Copy `server/.env.example` to `server/.env` on your own machine.
2. Set `GROQ_API_KEY` to a key from https://console.groq.com/keys. Never commit it.
3. The confirmed public issuer wallet is registered in `server/issuer.mjs`. Optional `OFFICIAL_ISSUER_WALLET` can add a deployment-specific campus-authorized **public** address, never a private key.
4. Run `bun run server` and `bun run dev`. Vite proxies `/api` to the loopback Express server.

The local server listens only on 127.0.0.1:3001. Do not expose it publicly. Endpoints: POST `/api/tanya`, `/api/tanya-rag`, `/api/agent`; bodies contain `pertanyaan`, and optionally `certificateId` and `hashHex` for the agent. No file content is sent.

The platform refused changes to its managed `.gitignore`. Before creating a secret-bearing local `server/.env` in your own checkout, exclude `server/.env` from Git. No secret-bearing file was created here.

The hosted Lovable app cannot launch a separate Express process. Its hosted server function currently returns a clear unconfigured-Groq error, or a local no-match result without inference. Groq connection was declined during setup; hosted LLM and hosted on-chain agent are not operational. No alternate AI provider is silently substituted. Cloud activation automatically added public backend configuration to the root `.env`; it contains no Groq secret and was not manually edited.

The managed sandbox strips custom Vite proxies. The UI falls back to the hosted adapter when `/api` returns 404; an ordinary local checkout uses the configured Express proxy.

Anchor/web3 imports are isolated in this local `server/` tree and must never be imported into `src/`. This avoids the previous `rpc-websockets` build failure. The existing three protected certificate/IDL files are unchanged. AI conclusions are indications only; file-byte SHA-256 is not the issuance JSON SHA-256.
