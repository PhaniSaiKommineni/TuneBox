from database import users_collection
from werkzeug.security import generate_password_hash
from datetime import datetime, timezone
# from getpass import getpass

# print("=== TuneBox Admin Account Setup ===")

username = input("Enter admin username: ").strip()
email = input("Enter admin email: ").strip().lower()
password = input("Enter admin password [Minimum 8 characters]: ")

if not username or not email or not password:
    print("Invalid details. Please provide all fields and a password of atleast 8 characters.")
    raise SystemExit(1)

existing_admin = users_collection.find_one({"email":email})

if existing_admin:
    print("An account with this email already exists.")
    raise SystemExit(1)

admin = {
    "username":username,
    "email":email,
    "password":generate_password_hash(password),
    "role":"admin",
    "created_at": datetime.now(timezone.utc)
}

users_collection.insert_one(admin)
print("Admin account created successfully!")