from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json

from bus.message_bus import MessageBus
import bus.channels as ch

from agents.orchestrator_agent import OrchestratorAgent
from agents.country_agent import CountryStrategyAgent
from agents.market_agent import MarketIntelligenceAgent
from agents.game_theory_agent import GameTheoryAgent
from agents.negotiation_agent import NegotiationAgent

from routes.simulation_routes import router as simulation_router
from api.websocket_manager import ConnectionManager


app = FastAPI(title="Trade War Simulation API")

# CORS (frontend react will need this)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # later restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# include API routes
app.include_router(simulation_router, prefix="/simulation")

bus = MessageBus()
manager = ConnectionManager()


@app.get("/health")
async def health():
    return {"status": "ok", "message": "Async Trade War Simulation Running"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


def create_broadcast_handler(channel_name: str):
    async def handler(data: dict):
        await manager.broadcast(json.dumps({
            "channel": channel_name,
            "data": data
        }))
    return handler


@app.on_event("startup")
async def startup_event():
    orchestrator = OrchestratorAgent(bus)
    app.state.orchestrator = orchestrator

    usa_agent = CountryStrategyAgent(bus, "USA")
    china_agent = CountryStrategyAgent(bus, "China")

    market_agent = MarketIntelligenceAgent(bus)
    game_agent = GameTheoryAgent(bus)
    negotiation_agent = NegotiationAgent(bus)

    # subscriptions
    asyncio.create_task(bus.subscribe(ch.POLICY_CHANGES, orchestrator.on_policy_change))

    asyncio.create_task(bus.subscribe(ch.ROUND_STARTED, usa_agent.on_round_started))
    asyncio.create_task(bus.subscribe(ch.ROUND_STARTED, china_agent.on_round_started))

    asyncio.create_task(bus.subscribe(ch.ROUND_COMPLETED, market_agent.on_round_completed))
    asyncio.create_task(bus.subscribe(ch.ROUND_COMPLETED, game_agent.on_round_completed))
    asyncio.create_task(bus.subscribe(ch.ROUND_COMPLETED, negotiation_agent.on_round_completed))

    # WebSocket Bridge: Subscribe to all channels and broadcast to WebSockets
    all_channels = [
        ch.ROUND_STARTED, ch.ROUND_COMPLETED, ch.POLICY_CHANGES,
        ch.MARKET_UPDATES, ch.STRATEGY_ADVICE, ch.NEGOTIATION_OFFERS,
        ch.AGENT_THOUGHTS, ch.SYSTEM_LOGS
    ]

    for channel in all_channels:
        asyncio.create_task(bus.subscribe(channel, create_broadcast_handler(channel)))

    # start orchestrator
    asyncio.create_task(orchestrator.run_forever())
