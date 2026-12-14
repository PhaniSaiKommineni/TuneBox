
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Music2, ArrowLeft, Trash2 } from "lucide-react";
import API from "../api/axios";

const SERVER_URL = "http://127.0.0.1:5000";

function Favourites() {
    const navigate = useNavigate();

    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchFavourites = async () => {
        try {
            setLoading(true);
            const response = await API.get("/favourites/");
            setSongs(response.data.favourites || []);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Unable to load favourites.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavourites();
    }, []);

    const removeFavourite = async (songId) => {
        try {
            await API.delete(`/favourites/${songId}`);

            setSongs(prev =>
                prev.filter(song => song.id !== songId)
            );
        } catch (err) {
            console.error(err);
            setError("Unable to remove favourite.");
        }
    };

    return (
        <div className="min-h-screen bg-[#101014] text-white p-6 md:p-10">

            <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 text-purple-400 mb-8"
            >
                <ArrowLeft size={20} />
                Back to Home
            </button>

            <div className="flex items-center gap-4 mb-8">
                <div className="bg-purple-700 p-4 rounded-xl">
                    <Heart size={32} />
                </div>

                <div>
                    <h1 className="text-3xl font-bold">
                        My Favourites
                    </h1>
                    <p className="text-gray-400">
                        Your personally saved songs
                    </p>
                </div>
            </div>

            {error && (
                <p className="text-red-400 mb-5">{error}</p>
            )}

            {loading ? (
                <p className="text-gray-400">
                    Loading favourites...
                </p>
            ) : songs.length === 0 ? (
                <div className="text-center py-20">
                    <Heart
                        size={55}
                        className="mx-auto text-gray-600 mb-4"
                    />
                    <h2 className="text-xl font-semibold">
                        No favourites yet
                    </h2>
                    <p className="text-gray-400 mt-2">
                        Add songs to your favourites to see them here.
                    </p>
                    <button
                        onClick={() => navigate("/")}
                        className="mt-6 bg-purple-600 px-6 py-3 rounded-lg"
                    >
                        Explore Music
                    </button>
                </div>
            ) : (
                <div className="bg-[#191923] rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-gray-700">
                        <h2 className="font-semibold">
                            {songs.length} Saved Songs
                        </h2>
                    </div>

                    <div className="divide-y divide-gray-800">
                        {songs.map(song => (
                            <div
                                key={song.id}
                                className="flex items-center gap-4 p-4 hover:bg-[#252532]"
                            >
                                {song.cover_url ? (
                                    <img
                                        src={`${SERVER_URL}/${song.cover_url.replace(/^\/+/, "")}`}
                                        alt={song.title}
                                        className="w-14 h-14 rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="w-14 h-14 bg-purple-700 rounded-lg flex items-center justify-center">
                                        <Music2 />
                                    </div>
                                )}

                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold truncate">
                                        {song.title}
                                    </h3>
                                    <p className="text-sm text-gray-400">
                                        {song.artist}
                                    </p>
                                </div>

                                <button
                                    onClick={() => removeFavourite(song.id)}
                                    title="Remove from favourites"
                                    className="p-3 text-red-400 hover:bg-red-500/10 rounded-lg"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Favourites;
