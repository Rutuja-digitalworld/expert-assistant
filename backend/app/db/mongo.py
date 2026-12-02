from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from app.core.config import settings


class MongoManager:
    client: AsyncMongoClient | None = None
    db: AsyncDatabase | None = None

    async def connect(self) -> None:
        self.client = AsyncMongoClient(settings.MONGODB_URI)
        await self.client.admin.command("ping")
        self.db = self.client[settings.MONGODB_DB_NAME]
        print("MongoDB connected")

    async def close(self) -> None:
        if self.client is not None:
            await self.client.close()
            self.client = None
            self.db = None

    def get_db(self) -> AsyncDatabase:
        if self.db is None:
            raise RuntimeError("MongoDB is not connected")
        return self.db


mongo = MongoManager()


async def connect_to_mongo() -> None:
    await mongo.connect()


async def close_mongo_connection() -> None:
    await mongo.close()


def get_db() -> AsyncDatabase:
    return mongo.get_db()
