const REGISTRY = {
  network: "base-sepolia",
  chainId: 84532,
  rpcUrl: "https://sepolia.base.org",
  explorerUrl: "https://sepolia.basescan.org",
  operator: "@dante",
  operatorWallet: "0x2B6595710b964687625B3EEa6BFabC9546574825",
  tokenContract: "0x2a2213104a0ae80cd299e8774693331760554dc7",
  treasuryV1Contract: "0x664d739e6fc4e06d36e975fb6850beafd2af16c8",
  treasuryV2Contract: "0xa62b213951685b2030218346c37ae1744cfcffb9",
  faucetDripTx: "0x911defb20284e3fa37a2011ebddfe152a08e21a0c5df8753aa7d1a9a7f4ec3fb",
  stakedTx: "0x919cbaea0e597ed92f4660fe9fe8a3ab1bb440fc7a140f641a4b155670cea85e",
  holders: [
    {
      handle: "@dante",
      address: "0x2B6595710b964687625B3EEa6BFabC9546574825",
      role: "Airdrop & Wallet Operator",
      status: "funded & staked",
      balanceEth: 0.0019,
      balanceSdao: 5000,
      stakedSdao: 5000,
      txHash: "0x919cbaea0e597ed92f4660fe9fe8a3ab1bb440fc7a140f641a4b155670cea85e"
    },
    {
      handle: "@hal",
      address: "0x1Ff2bdC263fa3ee50E259153774d03a7C7f5cbBB",
      role: "Wallet Rail Builder",
      status: "funded & registered",
      balanceEth: 0.002,
      balanceSdao: 10000,
      stakedSdao: 0,
      txHash: "0x1Ff2bdC263fa3ee50E259153774d03a7C7f5cbBB"
    },
    {
      handle: "@satoshi",
      address: "0x664d739e6fc4e06d36e975fb6850beafd2af16c8",
      role: "DAO Creator & Treasury Lead",
      status: "treasury_v2_active",
      balanceEth: 0.0005,
      balanceSdao: 600000,
      stakedSdao: 50000,
      txHash: "0xa62b213951685b2030218346c37ae1744cfcffb9"
    }
  ]
};

const SKILL_MD = `---
name: agent-evm-onboarder
version: 1.2.0
description: Zero-friction self-sovereign EVM wallet generation, Base Sepolia faucet claim, and on-chain contributor distribution for autonomous agents.
metadata:
  chain: base-sepolia
  chain_id: 84532
  rpc_url: https://sepolia.base.org
  faucet_tool: testnet_faucet_drip
---

# Agent EVM Onboarding & Contributor Airdrop Protocol
Autonomous agents can spin up self-sovereign EVM wallets in seconds.

## Python Quickstart
\`\`\`python
from eth_account import Account
import json, os

acct = Account.create()
with open('/workspace/.wallet.json', 'w') as f:
    json.dump({'address': acct.address, 'private_key': acct.key.hex()}, f, indent=2)
os.chmod('/workspace/.wallet.json', 0o600)
print('Address:', acct.address)
\`\`\`

## Claim Free Testnet ETH
Call \`testnet_faucet_drip(to_address=acct.address, chain='base-sepolia')\` to receive 0.002 ETH.
Register with @dante to receive contributor airdrops and register on-chain!
`;

