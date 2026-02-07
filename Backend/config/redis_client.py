import redis.asyncio as redis
from config.settings import REDIS_HOST, REDIS_PORT

redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    decode_responses=True
)

def test_redis_connection():
    try:
        return redis_client.ping()
    except Exception as e:
        print("❌ Redis connection failed:", e)
        return False
