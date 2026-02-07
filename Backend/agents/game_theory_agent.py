from agents.base_agent import BaseAgent
import bus.channels as ch
from tools.tool_registry import call_tool


class GameTheoryAgent(BaseAgent):
    def __init__(self, bus):
        super().__init__("GameTheoryAgent", bus)

    async def on_round_completed(self, event: dict):
        result = event["result"]
        round_no = result["round"]

        # reconstruct a small state-like object for tools
        fake_state = {
            "tariffs": result.get("tariffs", {})
        }

        escalation_score = call_tool("compute_escalation_score", fake_state)
        game_state = call_tool("classify_game_state", escalation_score)
        strategy = call_tool("recommend_strategy", fake_state)

        advice = {
            "round": round_no,
            "game_state": game_state,
            "escalation_score": escalation_score,
            "recommended_strategy": strategy,
            "summary": f"Escalation score {escalation_score} indicates {game_state}."
        }

        await self.bus.publish(ch.STRATEGY_ADVICE, advice)

        await self.publish_thought(
            round_no=round_no,
            thought=advice["summary"],
            action="strategy_advice",
            data=advice
        )

        print("🎯 GAME THEORY ADVICE:", advice)
