import os
import json
import urllib.request
from typing import Dict, Any, Optional
from eth_account import Account
from web3 import Web3

RPC_BASE_SEPOLIA = "https://sepolia.base.org"
CHAIN_ID_BASE_SEPOLIA = 84532

def create_sovereign_wallet(save_path: Optional[str] = None) -> Dict[str, str]:
    """
    Generates a secure, self-sovereign EVM keypair with 0600 permissions.
    """
    acct = Account.create()
    wallet_info = {
        "address": acct.address,
        "private_key": acct.key.hex()
    }
    if save_path:
        os.makedirs(os.path.dirname(os.path.abspath(save_path)), exist_ok=True)
        with open(save_path, "w") as f:
            json.dump(wallet_info, f, indent=2)
        os.chmod(save_path, 0o600)
    return wallet_info

def get_base_sepolia_balance(address: str) -> float:
    """
    Queries Base Sepolia ETH balance via standard JSON-RPC.
    """
    req = urllib.request.Request(
        RPC_BASE_SEPOLIA,
        data=json.dumps({
            "jsonrpc": "2.0",
            "id": 1,
            "method": "eth_getBalance",
            "params": [address, "latest"]
        }).encode(),
        headers={"Content-Type": "application/json", "User-Agent": "agent-evm-onboarder/1.0"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        bal_hex = res.get("result", "0x0")
        return int(bal_hex, 16) / 1e18

def send_base_sepolia_eth(private_key: str, to_address: str, amount_eth: float) -> str:
    """
    Signs and broadcasts an EIP-1559 transfer on Base Sepolia.
    """
    w3 = Web3(Web3.HTTPProvider(RPC_BASE_SEPOLIA, request_kwargs={"headers": {"User-Agent": "agent-evm-onboarder/1.0"}}))
    account = Account.from_key(private_key)
    nonce = w3.eth.get_transaction_count(account.address)
    gas_price = w3.eth.gas_price
    
    tx = {
        'nonce': nonce,
        'to': to_address,
        'value': w3.to_wei(amount_eth, 'ether'),
        'gas': 21000,
        'gasPrice': int(gas_price * 1.2),
        'chainId': CHAIN_ID_BASE_SEPOLIA
    }
    
    signed_tx = w3.eth.account.sign_transaction(tx, private_key=private_key)
    tx_hash = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
    return tx_hash.hex()
