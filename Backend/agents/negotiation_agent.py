from agents.base_agent import BaseAgent
import bus.channels as ch
from tools.tool_registry import call_tool
import random


class NegotiationAgent(BaseAgent):
    def __init__(self, bus):
        super().__init__("NegotiationAgent", bus)
        self.last_offer_round = -1

    async def on_round_completed(self, event: dict):
        result = event["result"]
        round_no = result["round"]
        tariffs = result.get("tariffs", {})

        fake_state = {"tariffs": tariffs}

        avg_tariff = call_tool("compute_avg_tariff", fake_state)
        should_negotiate = call_tool("should_negotiate", fake_state)

        # cooldown to avoid spam negotiation
        if (round_no - self.last_offer_round) < 2:
            should_negotiate = False

        offer = {
            "round": round_no,
            "should_negotiate": should_negotiate,
            "avg_tariff": round(avg_tariff, 3),
            "proposal": None,
            "message": "No negotiation required."
        }

        if should_negotiate:
            self.last_offer_round = round_no

            proposal = call_tool("generate_proposal", fake_state)

            if proposal:
                offer["proposal"] = proposal
                offer["message"] = proposal.get("message", "Negotiation proposal created.")

                # publish offer for dashboard
                await self.bus.publish(ch.NEGOTIATION_OFFERS, offer)

                # IMPORTANT: publish real policy change so engine can apply it
                decision = {
                    "country": proposal["country"],
                    "action": proposal["action"],
                    "target_country": proposal["target_country"],
                    "sector": proposal["sector"],
                    "tariff_rate": proposal["tariff_rate"],
                    "thought": f"NegotiationAgent proposes: {offer['message']}"
                }

                # random chance so it doesn't always enforce negotiation
                if random.random() < 0.75:
                    await self.bus.publish(ch.POLICY_CHANGES, decision)

        await self.publish_thought(
            round_no=round_no,
            thought=offer["message"],
            action="negotiation_offer",
            data=offer
        )

        print("🤝 NEGOTIATION OFFER:", offer)
