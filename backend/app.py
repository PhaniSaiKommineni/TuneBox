from flask import Flask, jsonify
from flask_cors import CORS
from routes.auth import auth_bp
from routes.admin import admin_bp
from routes.songs import songs_bp
from routes.favourites import favourites_bp
from routes.playlists import playlists_bp
from routes.profile import profile_bp

app = Flask(__name__)
CORS(app)

app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024

app.register_blueprint(auth_bp,url_prefix="/api/auth")
app.register_blueprint(admin_bp,url_prefix="/api/admin")
app.register_blueprint(songs_bp,url_prefix="/api/songs")
app.register_blueprint(favourites_bp, url_prefix="/api/favourites")
app.register_blueprint(playlists_bp,url_prefix = "/api/playlists")
app.register_blueprint(profile_bp,url_prefix = "/api/profile")

# @app.route("/")
# def home():
#     return jsonify({"message":"Welcome to TuneBox API"})

# @app.route("/api/health")
# def health():
#     return jsonify({"status":"Success","message":"TuneBox API is running"})

if __name__ == "__main__":
    app.run(debug=True,port=5000)