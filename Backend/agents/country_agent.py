from agents.base_agent import BaseAgent
import bus.channels as ch
from tools.tool_registry import call_tool
import random


class CountryStrategyAgent(BaseAgent):
    def __init__(self, bus, country_name: str):
        super().__init__(f"{country_name}_CountryStrategyAgent", bus)
        self.country = country_name

    def already_tariffed_sector(self, tariffs: dict, importer: str, exporter: str, sector: str):
        key = f"{importer}->{exporter}:{sector}"
        return key in tariffs and float(tariffs[key]) > 0

    async def on_round_started(self, event: dict):
        round_no = event["round"]
        state = event["state"]

        all_countries = list(state["countries"].keys())
        opponents = [c for c in all_countries if c != self.country]

        if not opponents:
            return

        opponent = opponents[0]

        # Tool-based analysis
        avg_tariff = call_tool("compute_avg_tariff", state)
        best_sector, best_val = call_tool("get_highest_import_sector", state, self.country)

        shock = state.get("active_shock", None)

        # prevent repeating same sector too much
        possible_sectors = ["tech", "agriculture", "energy", "auto", "manufacturing"]
        random.shuffle(possible_sectors)

        if best_sector in possible_sectors:
            possible_sectors.remove(best_sector)
            possible_sectors.insert(0, best_sector)

        summary = {
            "round": state["round"],
            "avg_tariff": avg_tariff,
            "shock": shock,
            "my_country": state["countries"][self.country],
            "opponent_country": state["countries"][opponent],
            "tariffs": state["tariffs"]
        }

        prompt = f"""
You are the Country Strategy Agent for {self.country}.
You must make a strategic trade policy decision.

Round: {round_no}

World state summary:
{self.safe_json(summary)}

Opponent: {opponent}

Allowed sectors: tech, agriculture, energy, auto, manufacturing
Suggested sectors priority: {possible_sectors}

Allowed actions:
- impose_tariff
- increase_tariff
- reduce_tariff
- remove_tariff
- do_nothing

Rules:
- tariff_rate must be between 0.05 and 0.30 if action is impose_tariff or increase_tariff
- if action is reduce_tariff: decrease existing tariff by 0.05 or 0.10
- if action is remove_tariff: set tariff_rate = 0.0
- You may choose a different sector each round
- If average tariff is high (>0.20), prefer reduce_tariff or remove_tariff instead of do_nothing
- If opponent imposed tariff last round, retaliation is allowed
- If shock is recession/supply_chain_disruption, avoid extreme tariffs

Return ONLY JSON with keys:
country, action, target_country, sector, tariff_rate, thought
"""

        decision = self.think_with_groq(round_no, prompt)

        # fallback if groq output is bad
        if "error" in decision:
            decision = {
                "country": self.country,
                "action": "do_nothing",
                "thought": "Fallback: Groq invalid JSON"
            }

        # enforce no-repeat rule in python also (hard safety)
        if decision.get("action") == "impose_tariff":
            sector = decision.get("sector")

            if self.already_tariffed_sector(state["tariffs"], self.country, opponent, sector):
                decision = {
                    "country": self.country,
                    "action": "do_nothing",
                    "thought": f"Tariff already exists on {sector}. Avoiding repetition."
                }

        await self.bus.publish(ch.POLICY_CHANGES, decision)

        await self.publish_thought(
            round_no=round_no,
            thought=decision.get("thought", ""),
            action=decision.get("action", ""),
            data=decision
        )

        print(f"🌍 {self.country} DECISION:", decision)
