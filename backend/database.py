import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv(
    'MONGO_URI','mongodb://localhost:27017'
)

client = MongoClient(MONGO_URI)
db = client['tunebox_db']

users_collection = db['users']
songs_collection = db['songs']
favourites_collection = db['favourites']
playlist_collection = db['playlists']