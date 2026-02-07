from fastapi import APIRouter, Request
from db.simulation_store import get_latest_round, get_rounds
from db.collections import agent_logs_col, messages_col
from config.settings import DEFAULT_SIMULATION_ID
from db.simulation_store import reset_simulation_db, init_simulation

router = APIRouter()

@router.get("/status")
def get_sim_status(request: Request):
    orchestrator = getattr(request.app.state, "orchestrator", None)
    if not orchestrator:
        return {"status": "error", "message": "Orchestrator not initialized"}
    
    return {
        "is_running": orchestrator.is_running,
        "is_paused": orchestrator.is_paused
    }

@router.post("/start")
def start_simulation(request: Request):
    orchestrator = getattr(request.app.state, "orchestrator", None)
    if orchestrator:
        orchestrator.start()
    return {"status": "ok", "message": "Simulation started"}

@router.post("/pause")
def pause_simulation(request: Request):
    orchestrator = getattr(request.app.state, "orchestrator", None)
    if orchestrator:
        orchestrator.toggle_pause(True)
    return {"status": "ok", "message": "Simulation paused"}

@router.post("/resume")
def resume_simulation(request: Request):
    orchestrator = getattr(request.app.state, "orchestrator", None)
    if orchestrator:
        orchestrator.toggle_pause(False)
    return {"status": "ok", "message": "Simulation resumed"}

@router.get("/state")
def get_state():
    latest = get_latest_round()

    if not latest:
        return {
            "simulationId": DEFAULT_SIMULATION_ID,
            "round": 0,
            "decisions": [],
            "tariffs": {},
            "welfare_snapshot": {},
            "shock": None
        }

    return {
        "simulationId": DEFAULT_SIMULATION_ID,
        "round": latest["round"],
        "decisions": latest.get("decisions", []),
        "tariffs": latest.get("tariffs", {}),
        "welfare_snapshot": latest.get("welfare_snapshot", {}),
        "shock": latest.get("shock", None)
    }

@router.get("/rounds")
def get_round_history(limit: int = 20):
    rounds = get_rounds(limit=limit)

    # only return important fields
    cleaned = []
    for r in rounds:
        cleaned.append({
            "round": r.get("round"),
            "decisions": r.get("decisions", []),
            "welfare_snapshot": r.get("welfare_snapshot", {}),
            "tariffs": r.get("tariffs", {}),
            "shock": r.get("shock", None),
            "timestamp": r.get("timestamp")
        })

    return {"rounds": cleaned}

@router.get("/agent-logs")
def get_agent_logs(limit: int = 30):
    cursor = agent_logs_col.find(
        {"simulationId": DEFAULT_SIMULATION_ID},
        sort=[("timestamp", -1)]
    ).limit(limit)

    logs = list(cursor)

    for log in logs:
        log["_id"] = str(log["_id"])

    return {"logs": logs}


@router.get("/messages")
def get_messages(limit: int = 30):
    cursor = messages_col.find(
        {"simulationId": DEFAULT_SIMULATION_ID},
        sort=[("timestamp", -1)]
    ).limit(limit)

    msgs = list(cursor)

    for msg in msgs:
        msg["_id"] = str(msg["_id"])

    return {"messages": msgs}

@router.post("/reset")
def reset_simulation():
    reset_simulation_db()
    init_simulation()

    return {
        "status": "ok",
        "message": "Simulation reset successfully"
    }