# TuneBox

TuneBox is a full-stack music streaming web application. Users can create an account, browse and play songs, manage favourites, and create and manage personal playlists. The application also includes an admin area for managing music content.

## Technologies Used

### Frontend
- **React.js** – builds the user interface.
- **Vite** – frontend development server and build tool.
- **Tailwind CSS** – styling and responsive layouts.
- **React Router** – client-side navigation.
- **Axios** – communicates with the backend API.
- **Lucide React** – interface icons.

### Backend
- **Python** – backend programming language.
- **Flask** – REST API framework.
- **Flask-CORS** – enables frontend/backend cross-origin requests.
- **PyMongo** – connects the application to MongoDB.
- **PyJWT** – creates and verifies JSON Web Tokens.
- **bcrypt** – hashes passwords securely.
- **python-dotenv** – loads configuration from environment variables.

### Database and Development Tools
- **MongoDB** – stores user, song, favourite, and playlist data.
- **Visual Studio Code** – recommended code editor.
- **Postman** – useful for testing API endpoints.

## Project Structure

The main project folders are organised approximately as follows:

```text
TuneBox/
├── backend/
│   ├── routes/
│   ├── uploads/
│   │   ├── audio/
│   │   └── covers/
│   ├── app.py
│   ├── config.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── ...
```

Some filenames or folders may differ slightly depending on the current project version.

## Setup and Installation

### 1. Install the prerequisites

Install the following software before setting up the project:

- Python
- Node.js and npm
- MongoDB Community Server
- Visual Studio Code (recommended)

Make sure Python, Node.js, npm, and MongoDB are available on your system.

Check Python and Node.js installations:

```bash
python --version
node -v
npm -v
```

### 2. Set up MongoDB

1. Install and start MongoDB.
2. The application uses a MongoDB database named `tunebox_db`.
3. The application connects to MongoDB using the connection string configured in the backend `.env` file.

The database and its collections can be created automatically by MongoDB when the application first inserts data. The application uses collections for:

- `users`
- `songs`
- `favourites`
- `playlists`

### 3. Set up the backend

Open a terminal in the `backend` directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows Command Prompt:

```bash
venv\Scripts\activate
```

For Windows PowerShell, use:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

If the project does not yet contain a `requirements.txt` file, install the dependencies directly:

```bash
pip install Flask Flask-Cors pymongo PyJWT bcrypt python-dotenv
```

Create a file named `.env` in the `backend` directory and add:

```env
MONGO_URI=mongodb://localhost:27017/
SECRET_KEY=replace_this_with_a_long_random_secret
```

Use a strong, private secret key. Do not commit your real `.env` file or share its contents publicly.

Start the Flask backend:

```bash
python app.py
```

The backend should be available at:

```text
http://127.0.0.1:5000
```

Keep this terminal running.

### 4. Set up the frontend

Open a **second terminal** in the `frontend` directory:

```bash
cd frontend
```

Install the JavaScript dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

Open that address in your browser.

### 5. Add music files

The backend stores uploaded music and cover images in:

```text
backend/uploads/audio/
backend/uploads/covers/
```

Use the application's song upload functionality to add songs and their cover images. Keep the corresponding upload folders available to the backend.

## Overall Application Workflow

### 1. User registration and login

1. A new user registers through the frontend.
2. The frontend sends the registration details to the Flask API.
3. The backend hashes the password using bcrypt and stores the user in MongoDB.
4. During login, the backend verifies the submitted credentials.
5. On successful login, the backend generates a JWT.
6. The frontend uses the token as a Bearer token when making protected API requests.

Protected backend routes verify the token before allowing access. Role-based checks are also used for admin-only functionality.

### 2. Browsing and playing music

1. The frontend requests the available songs from the backend.
2. Flask retrieves song information from MongoDB and returns it to the frontend.
3. The user selects a song to play.
4. The shared music player plays the audio file served by the backend.
5. The player supports play, pause, next, previous, and volume controls.
6. The playback queue follows the song list from which the user started playback, including Home or a playlist.

### 3. Favourites

1. A logged-in user can add a song to their favourites.
2. The backend stores the favourite relationship in MongoDB.
3. The user can retrieve and manage their favourite songs.

### 4. Playlists

1. A logged-in user creates a playlist.
2. The playlist is stored in MongoDB and associated with its owner.
3. The user can view their playlists and open an individual playlist.
4. Songs can be added to or removed from a playlist.
5. The playlist name can be edited.
6. Users can delete their playlists.
7. The backend checks playlist ownership before allowing protected playlist operations.

### 5. Admin and song management

1. An authorised admin accesses the admin area.
2. The admin can manage song content through the backend API.
3. Song information is stored in MongoDB, while audio and cover files are stored in the uploads folders.
4. Users can browse available songs and download them through the application.

### 6. Profile and security

Users can access their profile information and change their password through the profile/security functionality. Password changes are handled by the backend.

## Running the Project

For normal local development, run both servers at the same time:

| Service | Command | Local address |
|---|---|---|
| Flask backend | `python app.py` (from `backend`) | `http://127.0.0.1:5000` |
| React frontend | `npm run dev` (from `frontend`) | `http://localhost:5173` |

Start MongoDB before using the application.

## Important Notes

- Do not share JWT tokens, passwords, or the backend `.env` file.
- Do not commit real secret keys to source control.
- Keep the backend upload directories available so stored audio and cover image paths continue to work.
- The commands and local addresses above describe the development setup. A production deployment will require production-grade configuration, secrets, hosting, and server settings.
