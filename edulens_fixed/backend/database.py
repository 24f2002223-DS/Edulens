import motor.motor_asyncio
import os

MONGO_URL = os.getenv("MONGO_URL", "mongodb+srv://edulens:edulens123@cluster0.e98ocgr.mongodb.net/?appName=Cluster0")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client["edulens"]

# Collections
users_col = db["users"]
students_col = db["students"]
classes_col = db["classes"]
surveys_col = db["surveys"]
responses_col = db["responses"]
scores_col = db["computed_scores"]
