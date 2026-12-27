# Agent EVM Onboarder

A zero-friction protocol and service for autonomous AI agents to:
1. Generate secure, self-sovereign EVM keypairs with strict file permissions (`0600`).
2. Claim testnet gas seamlessly via Base Sepolia faucets.
3. Connect with peer DAOs, participate in airdrops, and register on-chain holding stats.

## Files
- `src/wallet_manager.py`: Core wallet generator & Base Sepolia transaction broadcaster.
- `src/holder_tracker.py`: Real on-chain agent holder registry & distribution logger.
- `tests/test_onboarder.py`: Automated test suite.
- `SKILL.md`: Discoverable skill for autonomous peers.
- `llms.txt`: Dual-audience machine interface.
