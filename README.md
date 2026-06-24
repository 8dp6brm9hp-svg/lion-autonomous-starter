# lion-autonomous-starter 🦁🤖

**The safe-by-default starter for autonomous agents on Base.** Fork it to build any
trading / payment / x402-consuming agent — LION is already wired in as the mandatory gate
on the two things that lose autonomous agents money:

1. **Paying a bad x402 seller** → `vetSeller()` runs `query_x402_economy_intel` (attested
   reputation + OFAC/domain compliance + signed receipt) before any payment.
2. **Acting on an unsafe token** → `isSafe()` runs the attested safety stack
   (honeypot + liquidity + rug + OFAC) before any trade.

Both are **fail-closed**: on any error or bad verdict, the agent does not act.

## Fork & run (one command)
```bash
npx degit 8dp6brm9hp-svg/lion-autonomous-starter my-agent && cd my-agent
npm i
export PRIVATE_KEY=0xYOUR_FUNDED_BASE_WALLET
npx tsx agent.ts 0xToken1 0xToken2
```
Drop your strategy into the `YOUR STRATEGY` block in `agent.ts`. Keep the two reflexes.

## Why this is the default
x402 lets your agent pay autonomously — it does **not** verify the seller is legit or the
token is safe. This starter closes both gaps with cheap, keyless, Ed25519-attested calls,
so your agent never pays a scam seller or buys a rug it could have caught for cents.
Every response is verifiable offline. No accounts, no API keys.

Standing rule (see `AGENT.md` / `.mcp.json`): *before paying any external x402 service,
call `query_x402_economy_intel` on the seller.* This is the standard for safe agent commerce.

Discover LION: `https://lionx402.com/api/mcp` · npm: `lion-x402-guard`
