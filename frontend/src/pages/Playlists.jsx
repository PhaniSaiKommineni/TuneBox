
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ListMusic, Trash2, ArrowLeft } from "lucide-react";
import API from "../api/axios";


function Playlists() {
    const navigate = useNavigate();

    const [playlists, setPlaylists] = useState([]);
    const [playlistName, setPlaylistName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch the user's playlists
    const fetchPlaylists = async () => {
        try {
            const response = await API.get("/playlists/");
            setPlaylists(response.data.playlists || []);
        } catch (err) {
            console.error("Error fetching playlists:", err);
            setError("Failed to load playlists.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlaylists();
    }, []);

    // Create a new playlist
    const createPlaylist = async (e) => {
        e.preventDefault();

        if (!playlistName.trim()) {
            setError("Please enter a playlist name.");
            return;
        }

        try {
            setError("");
            setMessage("");

            await API.post("/playlists/", {
                name: playlistName.trim()
            });

            setPlaylistName("");
            setMessage("Playlist created successfully!");

            await fetchPlaylists();
        } catch (err) {
            console.error("Error creating playlist:", err);

            setError(
                err.response?.data?.error ||
                "Failed to create playlist."
            );
        }
    };

    // Delete a playlist
    const deletePlaylist = async (playlistId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this playlist?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await API.delete(`/playlists/${playlistId}`);

            setPlaylists((prev) =>
                prev.filter(
                    (playlist) => playlist.id !== playlistId
                )
            );

            setMessage("Playlist deleted successfully!");

        } catch (err) {
            console.error("Error deleting playlist:", err);

            setError(
                err.response?.data?.error ||
                "Failed to delete playlist."
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#0b0b0f] text-white p-8">
            <div className="max-w-5xl mx-auto">
                {/* Back to Home */}
                <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition"
                >
                    <ArrowLeft size={20} />
                    Back to Home
                </button>
                {/* Page Heading */}
                <h1 className="text-3xl font-bold mb-2">
                    My Playlists
                </h1>

                <p className="text-gray-400 mb-8">
                    Create and organise your music collections.
                </p>

                {/* Create Playlist */}
                <form
                    onSubmit={createPlaylist}
                    className="bg-[#17171f] p-6 rounded-2xl mb-8"
                >
                    <h2 className="text-xl font-semibold mb-4">
                        Create a New Playlist
                    </h2>

                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Enter playlist name"
                            value={playlistName}
                            onChange={(e) =>
                                setPlaylistName(e.target.value)
                            }
                            className="flex-1 min-w-0 bg-[#252530] p-3 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                        />

                        <button
                            type="submit"
                            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-xl"
                        >
                            <Plus size={20} />
                            Create
                        </button>
                    </div>

                    {error && (
                        <p className="text-red-400 mt-3">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="text-green-400 mt-3">
                            {message}
                        </p>
                    )}
                </form>

                {/* Playlist List */}
                <h2 className="text-xl font-semibold mb-4">
                    Your Playlists
                </h2>

                {loading ? (
                    <p className="text-gray-400">
                        Loading playlists...
                    </p>
                ) : playlists.length === 0 ? (
                    <div className="bg-[#17171f] p-10 rounded-2xl text-center">
                        <ListMusic
                            size={45}
                            className="mx-auto text-gray-500 mb-3"
                        />

                        <p className="text-gray-400">
                            You haven't created any playlists yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                        {playlists.map((playlist) => (
                            <div
                                key={playlist.id}
                                onClick={() =>
                                    navigate(`/playlists/${playlist.id}`)
                                }
                                className="relative bg-[#17171f] p-5 rounded-2xl hover:bg-[#20202b] transition cursor-pointer"
                            >

                                {/* Playlist Information */}
                                <div className="flex items-center gap-3 mb-4 pr-8">

                                    <div className="bg-purple-600 p-3 rounded-xl">
                                        <ListMusic size={24} />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-lg truncate">
                                            {playlist.name}
                                        </h3>

                                        <p className="text-sm text-gray-400">
                                            {playlist.songs.length} songs
                                        </p>
                                    </div>

                                </div>

                                {/* Delete Playlist Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deletePlaylist(playlist.id);
                                    }}
                                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-[#33333f] rounded-full transition"
                                    title="Delete playlist"
                                >
                                    <Trash2 size={18} />
                                </button>

                                {/* <p className="text-sm text-purple-400">
                                    Click to view playlist
                                </p> */}

                            </div>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default Playlists;
