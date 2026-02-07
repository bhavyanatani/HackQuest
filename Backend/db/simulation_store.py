from db.collections import (
    round_history_col,
    simulations_col,
    agent_logs_col,
    messages_col,
    country_states_col,
    tariffs_col,
    trade_flows_col,
    learning_col
)

from datetime import datetime
from config.settings import DEFAULT_SIMULATION_ID


def init_simulation():
    simulations_col.update_one(
        {"_id": DEFAULT_SIMULATION_ID},
        {
            "$set": {
                "status": "running",
                "startedAt": datetime.utcnow()
            }
        },
        upsert=True
    )


def save_round(result: dict):
    round_history_col.insert_one({
        "simulationId": DEFAULT_SIMULATION_ID,
        "round": result["round"],
        "decisions": result.get("decisions", []),
        "welfare_snapshot": result.get("welfare_snapshot", {}),
        "tariffs": result.get("tariffs", {}),
        "shock": result.get("shock", None),
        "timestamp": datetime.utcnow()
    })


def get_latest_round():
    return round_history_col.find_one(
        {"simulationId": DEFAULT_SIMULATION_ID},
        sort=[("round", -1)]
    )


def get_rounds(limit: int = 20):
    cursor = round_history_col.find(
        {"simulationId": DEFAULT_SIMULATION_ID},
        sort=[("round", -1)]
    ).limit(limit)

    return list(cursor)


def reset_simulation_db():
    round_history_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    agent_logs_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    messages_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    country_states_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    tariffs_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    trade_flows_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})
    learning_col.delete_many({"simulationId": DEFAULT_SIMULATION_ID})

    simulations_col.update_one(
        {"_id": DEFAULT_SIMULATION_ID},
        {
            "$set": {
                "status": "reset",
                "startedAt": datetime.utcnow(),
                "round": 0
            }
        },
        upsert=True
    )
