import os
import uuid
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from bson import ObjectId
from database import songs_collection
from routes.auth import admin_required

songs_bp = Blueprint("songs", __name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_FOLDER = os.path.join(BASE_DIR, "uploads", "audio")
COVER_FOLDER = os.path.join(BASE_DIR, "uploads", "covers")

os.makedirs(AUDIO_FOLDER, exist_ok=True)
os.makedirs(COVER_FOLDER, exist_ok=True)

ALLOWED_AUDIO = {"mp3", "wav", "ogg", "m4a"}
ALLOWED_COVERS = {"jpg", "jpeg", "png", "webp"}


def allowed_file(filename, extensions):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in extensions
    )


def save_file(file, folder):
    original_name = secure_filename(file.filename)

    if not original_name:
        raise ValueError("Invalid filename")

    extension = original_name.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{extension}"

    file.save(os.path.join(folder, filename))

    return filename


def song_response(song):
    return {
        "id": str(song["_id"]),
        "title": song["title"],
        "artist": song["artist"],
        "album": song.get("album", ""),
        "genre": song.get("genre", ""),
        "audio_url": f"/api/songs/audio/{song['audio_file']}",
        "cover_url": f"/api/songs/covers/{song['cover_file']}",
        "downloads_enabled": song.get("downloads_enabled", False),
        "created_at": song["created_at"].isoformat()
    }


# PUBLIC: Get all songs
@songs_bp.route("/", methods=["GET"])
def get_songs():
    songs = songs_collection.find().sort("created_at", -1)

    return jsonify({
        "songs": [song_response(song) for song in songs]
    }), 200


# PUBLIC: Get individual song
@songs_bp.route("/<song_id>", methods=["GET"])
def get_song(song_id):
    if not ObjectId.is_valid(song_id):
        return jsonify({"message": "Invalid song ID"}), 400

    song = songs_collection.find_one({"_id": ObjectId(song_id)})

    if not song:
        return jsonify({"message": "Song not found"}), 404

    return jsonify(song_response(song)), 200


# ADMIN: Upload a new song
@songs_bp.route("/", methods=["POST"])
@admin_required
def upload_song(decoded):
    title = request.form.get("title", "").strip()
    artist = request.form.get("artist", "").strip()
    album = request.form.get("album", "").strip()
    genre = request.form.get("genre", "").strip()

    audio = request.files.get("audio")
    cover = request.files.get("cover")

    if not title or not artist or not audio or not cover:
        return jsonify({
            "message": "Title, artist, audio and cover are required"
        }), 400

    if not audio.filename or not allowed_file(
        audio.filename, ALLOWED_AUDIO
    ):
        return jsonify({"message": "Invalid audio format"}), 400

    if not cover.filename or not allowed_file(
        cover.filename, ALLOWED_COVERS
    ):
        return jsonify({"message": "Invalid cover image format"}), 400

    audio_filename = None
    cover_filename = None

    try:
        audio_filename = save_file(audio, AUDIO_FOLDER)
        cover_filename = save_file(cover, COVER_FOLDER)

        song = {
            "title": title,
            "artist": artist,
            "album": album,
            "genre": genre,
            "audio_file": audio_filename,
            "cover_file": cover_filename,
            "downloads_enabled": False,
            "created_at": datetime.now(timezone.utc),
            "uploaded_by": decoded["user_id"]
        }

        result = songs_collection.insert_one(song)
        song["_id"] = result.inserted_id

        return jsonify({
            "message": "Song uploaded successfully",
            "song": song_response(song)
        }), 201

    except Exception:
        if audio_filename:
            path = os.path.join(AUDIO_FOLDER, audio_filename)
            if os.path.exists(path):
                os.remove(path)

        if cover_filename:
            path = os.path.join(COVER_FOLDER, cover_filename)
            if os.path.exists(path):
                os.remove(path)

        raise


