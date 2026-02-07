from datetime import datetime
from db.collections import agent_logs_col, messages_col


def log_agent(simulation_id: str, round_no: int, agent: str, thought: str, action: str, data: dict):
    agent_logs_col.insert_one({
        "simulationId": simulation_id,
        "round": round_no,
        "agent": agent,
        "thought": thought,
        "action": action,
        "data": data,
        "timestamp": datetime.utcnow()
    })


def log_message(simulation_id: str, channel: str, message: dict):
    messages_col.insert_one({
        "simulationId": simulation_id,
        "channel": channel,
        "message": message,
        "timestamp": datetime.utcnow()
    })
