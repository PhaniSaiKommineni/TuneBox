
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ListMusic, Trash2, Play, Pause, Pencil, Check, X } from "lucide-react";
import API from "../api/axios";
import { useMusicPlayer } from "../context/MusicPlayerContext";


function PlaylistDetails() {
    const { playlistId } = useParams();
    const navigate = useNavigate();
    const {currentSong,isPlaying,playSong,togglePlay} = useMusicPlayer();

    const [playlist, setPlaylist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState("");
    const [saving, setSaving] = useState(false);
   
const fetchPlaylist = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await API.get(`/playlists/${playlistId}`);

        const playlistData = response.data;

        // Fetch the details of each song using its ID
        const songDetails = await Promise.all(
            playlistData.songs.map(async (songId) => {
                const songResponse = await API.get(`/songs/${songId}`);

                return songResponse.data.song || songResponse.data;
            })
        );

        setPlaylist({
            ...playlistData,
            songs: songDetails
        });

    } catch (err) {
        console.error("Error fetching playlist:", err);

        setError(
            err.response?.data?.error || "Failed to load playlist."
        );
    } finally {
        setLoading(false);
    }
};

    const updatePlaylistName = async () => {
        const newName = editedName.trim();

        if (!newName) {
            setError("Playlist name cannot be empty.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const response = await API.put(`/playlists/${playlistId}`, {
                name: newName
            });

            setPlaylist((prev) => ({
                ...prev,
                name: response.data.name
            }));

            setIsEditing(false);

        } catch (err) {
            console.error("Error updating playlist name:", err);

            setError(
                err.response?.data?.error ||
                "Failed to update playlist name."
            );
        } finally {
            setSaving(false);
        }
    };


    const removeSong = async (songId) => {
    try {
        await API.delete(
            `/playlists/${playlistId}/songs/${songId}`
        );

        // Update the displayed playlist immediately
        setPlaylist((prev) => ({
            ...prev,
            songs: prev.songs.filter(
                (song) => song.id !== songId
            )
        }));

    } catch (err) {
        console.error("Error removing song:", err);

        setError(
            err.response?.data?.error ||
            "Failed to remove song from playlist."
        );
    }
};


    useEffect(() => {
        fetchPlaylist();
    }, [playlistId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0b0b0f] text-white flex items-center justify-center">
                Loading playlist...
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#0b0b0f] text-white p-8">
                <button
                    onClick={() => navigate("/playlists")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
                >
                    <ArrowLeft size={20} />
                    Back to Playlists
                </button>

                <p className="text-red-400">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0b0b0f] text-white p-8">
            <div className="max-w-5xl mx-auto">

                <button
                    onClick={() => navigate("/playlists")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={20} />
                    Back to Playlists
                </button>

                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-purple-600 p-4 rounded-2xl">
                        <ListMusic size={35} />
                    </div>

                    {/* <div>
                        <h1 className="text-3xl font-bold">
                            {playlist.name}
                        </h1>

                        <p className="text-gray-400 mt-1">
                            {playlist.songs.length} songs
                        </p>
                    </div> */}

                    <div className="flex-1 min-w-0">
                        {isEditing ? (
                            <div className="flex items-center gap-2 flex-wrap">
                            <input
                                type="text"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !saving) {
                                        updatePlaylistName();
                                    }
                                    if (e.key === "Escape") {
                                        setIsEditing(false);
                                        setEditedName(playlist.name);
                                        setError("");
                                    }
                                }}
                                className="bg-[#252530] border border-gray-600 rounded-lg px-3 py-2 text-white outline-none focus:border-purple-500"
                                placeholder="Playlist name"
                            />

                                <button
                                    onClick={updatePlaylistName}
                                    disabled={saving}
                                    className="p-2 bg-green-600 hover:bg-green-500 rounded-lg disabled:opacity-50"
                                    title="Save name"
                                >
                                    <Check size={20} />
                                </button>

                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditedName(playlist.name);
                                        setError("");
                                    }}
                                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                                    title="Cancel"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-3xl font-bold">
                                    {playlist.name}
                                </h1>

                                <button
                                    onClick={() => {
                                        setEditedName(playlist.name);
                                        setIsEditing(true);
                                        setError("");
                                    }}
                                    className="p-2 text-gray-400 hover:text-white hover:bg-[#33333f] rounded-lg"
                                    title="Edit playlist name"
                                >
                                    <Pencil size={18} />
                                </button>
                            </div>
                        )}

                        <p className="text-gray-400 mt-1">
                            {playlist.songs.length} songs
                        </p>
                    </div>

                </div>

                {playlist.songs.length === 0 ? (
                    <div className="bg-[#17171f] p-10 rounded-2xl text-center">
                        <ListMusic
                            size={45}
                            className="mx-auto text-gray-500 mb-3"
                        />

                        <p className="text-gray-400">
                            This playlist is empty.
                        </p>
                    </div>
                ) : (
                   
                    <div className="space-y-3">
                        {playlist.songs.map((song) => (
                            <div
                                key={song.id}
                                className="flex items-center gap-4 bg-[#17171f] p-4 rounded-xl"
                            >
                                <button
                                    onClick={() => {
                                        if (currentSong?.id === song.id) {
                                            togglePlay();
                                        } else {
                                            playSong(song, playlist.songs);
                                        }
                                    }}
                                    className="p-3 rounded-full bg-purple-600 hover:bg-purple-500"
                                    title="Play song"
                                >
                                    {currentSong?.id === song.id && isPlaying
                                        ? <Pause size={18} />
                                        : <Play size={18} />
                                    }
                                </button>

                                <button onClick={() => removeSong(song.id)}
                                    className="p-3 rounded-full text-gray-400 hover:text-red-500 hover:bg-[#33333f]"
                                    title="Remove from playlist">
                                    <Trash2 size={20} />
                                </button>
                                {song.cover_url ? (
                                    <img
                                        src={`http://127.0.0.1:5000${song.cover_url}`}
                                        alt={song.title}
                                        className="w-14 h-14 rounded-lg object-cover"
                                    />
                                    
                                ) : (
                                    <div className="w-14 h-14 bg-purple-700 rounded-lg flex items-center justify-center">
                                        <ListMusic size={24} />
                                    </div>
                                )}

                                <div>
                                    <h3 className="font-semibold">
                                        {song.title}
                                    </h3>

                                    <p className="text-sm text-gray-400">
                                        {song.artist}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                )}

            </div>
        </div>
    );
}

export default PlaylistDetails;