# ADMIN: Update song information
@songs_bp.route("/<song_id>", methods=["PUT"])
@admin_required
def update_song(decoded, song_id):
    if not ObjectId.is_valid(song_id):
        return jsonify({"message": "Invalid song ID"}), 400

    song = songs_collection.find_one({"_id": ObjectId(song_id)})

    if not song:
        return jsonify({"message": "Song not found"}), 404

    data = request.form if request.form else (
        request.get_json(silent=True) or {}
    )

    updates = {}

    for field in ["title", "artist", "album", "genre"]:
        if field in data:
            value = data.get(field, "").strip()
            if field in ["title", "artist"] and not value:
                return jsonify({
                    "message": f"{field} cannot be empty"
                }), 400
            updates[field] = value

    if "downloads_enabled" in data:
        value = data.get("downloads_enabled")

        if isinstance(value, str):
            value = value.lower() == "true"

        updates["downloads_enabled"] = bool(value)

    audio = request.files.get("audio")
    cover = request.files.get("cover")

    new_audio = None
    new_cover = None

    try:
        if audio and audio.filename:
            if not allowed_file(audio.filename, ALLOWED_AUDIO):
                return jsonify({"message": "Invalid audio format"}), 400
            new_audio = save_file(audio, AUDIO_FOLDER)
            updates["audio_file"] = new_audio

        if cover and cover.filename:
            if not allowed_file(cover.filename, ALLOWED_COVERS):
                if new_audio:
                    os.remove(os.path.join(AUDIO_FOLDER, new_audio))
                return jsonify({"message": "Invalid cover image format"}), 400
            new_cover = save_file(cover, COVER_FOLDER)
            updates["cover_file"] = new_cover

        if updates:
            songs_collection.update_one(
                {"_id": ObjectId(song_id)},
                {"$set": updates}
            )

        if new_audio:
            old_path = os.path.join(AUDIO_FOLDER, song["audio_file"])
            if os.path.exists(old_path):
                os.remove(old_path)

        if new_cover:
            old_path = os.path.join(COVER_FOLDER, song["cover_file"])
            if os.path.exists(old_path):
                os.remove(old_path)

        updated_song = songs_collection.find_one({
            "_id": ObjectId(song_id)
        })

        return jsonify({
            "message": "Song updated successfully",
            "song": song_response(updated_song)
        }), 200

    except Exception:
        if new_audio:
            path = os.path.join(AUDIO_FOLDER, new_audio)
            if os.path.exists(path):
                os.remove(path)

        if new_cover:
            path = os.path.join(COVER_FOLDER, new_cover)
            if os.path.exists(path):
                os.remove(path)

        raise


# ADMIN: Delete a song
@songs_bp.route("/<song_id>", methods=["DELETE"])
@admin_required
def delete_song(decoded, song_id):
    if not ObjectId.is_valid(song_id):
        return jsonify({"message": "Invalid song ID"}), 400

    song = songs_collection.find_one({"_id": ObjectId(song_id)})

    if not song:
        return jsonify({"message": "Song not found"}), 404

    songs_collection.delete_one({"_id": ObjectId(song_id)})

    for folder, filename in [
        (AUDIO_FOLDER, song["audio_file"]),
        (COVER_FOLDER, song["cover_file"])
    ]:
        path = os.path.join(folder, filename)
        if os.path.exists(path):
            os.remove(path)

    return jsonify({"message": "Song deleted successfully"}), 200


# PUBLIC: Stream audio
@songs_bp.route("/audio/<filename>", methods=["GET"])
def stream_audio(filename):
    return send_from_directory(AUDIO_FOLDER, filename)


# PUBLIC: Display cover images
@songs_bp.route("/covers/<filename>", methods=["GET"])
def get_cover(filename):
    return send_from_directory(COVER_FOLDER, filename)


# PUBLIC: Download only when permitted
@songs_bp.route("/<song_id>/download", methods=["GET"])
def download_song(song_id):
    if not ObjectId.is_valid(song_id):
        return jsonify({"message": "Invalid song ID"}), 400

    song = songs_collection.find_one({"_id": ObjectId(song_id)})

    if not song:
        return jsonify({"message": "Song not found"}), 404

    if not song.get("downloads_enabled", False):
        return jsonify({"message": "Downloads are disabled"}), 403

    return send_from_directory(
        AUDIO_FOLDER,
        song["audio_file"],
        as_attachment=True
    )
