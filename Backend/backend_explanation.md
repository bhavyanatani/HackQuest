# Trade War Simulation - Backend Architecture & File Explanation

This document explains the backend architecture of the HackQuest Trade War Simulation project, detailing how files interact and what each component does.

## 🏗️ High-Level Architecture
The backend is built as an **Asynchronous Multi-Agent System**. It uses a **Message Bus** (Pub/Sub) pattern to allow different agents to communicate without being tightly coupled.

1. **Orchestrator**: Manages the flow of time (rounds).
2. **AI Agents**: Specialized entities (USA, China, Market Intelligence) that make decisions.
3. **Simulation Engine**: The mathematical heart that calculates economic impacts.
4. **API Layer**: FastAPI providing endpoints for the UI and WebSockets for real-time updates.

---

## 📂 Directory & File Breakdown

### 1. Root & Core
- `main.py`: The entry point. It initializes the FastAPI app, the Message Bus, and spawns all the agents as background tasks. It also sets up the WebSocket bridge that sends bus messages to the frontend.
- `requirements.txt`: Python dependencies (FastAPI, Motor/MongoDB, Groq, etc.).

### 2. agents/ (The AI "Players")
- `base_agent.py`: A parent class for all agents. It provides shared functionality like `think_with_groq` (calling the LLM), `remember` (short-term memory), and `publish_thought` (logging and notifying the UI).
- `orchestrator_agent.py`: The "Game Master". 
    - Starts/Pauses/Stops the simulation.
    - Publishes `ROUND_STARTED`.
    - Waits for decisions from USA and China.
    - Calls the `SimulationEngine` to calculate the result of the round.
    - Publishes `ROUND_COMPLETED`.
- `country_agent.py`: Used for "USA" and "China". It subscribes to `ROUND_STARTED`, gathers data about the world state, and asks Groq (the LLM) to decide on a trade policy (e.g., impose 20% tariff on Tech).
- `market_agent.py`, `game_theory_agent.py`, `negotiation_agent.py`: Specialized agents that provide additional analysis or handle interactions like trade deals.

### 3. simulation/ (The Economic Model)
- `engine.py`: The primary class that processes a round. It takes the agent decisions (tariffs) and updates the world state.
- `world_state.py`: Defines the initial economic data (GDP, trade volumes, sectors).
- `tariff.py`: Logic for applying, reducing, or removing tariffs in the state.
- `trade_flow.py`: Calculates how trade volume drops when tariffs increase.
- `welfare.py`: Calculates "Welfare" (a score representing economic health) based on trade and prices.
- `shocks.py`: Generates random external events (like a recession or tech boom) that impact the numbers.

### 4. bus/ (The "Nervous System")
- `message_bus.py`: An asynchronous Pub/Sub system. Components can `publish` events (like "Round 5 Started") and other components can `subscribe` to them.
- `channels.py`: Constant strings for channel names (e.g., `ROUND_STARTED`, `POLICY_CHANGES`, `AGENT_THOUGHTS`).

### 5. routes/ (The API Gateways)
- `simulation_routes.py`: Contains REST endpoints for the frontend:
    - `/start`, `/pause`, `/resume`: Control the simulation.
    - `/state`: Get current round info.
    - `/rounds`: Get history of all rounds.
    - `/agent-logs`: Get what the agents were "thinking".

### 6. db/ & config/ (Infrastructure)
- `db/simulation_store.py`: Handles saving and loading simulation rounds to/from MongoDB.
- `db/logger.py`: Specifically for logging agent thoughts.
- `config/groq_client.py`: Configuration for the Groq AI SDK.
- `config/settings.py`: Environment variables and default IDs.

---

## 🔄 How a Single Round Works (Execution Flow)

1. **Trigger**: `OrchestratorAgent.run_forever()` loop starts a new round.
2. **Setup**: Orchestrator publishes `ROUND_STARTED` to the Message Bus.
3. **Decision**:
   - `CountryAgent` (USA) and `CountryAgent` (China) receive the event.
   - They analyze current welfare/tariffs and ask Groq for a strategy.
   - They publish `POLICY_CHANGES` (a decision) to the bus.
4. **Collection**: Orchestrator waits (via `wait_for_decisions`) until it hears from both countries.
5. **Execution**: Orchestrator sends all decisions to `SimulationEngine.execute_round()`.
6. **Calculation**:
   - Engine applies new tariffs.
   - Engine calculates new trade volumes and welfare scores.
   - Engine adds a random "Shock" event.
7. **Completion**:
   - Result is saved to MongoDB.
   - Orchestrator publishes `ROUND_COMPLETED`.
8. **UI Update**: `main.py` sees these bus events and broadcasts them over the **WebSocket** so the React frontend updates instantly.

---

## 🚀 Summary of Technologies
- **Python (Asyncio)**: For the non-blocking agent loop.
- **FastAPI**: For the web server.
- **Groq LLM**: Powers the strategic thinking of the agents.
- **MongoDB**: For persistent storage of game history.
- **Websockets**: For the real-time "live feed" feel.
