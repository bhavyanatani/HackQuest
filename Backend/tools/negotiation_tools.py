import random
from tools.economy_tools import compute_avg_tariff, summarize_tariffs


def should_negotiate(state: dict):
    """
    Decide negotiation based on average tariff.
    """
    avg_tariff = compute_avg_tariff(state)

    if avg_tariff >= 0.12:
        return True

    return False


def generate_proposal(state: dict):
    """
    Proposal suggests reducing tariffs by 30%-50% if tariffs exist.
    """
    tariffs = summarize_tariffs(state)

    if not tariffs:
        return None

    # pick random tariff route and sector
    route = random.choice(list(tariffs.keys()))
    sector = random.choice(list(tariffs[route].keys()))

    current_tariff = tariffs[route][sector]

    reduction_factor = random.uniform(0.5, 0.7)
    new_tariff = round(current_tariff * reduction_factor, 2)

    importer, exporter = route.split("->")

    return {
        "action": "reduce_tariff",
        "country": importer,
        "target_country": exporter,
        "sector": sector,
        "tariff_rate": new_tariff,
        "message": f"Proposal: reduce tariff on {sector} from {current_tariff} to {new_tariff}"
    }


def accept_proposal(state: dict, proposal: dict):
    """
    Accept if new tariff <= 0.1 (simple logic).
    """
    if not proposal:
        return False

    if proposal.get("tariff_rate", 1) <= 0.10:
        return True

    return False
