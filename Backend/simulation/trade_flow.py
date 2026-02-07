import math

def trade_after_tariff(base_trade: float, tariff_rate: float) -> float:
    """
    Trade decreases exponentially with tariff.
    """
    alpha = 2.0
    return base_trade * math.exp(-alpha * tariff_rate)


def update_trade_flow(state: dict, exporter: str, importer: str, sector: str, tariff_rate: float):
    key = f"{exporter}->{importer}:{sector}"
    base_trade = state["trade_flows"].get(key, 200)

    new_trade = trade_after_tariff(base_trade, tariff_rate)
    state["trade_flows"][key] = new_trade

    return new_trade
