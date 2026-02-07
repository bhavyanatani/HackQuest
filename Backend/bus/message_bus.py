import json
import asyncio
import inspect
from config.redis_client import redis_client
from db.logger import log_message
from config.settings import DEFAULT_SIMULATION_ID


class MessageBus:
    def __init__(self):
        self.redis = redis_client

    async def publish(self, channel: str, message: dict):
        try:
            # Mongo logging
            log_message(DEFAULT_SIMULATION_ID, channel, message)

            # Redis publish
            await self.redis.publish(channel, json.dumps(message))

        except Exception as e:
            print(f"❌ Redis publish failed on channel {channel}: {e}")

    async def subscribe(self, channel: str, callback):
        """
        Async subscribe loop.
        Supports both async and sync callbacks.
        """
        pubsub = self.redis.pubsub()
        await pubsub.subscribe(channel)

        async for msg in pubsub.listen():
            if msg is None:
                continue

            if msg["type"] == "message":
                try:
                    data = json.loads(msg["data"])

                    if inspect.iscoroutinefunction(callback):
                        await callback(data)
                    else:
                        callback(data)

                except Exception as e:
                    print(f"❌ Error parsing message from {channel}: {e}")
