from tools.economy_tools import compute_avg_tariff


def compute_escalation_score(state: dict):
    """
    Escalation score = average tariff * 100
    """
    avg_tariff = compute_avg_tariff(state)
    return int(avg_tariff * 100)


def classify_game_state(escalation_score: int):
    if escalation_score < 10:
        return "cooperation"
    elif escalation_score < 30:
        return "competition"
    else:
        return "escalation"


def recommend_strategy(state: dict):
    score = compute_escalation_score(state)
    game_state = classify_game_state(score)

    if game_state == "cooperation":
        return "expand_trade"

    if game_state == "competition":
        return "balanced_response"

    return "defensive_retaliation"
