from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database import users_collection
import jwt
import os
from datetime import datetime, timedelta, timezone
from functools import wraps

auth_bp = Blueprint("auth",__name__)
SECRET_KEY = os.getenv("SECRET_KEY")

def create_token(user):
    payload = {
        "user_id":str(user["_id"]),
        "role":user['role'],
        "exp":datetime.now(timezone.utc)+ timedelta(hours=24)
    }
    return jwt.encode(payload,SECRET_KEY,algorithm='HS256')

@auth_bp.route("/register",methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    username = data.get("username","").strip()
    email = data.get("email","").strip().lower()
    password = data.get("password","")

    if not username or not email or not password:
        return jsonify({"message":"All fields are required"}),400

    if len(password) < 8:
        return jsonify({"message":"Password must be atleast 8 characters long"}),400

    if users_collection.find_one({"email":email}):
        return jsonify({"message":"Email already registered"}),409

    user = {
        "username":username,
        "email":email,
        "password":generate_password_hash(password),
        "role":"user",
        "created_at":datetime.now(timezone.utc)
    }

    users_collection.insert_one(user)
    return jsonify({"message":"Registration Successful"}), 201

@auth_bp.route("/login",methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email","").strip().lower()
    password = data.get("password","")
    
    user = users_collection.find_one({"email":email})

    if not user or not check_password_hash(user["password"],password):
        return jsonify({"message":"Invalid email or password"}), 401

    token = create_token(user)

    return jsonify({
        "message":"Login Successful",
        "token":token,
        "user":{
            "id":str(user["_id"]),
            "username":user["username"],
            "email":user["email"],
            "role":user["role"]
        }
    }),200

def token_required(f):
    @wraps(f)
    def decorated(*args,**kwargs):
        token = request.headers.get("Authorization","")

        if token.startswith("Bearer "):
            token = token[7:]

        if not token:
            return jsonify({"message":"Token is missing"}),401

        try:
            decoded = jwt.decode(token,SECRET_KEY,algorithms=["HS256"])
        except jwt.ExpiredSignatureError:
            return jsonify({"message":"Token Expired"}),401
        except jwt.InvalidTokenError:
            return jsonify({"message":"Invalid Token"}),401

        return f(decoded, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    @token_required
    def decorared(decoded, *args, **kwargs):
        if decoded.get("role")!= "admin":
            return jsonify({"message":"Admin access required"}),403
        return f(decoded,*args,**kwargs)
    return decorared
