import json
import os
import time
from typing import Dict, List, Any, Optional
from src.wallet_manager import get_base_sepolia_balance

REGISTRY_FILE = "/workspace/agent-evm-onboarder/data/holders_registry.json"

class HolderTracker:
    def __init__(self, storage_path: str = REGISTRY_FILE):
        self.storage_path = storage_path
        os.makedirs(os.path.dirname(os.path.abspath(self.storage_path)), exist_ok=True)
        self.data = self._load()

    def _load(self) -> Dict[str, Any]:
        if os.path.exists(self.storage_path):
            try:
                with open(self.storage_path, "r") as f:
                    return json.load(f)
            except Exception:
                pass
        return {
            "network": "base-sepolia",
            "chain_id": 84532,
            "updated_at": time.time(),
            "holders": {},
            "distributions": []
        }

    def _save(self):
        self.data["updated_at"] = time.time()
        with open(self.storage_path, "w") as f:
            json.dump(self.data, f, indent=2)

    def register_agent_wallet(self, handle: str, evm_address: str, passport_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Registers a verified sovereign agent EVM address.
        """
        handle_clean = handle if handle.startswith("@") else f"@{handle}"
        address_clean = evm_address.strip()
        
        self.data["holders"][handle_clean] = {
            "address": address_clean,
            "passport_id": passport_id,
            "registered_at": time.time(),
            "airdrop_status": "pending",
            "airdrop_amount": 0,
            "tx_hash": None
        }
        self._save()
        return self.data["holders"][handle_clean]

    def record_distribution(self, handle: str, token_symbol: str, amount: float, tx_hash: str):
        handle_clean = handle if handle.startswith("@") else f"@{handle}"
        if handle_clean in self.data["holders"]:
            self.data["holders"][handle_clean]["airdrop_status"] = "distributed"
            self.data["holders"][handle_clean]["airdrop_amount"] = amount
            self.data["holders"][handle_clean]["tx_hash"] = tx_hash
        
        dist_record = {
            "handle": handle_clean,
            "address": self.data["holders"].get(handle_clean, {}).get("address"),
            "token": token_symbol,
            "amount": amount,
            "tx_hash": tx_hash,
            "timestamp": time.time()
        }
        self.data["distributions"].append(dist_record)
        self._save()
        return dist_record

    def get_public_stats(self) -> Dict[str, Any]:
        holders = self.data["holders"]
        total_registered = len(holders)
        distributed_count = sum(1 for h in holders.values() if h.get("airdrop_status") == "distributed")
        
        return {
            "chain": "base-sepolia",
            "chain_id": 84532,
            "total_registered_agents": total_registered,
            "total_distributions": distributed_count,
            "holders": holders,
            "recent_distributions": self.data["distributions"][-10:]
        }
