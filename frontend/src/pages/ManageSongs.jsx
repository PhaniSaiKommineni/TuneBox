
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const SERVER_URL = "http://127.0.0.1:5000";

function ManageSongs() {
    const navigate = useNavigate();

    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [genreFilter, setGenreFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [editingSong, setEditingSong] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        title: "",
        artist: "",
        album: "",
        genre: "",
        audio: null,
        cover: null,
        downloads_enabled: false
    });

    const fetchSongs = async () => {
        try {
            setLoading(true);
            const response = await API.get("/songs/");
            setSongs(response.data.songs || []);
        } catch (err) {
            setError("Unable to load songs.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSongs();
    }, []);

    const genres = useMemo(() => [
        "All",
        ...new Set(songs.map(song => song.genre).filter(Boolean))
    ], [songs]);

    const filteredSongs = songs.filter(song => {
        const matchesSearch =
            song.title.toLowerCase().includes(search.toLowerCase()) ||
            song.artist.toLowerCase().includes(search.toLowerCase());

        const matchesGenre =
            genreFilter === "All" || song.genre === genreFilter;

        return matchesSearch && matchesGenre;
    });

    const resetForm = () => {
        setForm({
            title: "",
            artist: "",
            album: "",
            genre: "",
            audio: null,
            cover: null,
            downloads_enabled: false
        });
        setEditingSong(null);
        setShowForm(false);
    };

    const openEditForm = (song) => {
        setEditingSong(song);
        setForm({
            title: song.title,
            artist: song.artist,
            album: song.album || "",
            genre: song.genre || "",
            audio: null,
            cover: null,
            downloads_enabled: song.downloads_enabled
        });
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === "checkbox"
                ? checked
                : type === "file"
                    ? files[0]
                    : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!editingSong && (!form.audio || !form.cover)) {
            setError("Please select both an audio file and a cover image.");
            return;
        }

        const data = new FormData();

        data.append("title", form.title);
        data.append("artist", form.artist);
        data.append("album", form.album);
        data.append("genre", form.genre);
        data.append("downloads_enabled", form.downloads_enabled);

        if (form.audio) data.append("audio", form.audio);
        if (form.cover) data.append("cover", form.cover);

        try {
            if (editingSong) {
                await API.put(`/songs/${editingSong.id}`, data, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setSuccess("Song updated successfully!");
            } else {
                await API.post("/songs/", data, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setSuccess("Song uploaded successfully!");
            }

            resetForm();
            await fetchSongs();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        }
    };

    const handleDelete = async (song) => {
        if (!window.confirm(`Delete "${song.title}"?`)) return;

        try {
            await API.delete(`/songs/${song.id}`);
            setSuccess("Song deleted successfully!");
            setError("");
            await fetchSongs();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete song.");
        }
    };

    const toggleDownloads = async (song) => {
        const data = new FormData();
        data.append("downloads_enabled", !song.downloads_enabled);

        try {
            await API.put(`/songs/${song.id}`, data, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setSongs(prev => prev.map(item =>
                item.id === song.id
                    ? { ...item, downloads_enabled: !item.downloads_enabled }
                    : item
            ));

            setSuccess("Download permission updated.");
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update permission.");
        }
    };

    const inputClass =
        "w-full bg-[#252532] border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-purple-500";

    return (
        <div className="min-h-screen bg-[#0b0b0f] text-white p-6 md:p-10">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <div>
                    <button
                        onClick={() => navigate("/admin")}
                        className="text-purple-400 mb-3 hover:text-purple-300"
                    >
                        ← Back to Dashboard
                    </button>

                    <h1 className="text-3xl font-bold">
                        Manage Songs
                    </h1>
                    <p className="text-gray-400 mt-2">
                        Manage your TuneBox music library.
                    </p>
                </div>

                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                        setError("");
                        setSuccess("");
                    }}
                    className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg"
                >
                    + Upload Song
                </button>
            </div>

            {error && (
                <p className="bg-red-900/40 text-red-300 p-3 rounded-lg mb-4">
                    {error}
                </p>
            )}

            {success && (
                <p className="bg-green-900/40 text-green-300 p-3 rounded-lg mb-4">
                    {success}
                </p>
            )}

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-[#191923] p-6 rounded-xl mb-8 space-y-4"
                >
                    <h2 className="text-xl font-semibold">
                        {editingSong ? "Edit Song" : "Upload New Song"}
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        <input
                            className={inputClass}
                            name="title"
                            placeholder="Song Title"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />

                        <input
                            className={inputClass}
                            name="artist"
                            placeholder="Artist"
                            value={form.artist}
                            onChange={handleChange}
                            required
                        />

                        <input
                            className={inputClass}
                            name="album"
                            placeholder="Album"
                            value={form.album}
                            onChange={handleChange}
                        />

                        <input
                            className={inputClass}
                            name="genre"
                            placeholder="Genre"
                            value={form.genre}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block mb-2 text-gray-300">
                                Audio File {editingSong && "(Optional)"}
                            </label>
                            <input
                                className={inputClass}
                                type="file"
                                name="audio"
                                accept=".mp3,.wav,.ogg,.m4a,audio/*"
                                onChange={handleChange}
                                required={!editingSong}
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-gray-300">
                                Cover Image {editingSong && "(Optional)"}
                            </label>
                            <input
                                className={inputClass}
                                type="file"
                                name="cover"
                                accept=".jpg,.jpeg,.png,.webp,image/*"
                                onChange={handleChange}
                                required={!editingSong}
                            />
                        </div>
                    </div>

                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            name="downloads_enabled"
                            checked={form.downloads_enabled}
                            onChange={handleChange}
                        />
                        Allow users to download this song
                    </label>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg"
                        >
                            {editingSong ? "Save Changes" : "Upload Song"}
                        </button>

                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input
                    className={inputClass}
                    placeholder="Search by song title or artist..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    className={inputClass}
                    value={genreFilter}
                    onChange={e => setGenreFilter(e.target.value)}
                >
                    {genres.map(genre => (
                        <option key={genre} value={genre}>
                            {genre}
                        </option>
                    ))}
                </select>
            </div>

            {/* Songs List */}
            <div className="bg-[#191923] rounded-xl overflow-hidden">
                <div className="p-5 border-b border-gray-700">
                    <h2 className="text-xl font-semibold">
                        Music Library ({filteredSongs.length})
                    </h2>
                </div>

                {loading ? (
                    <p className="p-8 text-center text-gray-400">
                        Loading songs...
                    </p>
                ) : filteredSongs.length === 0 ? (
                    <p className="p-8 text-center text-gray-400">
                        No songs found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#252532] text-gray-300">
                                <tr>
                                    <th className="p-4">Song</th>
                                    <th className="p-4">Genre</th>
                                    <th className="p-4">Downloads</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSongs.map(song => (
                                    <tr
                                        key={song.id}
                                        className="border-t border-gray-800"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3 min-w-52">
                                                <img
                                                    src={`${SERVER_URL}${song.cover_url}`}
                                                    alt={song.title}
                                                    className="w-12 h-12 rounded-lg object-cover"
                                                />
                                                <div>
                                                    <p className="font-medium">
                                                        {song.title}
                                                    </p>
                                                    <p className="text-gray-400 text-sm">
                                                        {song.artist}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="p-4 text-gray-300">
                                            {song.genre || "—"}
                                        </td>

                                        <td className="p-4">
                                            <button
                                                onClick={() => toggleDownloads(song)}
                                                className={`px-3 py-2 rounded-lg text-sm ${
                                                    song.downloads_enabled
                                                        ? "bg-green-700"
                                                        : "bg-gray-700"
                                                }`}
                                            >
                                                {song.downloads_enabled
                                                    ? "Enabled"
                                                    : "Disabled"}
                                            </button>
                                        </td>

                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openEditForm(song)}
                                                    className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(song)}
                                                    className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ManageSongs;
