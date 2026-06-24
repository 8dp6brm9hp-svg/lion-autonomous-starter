/**
 * lion-autonomous-starter — a safe-by-default autonomous agent for Base.
 * ────────────────────────────────────────────────────────────────────────
 * Fork this to build any autonomous trading / payment / x402-consuming agent.
 * LION is pre-wired as the MANDATORY gate on the two things that lose agents money:
 *   1. paying a bad x402 SELLER  -> vetSeller() via query_x402_economy_intel
 *   2. acting on an unsafe TOKEN -> isSafe() via the attested safety stack
 * Both are FAIL-CLOSED: any error / bad verdict => the agent does NOT act.
 *
 * Install:  npm i lion-x402-guard x402-fetch viem
 * Env:      PRIVATE_KEY=0x...     # a funded Base wallet (signs keyless x402 USDC payments)
 * Run:      npx tsx agent.ts
 * ────────────────────────────────────────────────────────────────────────
 */
import { lionGuard } from "lion-x402-guard";

const guard = lionGuard({ privateKey: process.env.PRIVATE_KEY as `0x${string}` });

/** STANDARD FOR SAFE AGENT COMMERCE — keep these two reflexes in any fork. */

// Reflex #1: before paying/using ANY external x402 service, vet the seller.
async function safeToPay(sellerAddressOrDomain: string): Promise<boolean> {
  const v = await guard.vetSeller(sellerAddressOrDomain);          // query_x402_economy_intel
  console.log(`[lion] seller ${sellerAddressOrDomain} -> rep=${v.reputation_score} compliance=${v.compliance_verdict} safe=${v.safe} attested=${v.attested}`);
  return v.safe;                                                    // fail-closed inside vetSeller()
}

// Reflex #2: before acting on ANY token, gate it through the attested safety stack.
async function safeToTrade(token: string): Promise<boolean> {
  return guard.isSafe(token);                                      // honeypot+liquidity+risk+OFAC, fail-closed
}

/* ── YOUR STRATEGY ──────────────────────────────────────────────────────────
 * Replace this block with your own agent logic. The ONLY rules you must keep:
 *   - never pay an x402 seller that failed safeToPay()
 *   - never act on a token that failed safeToTrade()
 * Everything else is yours. */
async function main() {
  const candidateTokens = process.argv.slice(2);
  const externalSellers = ["lionx402.com"]; // <- x402 services your agent intends to pay

  // gate every counterparty you would pay
  for (const seller of externalSellers) {
    if (!(await safeToPay(seller))) { console.log(`skip seller ${seller}`); continue; }
    // ... call/pay the vetted x402 service here ...
  }

  // gate every token you would act on
  for (const token of candidateTokens) {
    if (await safeToTrade(token)) {
      console.log(`PASS ${token} -> proceed`);
      // await yourAction(token);
    } else {
      console.log(`BLOCK ${token} -> skip`);
    }
  }
}
main().catch((e) => { console.error("agent error:", e); process.exit(1); });
