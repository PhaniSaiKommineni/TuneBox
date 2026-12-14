
from flask import Blueprint, jsonify
from database import users_collection, playlist_collection
from routes.auth import admin_required

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/dashboard", methods=["GET"])
@admin_required
def admin_dashboard(decoded):

    total_users = users_collection.count_documents({})
    total_playlists = playlist_collection.count_documents({})

    return jsonify({
        "message": "Welcome to TuneBox Admin Dashboard",
        "admin_id": decoded["user_id"],
        "role": decoded["role"],
        "total_users": total_users,
        "total_playlists": total_playlists
    }), 200
