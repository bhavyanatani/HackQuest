from simulation.tariff import get_tariff
from simulation.world_state import SECTORS


def compute_avg_tariff(state: dict):
    tariffs = state.get("tariffs", {})
    if not tariffs:
        return 0.0

    total = 0
    count = 0

    for key, value in tariffs.items():
        total += float(value)
        count += 1

    if count == 0:
        return 0.0

    return total / count


def get_highest_import_sector(state: dict, country: str):
    imports = state["countries"][country]["imports"]

    best_sector = None
    best_value = -1

    for sector, val in imports.items():
        if val > best_value:
            best_value = val
            best_sector = sector

    return best_sector, best_value


def summarize_tariffs(state: dict):
    """
    Returns a clean summary of tariffs like:
    {
      "USA->China": {"tech": 0.2, "energy": 0.1},
      "China->USA": {"auto": 0.15}
    }
    """
    result = {}

    for key, tariff in state.get("tariffs", {}).items():
        # key looks like: "USA->China:tech"
        if ":" not in key:
            continue

        route, sector = key.split(":")
        if route not in result:
            result[route] = {}

        result[route][sector] = float(tariff)

    return result


def estimate_tariff_damage(tariff_rate: float):
    """
    Very simple heuristic: higher tariff => more economic damage.
    """
    if tariff_rate <= 0.05:
        return "low"
    elif tariff_rate <= 0.15:
        return "medium"
    else:
        return "high"
