# SOLRADAR AI / Token Launch Factory
Experimental, devnet-only MVP. No investment offering or real payments.
## Setup
Node 22+, npm ci --ignore-scripts, npm test, npm run mint (dry run).
## Devnet
Use a dedicated disposable Devnet keypair funded solely by the free faucet.
Set DEVNET_KEYPAIR to its private local file path and METADATA_URI to the public HTTPS metadata JSON URL. Run EXECUTE_DEVNET=yes npm run mint. The atomic transaction creates an original SPL mint, associated token account, fixed 100M supply (6 decimals), immutable Metaplex metadata, then revokes mint authority. Freeze authority is absent from initialization. Never reuse a mainnet wallet.
## Bot
After build, set TELEGRAM_BOT_TOKEN and ENABLE_BOT=yes, run npm run bot. Private chats only. /scan performs Devnet mint authority checks; no AI model or investment rating. /plans and /order are demo quote previews, not checkout.
## Raydium
poolPlan validates distinct mint addresses and positive raw amounts. No pool SDK execution or broadcasting yet. Verify mint decimals, supported Devnet CPMM program/config, liquidity, slippage and fees before adding transaction simulation. No mainnet implementation or paid RPC.
## Sales
Indicative service prices: $49 Devnet setup, $149 token + web setup, $9.99/month analysis bot. No payment collection, actual orders, listing applications, or revenue guarantees.

## Verification status
Local TypeScript compilation and seven automated tests pass. Live Devnet RPC genesis check succeeded. The free RPC faucet returned HTTP 410 (closed; directs users to https://faucet.solana.com), so no mint transaction was sent. The dry run is not an on-chain deployment.
Dependency audit reports 4 high and 7 moderate findings in the legacy SDK dependency tree. This is a development-only prototype; migrate and re-audit before production. Never run with a funded mainnet wallet.
