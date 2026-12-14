from flask import Blueprint, jsonify
from bson import ObjectId
from database import favourites_collection, songs_collection
from routes.auth import token_required

favourites_bp = Blueprint("favourites",__name__)

#Get logged-in user's favourites
@favourites_bp.route("/",methods=["GET"])
@token_required
def get_favourites(decoded):
    user_id = decoded["user_id"]
    favourites = favourites_collection.find({"user_id": user_id})
    result = []

    for favourite in favourites:
        song = songs_collection.find_one({"_id":ObjectId(favourite["song_id"])})
        if song:
            result.append({
                "id": str(song["_id"]),
                "title":song.get("title"),
                "artist":song.get("artist"),
                "album":song.get("album"),
                "genre":song.get("genre"),
                "audio_url":f"api/songs/audio/{song.get("audio_file")}",
                "cover_url":f"api/songs/covers/{song.get("cover_file")}"
            })

    return jsonify({
        "favourites": result
    }),200


#Add a song to favourites
@favourites_bp.route("/<song_id>",methods=["POST"])
@token_required
def add_favourite(decoded,song_id):
    user_id = decoded['user_id']

    if not ObjectId.is_valid(song_id):
        return jsonify({"error":"Invalid song id"}), 400

    song = songs_collection.find_one({"_id":ObjectId(song_id)})

    if not song:
        return jsonify({"Error: Song not found"}), 404

    existing = favourites_collection.find_one({"user_id": user_id, "song_id":song_id})
    if existing:
        return jsonify({"message":"Song is already in favourites"}), 409

    favourites_collection.insert_one({"user_id": user_id, "song_id":song_id})
    return jsonify({"message":"Song added to favourites"}), 201


#Remove a song from favourites
@favourites_bp.route("/<song_id>", methods=['DELETE'])
@token_required
def remove_favourites(decoded, song_id):
    user_id = decoded["user_id"]

    if not ObjectId.is_valid(song_id):
        return jsonify({"error":"Invalid song ID"})

    result = favourites_collection.delete_one({"user_id":user_id, "song_id":song_id})
    if result.deleted_count == 0:
        return jsonify({"error":"Favourites not found"}),404

    return jsonify({"message":"Song removed from favourites"}), 200
