import json
from db.logger import log_agent
from config.settings import DEFAULT_SIMULATION_ID
from config.groq_client import ask_groq_json
import bus.channels as ch

class BaseAgent:
    def __init__(self, agent_name: str, bus):
        self.agent_name = agent_name
        self.bus = bus
        self.memory = []
        self.max_memory = 15

    def remember(self, event: dict):
        self.memory.append(event)
        if len(self.memory) > self.max_memory:
            self.memory.pop(0)

    def safe_json(self, obj):
        try:
            return json.dumps(obj, indent=2)
        except:
            return str(obj)

    async def publish_thought(self, round_no: int, thought: str, action: str, data: dict):
        payload = {
            "round": round_no,
            "agent": self.agent_name,
            "thought": thought,
            "action": action,
            "data": data
        }
        
        log_agent(
            simulation_id=DEFAULT_SIMULATION_ID,
            round_no=round_no,
            agent=self.agent_name,
            thought=thought,
            action=action,
            data=data
        )

        await self.bus.publish(ch.AGENT_THOUGHTS, payload)

    def think_with_groq(self, round_no: int, prompt: str):
        result = ask_groq_json(prompt)

        self.remember({
            "type": "groq_response",
            "round": round_no,
            "result": result
        })

        return result
