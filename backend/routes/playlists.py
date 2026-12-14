from flask import Blueprint, request, jsonify
from bson import ObjectId
from datetime import datetime, timezone
from database import playlist_collection, songs_collection
from routes.auth import token_required

playlists_bp = Blueprint("playlists",__name__)


#Create a playlist
@playlists_bp.route("/", methods=['POST'])
@token_required
def create_playlist(decoded):
    data = request.get_json(silent=True) or {}
    name = data.get("name","").strip()
    user_id = decoded["user_id"]

    if not name:
        return jsonify({"error":"Playlist name is required"}), 400

    playlist = {"name":name, "user_id":user_id, "songs":[], "created_at":datetime.now(timezone.utc)}
    result = playlist_collection.insert_one(playlist)
    return jsonify({"message":"playlist created successfully","playlist_id":str(result.inserted_id),"name":name}), 201


#view all playlists belonging to the logged-in user
@playlists_bp.route("/",methods=["GET"])
@token_required
def get_playlists(decoded):
    user_id = decoded['user_id']
    playlists = playlist_collection.find({"user_id":user_id})
    result = []
    for playlist in playlists:
        result.append({"id":str(playlist["_id"]),"name":playlist["name"],"songs":playlist.get("songs",[]),"created_at":playlist.get("created_at")})
    
    return jsonify({"playlists":result}), 200


#View a particular playlist
@playlists_bp.route("/<playlist_id>",methods=["GET"])
@token_required
def get_playlist(decoded,playlist_id):
    user_id = decoded["user_id"]
    if not ObjectId.is_valid(playlist_id):
        return jsonify({"error":"Invalid playlist ID"}), 400

    playlist = playlist_collection.find_one({"_id":ObjectId(playlist_id),"user_id":user_id})
    if not playlist:
        return jsonify({"error":"playlist not found"}), 404

    return jsonify({"id":str(playlist["_id"]),"name":playlist['name'],"songs":playlist.get("songs",[]),"created_at":playlist.get("created_at")}), 200


#Add song to a playlist
@playlists_bp.route("/<playlist_id>/songs/<song_id>", methods=['POST'])
@token_required
def add_song_to_playlist(decoded, playlist_id, song_id):
    if not ObjectId.is_valid(playlist_id) or not ObjectId.is_valid(song_id):
        return jsonify({"error":"Invalid playlist or song ID"}), 400

    user_id = decoded['user_id']
    playlist = playlist_collection.find_one({
        "_id":ObjectId(playlist_id),
        "user_id": user_id
    })

    if not playlist:
        return jsonify({"error":"Playlist not found"}), 404

    song = songs_collection.find_one({"_id":ObjectId(song_id)})
    if not song:
        return jsonify({"error": "Song not found"}),400

    if song_id in playlist.get("songs",[]):
        return jsonify({"message":"Song already exists in playlist"}), 409

    playlist_collection.update_one({"_id":ObjectId(playlist_id),"user_id":user_id},{"$push":{"songs":song_id}})
    return jsonify({"message":"Song added to playlist"}), 200


#Remove a song from a playlist
@playlists_bp.route("/<playlist_id>/songs/<song_id>", methods=["DELETE"])
@token_required
def remove_song_from_playlist(decoded, playlist_id, song_id):
    user_id = decoded["user_id"]
    if not ObjectId.is_valid(playlist_id) or not ObjectId.is_valid(song_id):
        return jsonify({"error":"Invalid playlist or song ID"}), 400

    result = playlist_collection.update_one({"_id":ObjectId(playlist_id),"user_id":user_id},{"$pull":{"songs":song_id}})
    if result.matched_count == 0:
        return jsonify({"error":"playlist not found"}), 404

    if result.modified_count == 0:
        return jsonify({"error":"song not found in playlist"}), 404

    return jsonify({"message":"song removed from playlist"}), 200



#Update playlist name
@playlists_bp.route("/<playlist_id>", methods=["PUT"])
@token_required
def update_playlist(decoded, playlist_id):
    user_id = decoded["user_id"]

    if not ObjectId.is_valid(playlist_id):
        return jsonify({"error": "Invalid playlist ID"}), 400

    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Playlist name is required"}), 400

    result = playlist_collection.update_one(
        {
            "_id": ObjectId(playlist_id),
            "user_id": user_id
        },
        {
            "$set": {"name": name}
        }
    )

    if result.matched_count == 0:
        return jsonify({"error": "Playlist not found"}), 404

    return jsonify({
        "message": "Playlist name updated successfully",
        "name": name
    }), 200

#Delete a playlist
@playlists_bp.route("/<playlist_id>", methods=['DELETE'])
@token_required
def delete_playlist(decoded, playlist_id):
    user_id = decoded["user_id"]
    if not ObjectId.is_valid(playlist_id):
        return jsonify({"error":"Invalid playlist ID"}), 400

    result = playlist_collection.delete_one({"_id":ObjectId(playlist_id),'user_id':user_id})
    if result.deleted_count == 0:
        return jsonify({"error":"Playlist not found"}), 404

    return jsonify({"message":"Playlist deleted successfully"}), 200
