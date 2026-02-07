from agents.base_agent import BaseAgent
import bus.channels as ch
import random
from tools.tool_registry import call_tool


class MarketIntelligenceAgent(BaseAgent):
    def __init__(self, bus):
        super().__init__("MarketIntelligenceAgent", bus)
        self.prev_avg_tariff = 0.0

    async def on_round_completed(self, event: dict):
        result = event["result"]
        round_no = result["round"]
        tariffs = result.get("tariffs", {})
        welfare = result.get("welfare_snapshot", {})

        # Use tools
        fake_state = {"tariffs": tariffs}
        avg_tariff = call_tool("compute_avg_tariff", fake_state)
        structured_tariffs = call_tool("summarize_tariffs", fake_state)

        # Trend calculation
        trend = "stable"
        if avg_tariff > self.prev_avg_tariff:
            trend = "rising"
        elif avg_tariff < self.prev_avg_tariff:
            trend = "falling"

        self.prev_avg_tariff = avg_tariff

        # Collect affected sectors properly
        affected_sectors = set()
        for route in structured_tariffs:
            for sector in structured_tariffs[route]:
                affected_sectors.add(sector)

        # Risk scoring
        risk_score = avg_tariff * 100 + random.randint(0, 10)

        if risk_score < 15:
            risk_level = "low"
        elif risk_score < 25:
            risk_level = "medium"
        else:
            risk_level = "high"

        insights = [
            "Supply chain disruptions expected.",
            "Import costs rising in key sectors.",
            "Potential inflation pressure detected.",
            "Trade diversion likely to third-party nations.",
            "Market uncertainty increasing due to retaliation."
        ]

        update = {
            "round": round_no,
            "risk_level": risk_level,
            "tariff_trend": trend,
            "avg_tariff": round(avg_tariff, 3),
            "affected_sectors": list(affected_sectors),
            "welfare_snapshot": welfare,
            "summary": random.choice(insights)
        }

        await self.bus.publish(ch.MARKET_UPDATES, update)

        await self.publish_thought(
            round_no=round_no,
            thought=update["summary"],
            action="market_update",
            data=update
        )

        print("📊 MARKET UPDATE:", update)
