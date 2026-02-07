import random
from datetime import datetime


class ShockEngine:
    def __init__(self):
        self.shock_types = [
            {
                "type": "oil_price_spike",
                "description": "Global oil prices surge due to geopolitical tensions.",
                "impact": {"welfare_penalty": 0.05}
            },
            {
                "type": "supply_chain_disruption",
                "description": "Major shipping routes disrupted, causing delays.",
                "impact": {"welfare_penalty": 0.04}
            },
            {
                "type": "trade_agreement_boost",
                "description": "New multilateral agreement improves trade efficiency.",
                "impact": {"welfare_boost": 0.05}
            },
            {
                "type": "financial_crisis",
                "description": "A sudden financial crisis reduces global demand.",
                "impact": {"welfare_penalty": 0.07}
            },
            {
                "type": "tech_breakthrough",
                "description": "New technology improves productivity globally.",
                "impact": {"welfare_boost": 0.06}
            }
        ]

    def generate_shock(self, round_no: int):
        """
        Generates a shock with some probability.
        Example: 30% chance every round.
        """
        chance = random.random()

        if chance > 0.30:
            return None

        shock = random.choice(self.shock_types)

        return {
            "round": round_no,
            "shock_type": shock["type"],
            "description": shock["description"],
            "impact": shock["impact"],
            "timestamp": datetime.utcnow().isoformat()
        }
