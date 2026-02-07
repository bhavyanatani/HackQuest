from pymongo import MongoClient
from config.settings import MONGO_URI, MONGO_DB_NAME

mongo_client = MongoClient(MONGO_URI)
mongo_db = mongo_client[MONGO_DB_NAME]

def test_mongo_connection():
    try:
        mongo_db.command("ping")
        return True
    except Exception as e:
        print("❌ MongoDB connection failed:", e)
        return False
