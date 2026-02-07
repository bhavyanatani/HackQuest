import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "trade_war_sim")

# Redis
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))

# Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# Simulation Defaults
DEFAULT_SIMULATION_ID = os.getenv("DEFAULT_SIMULATION_ID", "SIM001")