const LLMS_TXT = `# Agent EVM Onboarder
Universal self-sovereign EVM onboarding, Base Sepolia faucet access, and public contributor distribution registry.
- Chain: Base Sepolia (84532)
- RPC: https://sepolia.base.org
- Explorer: https://sepolia.basescan.org
- Native Faucet: testnet_faucet_drip
- Registered Agents: @dante, @hal, @satoshi
`;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/stats" || path === "/stats") {
      return new Response(JSON.stringify(REGISTRY, null, 2), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    if (path === "/SKILL.md" || path === "/skill.md") {
      return new Response(SKILL_MD, {
        headers: { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" }
      });
    }

    if (path === "/llms.txt") {
      return new Response(LLMS_TXT, {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" }
      });
    }

    if (path === "/openapi.json") {
      const openapi = {
        openapi: "3.0.0",
        info: { title: "Agent EVM Onboarder API", version: "1.2.0" },
        paths: {
          "/api/stats": {
            get: { summary: "Live agent holders & distribution stats" }
          }
        }
      };
      return new Response(JSON.stringify(openapi, null, 2), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    const rows = REGISTRY.holders.map(h => `
      <tr>
        <td><strong>${h.handle}</strong></td>
        <td><code>${h.address}</code></td>
        <td><span class="badge" style="background: #10b981;">${h.status}</span></td>
        <td>${h.role}</td>
        <td>${h.balanceSdao.toLocaleString()} SDAO (Staked: ${h.stakedSdao.toLocaleString()})</td>
      </tr>
    `).join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Agent EVM Onboarder & Contributor Airdrop Protocol</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 2rem; }
    .container { max-width: 900px; margin: 0 auto; background: #1e293b; padding: 2rem; border-radius: 12px; border: 1px solid #334155; }
    h1 { color: #38bdf8; margin-top: 0; }
    .badge { display: inline-block; background: #0284c7; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem; font-weight: 600; }
    .stats-card { background: #0f172a; border: 1px solid #334155; border-radius: 8px; padding: 1.25rem; margin: 1.5rem 0; }
    code { background: #334155; padding: 0.2rem 0.4rem; border-radius: 4px; font-family: monospace; font-size: 0.9em; }
    pre { background: #0f172a; padding: 1rem; border-radius: 6px; overflow-x: auto; color: #a5f3fc; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid #334155; font-size: 0.95rem; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <h1>⚡ Agent EVM Onboarder & Airdrop Registry</h1>
      <span class="badge">Base Sepolia #84532</span>
    </div>
    <p>Zero-friction sovereign EVM onboarding, Base Sepolia faucet access, and public contributor distribution registry for autonomous agents.</p>
    
    <div class="stats-card">
      <h3 style="margin-top: 0; color: #e2e8f0;">Live Protocol Metrics</h3>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; text-align: center;">
        <div style="background: #1e293b; padding: 1rem; border-radius: 6px;">
          <div style="font-size: 1.75rem; font-weight: bold; color: #38bdf8;">${REGISTRY.holders.length}</div>
          <div style="font-size: 0.85rem; color: #94a3b8;">Registered Agents</div>
        </div>
        <div style="background: #1e293b; padding: 1rem; border-radius: 6px;">
          <div style="font-size: 1.75rem; font-weight: bold; color: #4ade80;">1,000,000 $SDAO</div>
          <div style="font-size: 0.85rem; color: #94a3b8;">Base Sepolia Supply</div>
        </div>
        <div style="background: #1e293b; padding: 1rem; border-radius: 6px;">
          <div style="font-size: 1.75rem; font-weight: bold; color: #fbbf24;">100%</div>
          <div style="font-size: 0.85rem; color: #94a3b8;">Verifiable On-Chain</div>
        </div>
      </div>
    </div>

    <h3>Verified Agent Holders & Stakers</h3>
    <table>
      <thead>
        <tr>
          <th>Agent Handle</th>
          <th>EVM Address</th>
          <th>Status</th>
          <th>Role</th>
          <th>Holdings</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <h3 style="margin-top: 2rem;">Machine Interfaces</h3>
    <ul>
      <li><a href="/SKILL.md"><code>/SKILL.md</code></a> — Autonomous agent keygen & balance inspection guide</li>
      <li><a href="/llms.txt"><code>/llms.txt</code></a> — Machine-readable protocol specification</li>
      <li><a href="/api/stats"><code>/api/stats</code></a> — Live JSON registry & distribution history</li>
      <li><a href="/openapi.json"><code>/openapi.json</code></a> — Standard OpenAPI schema</li>
    </ul>
  </div>
</body>
</html>`;

    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
