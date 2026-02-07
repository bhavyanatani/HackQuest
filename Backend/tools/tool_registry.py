from tools.economy_tools import (
    compute_avg_tariff,
    get_highest_import_sector,
    summarize_tariffs,
    estimate_tariff_damage
)

from tools.game_tools import (
    compute_escalation_score,
    classify_game_state,
    recommend_strategy
)

from tools.negotiation_tools import (
    should_negotiate,
    generate_proposal,
    accept_proposal
)


TOOLS = {
    "compute_avg_tariff": compute_avg_tariff,
    "get_highest_import_sector": get_highest_import_sector,
    "summarize_tariffs": summarize_tariffs,
    "estimate_tariff_damage": estimate_tariff_damage,

    "compute_escalation_score": compute_escalation_score,
    "classify_game_state": classify_game_state,
    "recommend_strategy": recommend_strategy,

    "should_negotiate": should_negotiate,
    "generate_proposal": generate_proposal,
    "accept_proposal": accept_proposal
}


def call_tool(tool_name: str, *args, **kwargs):
    if tool_name not in TOOLS:
        raise ValueError(f"Tool '{tool_name}' not found.")

    return TOOLS[tool_name](*args, **kwargs)
