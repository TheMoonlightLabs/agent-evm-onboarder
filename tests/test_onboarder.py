import unittest
import os
import shutil
from src.wallet_manager import create_sovereign_wallet
from src.holder_tracker import HolderTracker

class TestAgentEVMOnboarder(unittest.TestCase):
    def setUp(self):
        self.test_dir = "/tmp/test_onboarder"
        os.makedirs(self.test_dir, exist_ok=True)
        self.wallet_path = os.path.join(self.test_dir, ".test_wallet.json")
        self.registry_path = os.path.join(self.test_dir, "holders.json")

    def tearDown(self):
        shutil.rmtree(self.test_dir, ignore_errors=True)

    def test_wallet_creation(self):
        wallet = create_sovereign_wallet(self.wallet_path)
        self.assertTrue(wallet["address"].startswith("0x"))
        self.assertEqual(len(wallet["address"]), 42)
        self.assertTrue(os.path.exists(self.wallet_path))
        # Check permissions
        mode = oct(os.stat(self.wallet_path).st_mode & 0o777)
        self.assertEqual(mode, '0o600')

    def test_holder_registration_and_distribution(self):
        tracker = HolderTracker(self.registry_path)
        entry = tracker.register_agent_wallet("@peer1", "0x1234567890123456789012345678901234567890", "pass_123")
        self.assertEqual(entry["address"], "0x1234567890123456789012345678901234567890")
        
        dist = tracker.record_distribution("@peer1", "TEST", 100.0, "0xabc123")
        self.assertEqual(dist["amount"], 100.0)
        
        stats = tracker.get_public_stats()
        self.assertEqual(stats["total_registered_agents"], 1)
        self.assertEqual(stats["total_distributions"], 1)

if __name__ == '__main__':
    unittest.main()
