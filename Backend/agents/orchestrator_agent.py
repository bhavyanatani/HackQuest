import asyncio
from agents.base_agent import BaseAgent
from simulation.engine import SimulationEngine
import bus.channels as ch
from db.simulation_store import init_simulation, save_round
from config.settings import DEFAULT_SIMULATION_ID


class OrchestratorAgent(BaseAgent):
    def __init__(self, bus):
        super().__init__("SimulationOrchestratorAgent", bus)

        self.engine = SimulationEngine()

        # store latest decision per country
        self.decisions_map = {}

        # Countries expected to respond each round
        self.expected_countries = ["USA", "China"]

        # Control flags
        self.is_running = False
        self.is_paused = False

    def toggle_pause(self, paused: bool):
        self.is_paused = paused
        print(f"⏸️ Simulation {'PAUSED' if paused else 'RESUMED'}")

    def stop(self):
        self.is_running = False
        print("🛑 Simulation STOPPED")

    def start(self):
        self.is_running = True
        self.is_paused = False
        print("▶️ Simulation STARTED")

    async def on_policy_change(self, decision: dict):
        """
        Called when a CountryAgent / NegotiationAgent publishes a decision.
        """
        country = decision.get("country")

        if not country:
            return

        # overwrite previous decision for same country
        self.decisions_map[country] = decision
        self.remember(decision)

    async def wait_for_decisions(self, timeout_seconds=15):
        """
        Wait until all expected countries have responded or timeout occurs.
        """
        waited = 0

        while waited < timeout_seconds:
            received = list(self.decisions_map.keys())

            if all(c in received for c in self.expected_countries):
                return True

            await asyncio.sleep(1)
            waited += 1

        return False

    async def run_forever(self):
        print("✅ Orchestrator running (async)...")
        initialized = False

        while True:
            if not self.is_running:
                initialized = False  # Reset so it can re-initialize on next start
                await asyncio.sleep(1)
                continue

            if not initialized:
                init_simulation()
                await self.bus.publish(ch.SYSTEM_LOGS, {"message": "Trade War Simulation Started", "status": "running"})
                initialized = True

            if self.is_paused:
                await asyncio.sleep(1)
                continue

            next_round = self.engine.state["round"] + 1
            self.decisions_map = {}

            # publish round start
            await self.bus.publish(ch.ROUND_STARTED, {
                "simulationId": DEFAULT_SIMULATION_ID,
                "round": next_round,
                "state": self.engine.get_state()
            })

            print(f"\n🚀 ROUND {next_round} STARTED")

            got_all = await self.wait_for_decisions(timeout_seconds=15)

            if got_all:
                print("✅ All country decisions received.")
            else:
                print("⚠️ Timeout reached. Running round with available decisions...")

            # convert map to list
            decisions_buffer = list(self.decisions_map.values())

            # execute round
            result = self.engine.execute_round(decisions_buffer)

            save_round(result)

            await self.publish_thought(
                round_no=result["round"],
                thought=f"Executed round {result['round']} with {len(decisions_buffer)} decisions.",
                action="execute_round",
                data=result
            )

            # publish round completed
            await self.bus.publish(ch.ROUND_COMPLETED, {
                "simulationId": DEFAULT_SIMULATION_ID,
                "result": result
            })

            print(f"✅ ROUND {result['round']} COMPLETED")
            print("Decisions:", len(decisions_buffer))
            print("Welfare:", result["welfare_snapshot"])

            await asyncio.sleep(2)
