
from flask import Blueprint, request, jsonify
from werkzeug.security import check_password_hash, generate_password_hash
from bson import ObjectId

from database import users_collection
from routes.auth import token_required

profile_bp = Blueprint("profile", __name__)


# View logged-in user's profile
@profile_bp.route("/me", methods=["GET"])
@token_required
def get_profile(decoded):

    user_id = decoded["user_id"]

    if not ObjectId.is_valid(user_id):
        return jsonify({"error": "Invalid user ID"}), 400

    user = users_collection.find_one({
        "_id": ObjectId(user_id)
    })

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "id": str(user["_id"]),
        "username": user.get("username"),
        "email": user.get("email"),
        "role": user.get("role")
    }), 200


# Update logged-in user's profile
@profile_bp.route("/me", methods=["PUT"])
@token_required
def update_profile(decoded):

    user_id = decoded["user_id"]

    if not ObjectId.is_valid(user_id):
        return jsonify({"error": "Invalid user ID"}), 400

    user_object_id = ObjectId(user_id)

    user = users_collection.find_one({
        "_id": user_object_id
    })

    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True) or {}
    updates = {}

    if "username" in data:
        username = data["username"]

        if not isinstance(username, str) or not username.strip():
            return jsonify({"error": "Valid username is required"}), 400

        username = username.strip()

        existing = users_collection.find_one({
            "username": username,
            "_id": {"$ne": user_object_id}
        })

        if existing:
            return jsonify({"error": "Username already exists"}), 409

        updates["username"] = username

    if "email" in data:
        email = data["email"]

        if not isinstance(email, str):
            return jsonify({"error": "Valid email is required"}), 400

        email = email.strip().lower()

        if not email or "@" not in email:
            return jsonify({"error": "Valid email is required"}), 400

        existing = users_collection.find_one({
            "email": email,
            "_id": {"$ne": user_object_id}
        })

        if existing:
            return jsonify({"error": "Email already exists"}), 409

        updates["email"] = email

    if not updates:
        return jsonify({
            "error": "Provide a username or email to update"
        }), 400

    users_collection.update_one(
        {"_id": user_object_id},
        {"$set": updates}
    )

    updated_user = users_collection.find_one({
        "_id": user_object_id
    })

    return jsonify({
        "message": "Profile updated successfully",
        "user": {
            "id": str(updated_user["_id"]),
            "username": updated_user.get("username"),
            "email": updated_user.get("email"),
            "role": updated_user.get("role")
        }
    }), 200


# Change logged-in user's password
@profile_bp.route("/change-password", methods=["PUT"])
@token_required
def change_password(decoded):

    user_id = decoded["user_id"]

    if not ObjectId.is_valid(user_id):
        return jsonify({"error": "Invalid user ID"}), 400

    user = users_collection.find_one({
        "_id": ObjectId(user_id)
    })

    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True) or {}

    current_password = data.get("current_password", "")
    new_password = data.get("new_password", "")

    if not current_password or not new_password:
        return jsonify({
            "error": "Both current and new passwords are required"
        }), 400

    if not check_password_hash(user["password"], current_password):
        return jsonify({
            "error": "Current password is incorrect"
        }), 401

    if len(new_password) < 8:
        return jsonify({
            "error": "New password must be at least 8 characters long"
        }), 400

    if current_password == new_password:
        return jsonify({
            "error": "New password must be different from current password"
        }), 400

    hashed_password = generate_password_hash(new_password)

    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"password": hashed_password}}
    )

    return jsonify({
        "message": "Password changed successfully"
    }), 200
