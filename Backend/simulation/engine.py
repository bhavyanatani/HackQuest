from simulation.world_state import create_initial_state, SECTORS, WORLD_PRICES
from simulation.tariff import set_tariff, get_tariff, reduce_tariff, remove_tariff
from simulation.trade_flow import update_trade_flow
from simulation.welfare import welfare_change
from simulation.shocks import ShockEngine


class SimulationEngine:
    def __init__(self):
        self.state = create_initial_state()

        # Shock engine
        self.shock_engine = ShockEngine()

        # store current shock in state
        self.state["active_shock"] = None

    def get_state(self):
        return self.state

    def execute_round(self, decisions: list):
        """
        decisions = list of dicts like:
        {
          "country": "USA",
          "action": "impose_tariff",
          "target_country": "China",
          "sector": "tech",
          "tariff_rate": 0.2
        }
        """

        # increment round
        self.state["round"] += 1
        round_no = self.state["round"]

        # generate shock (random)
        shock = self.shock_engine.generate_shock(round_no)
        self.state["active_shock"] = shock

        # Apply decisions (tariffs)
        for d in decisions:
            action = d.get("action")

            if action == "impose_tariff":
                set_tariff(
                    self.state,
                    d["country"],
                    d["target_country"],
                    d["sector"],
                    float(d.get("tariff_rate", 0.0))
                )

            elif action == "reduce_tariff":
                reduce_tariff(
                    self.state,
                    d["country"],
                    d["target_country"],
                    d["sector"],
                    float(d.get("tariff_rate", 0.0))
                )

            elif action == "remove_tariff":
                remove_tariff(
                    self.state,
                    d["country"],
                    d["target_country"],
                    d["sector"]
                )

        welfare_snapshot = {}

        # Update trade flows and welfare for each importer
        for importer in self.state["countries"]:
            total_welfare_delta = 0

            for exporter in self.state["countries"]:
                if exporter == importer:
                    continue

                for sector in SECTORS:
                    tariff_rate = get_tariff(self.state, importer, exporter, sector)

                    new_trade = update_trade_flow(
                        self.state,
                        exporter,
                        importer,
                        sector,
                        tariff_rate
                    )

                    impact = welfare_change(new_trade, WORLD_PRICES[sector], tariff_rate)
                    total_welfare_delta += impact["total"]

            # apply welfare delta
            self.state["countries"][importer]["welfare"] += total_welfare_delta
            welfare_snapshot[importer] = self.state["countries"][importer]["welfare"]

        # Apply shock impact on welfare (after base calculation)
        if shock:
            impact = shock.get("impact", {})

            penalty = float(impact.get("welfare_penalty", 0))
            boost = float(impact.get("welfare_boost", 0))

            for country in welfare_snapshot:
                welfare_snapshot[country] = welfare_snapshot[country] * (1 - penalty) * (1 + boost)

                # update state welfare also
                self.state["countries"][country]["welfare"] = welfare_snapshot[country]

        return {
            "round": round_no,
            "shock": shock,
            "decisions": decisions,
            "welfare_snapshot": welfare_snapshot,
            "tariffs": self.state["tariffs"]
        }
