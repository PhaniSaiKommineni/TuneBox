import { useState, useEffect, } from "react";
import {
    Home, Compass, Heart, ListMusic, Search,
    Play, Pause, Music2, Plus, LogOut, User,
    Download
} from "lucide-react";
import { useMusicPlayer } from "../context/MusicPlayerContext";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";


const SERVER_URL = "http://127.0.0.1:5000";

function HomePage() {
    const [songs, setSongs] = useState([]);
    
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favouriteIds, setFavouriteIds] = useState([]);
    const [showPlaylistModal, setShowPlaylistModal] = useState(false);
    const [playlists, setPlaylists] = useState([]);
    const [playlistsLoading, setPlaylistsLoading] = useState(true);
    const [selectedSong, setSelectedSong] = useState(null);
    const [playlistMessage, setPlaylistMessage] = useState("");
    const [playlistError, setPlaylistError] = useState("");
    const navigate = useNavigate();

    const { user, logout } = useAuth();
    const { currentSong, isPlaying, playSong } = useMusicPlayer();

    // Fetch songs from Flask
    useEffect(() => {
        const fetchSongs = async () => {
            try {
                const response = await API.get("/songs/");
                setSongs(response.data.songs || response.data);

                const songList = response.data.songs || response.data;

            } catch (err) {
                console.error("Error fetching songs:", err);
                setError("Unable to load songs. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchSongs();
    }, []);

    
    const filteredSongs = songs.filter((song) =>
        `${song.title} ${song.artist}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    useEffect(() => {
        const fetchFavourites = async () => {
            try {
                const response = await API.get("/favourites/");

                const ids = (response.data.favourites || [])
                    .map(song => song.id);

                setFavouriteIds(ids);
            } catch (err) {
                console.error("Error fetching favourites:", err);
            }
        };

        fetchFavourites();
    }, []);

    // Fetch user's playlists
    useEffect(() => {
        const fetchPlaylists = async () => {
            try {
                const response = await API.get("/playlists/");
                setPlaylists(response.data.playlists || []);
            } catch (err) {
                console.error("Error fetching playlists:", err);
            } finally {
                setPlaylistsLoading(false);
            }
        };

        fetchPlaylists();
    }, []);

    const toggleFavourite = async (song) => {
        const isFavourite = favouriteIds.includes(song.id);

        try {
            if (isFavourite) {
                await API.delete(`/favourites/${song.id}`);

                setFavouriteIds(prev =>
                    prev.filter(id => id !== song.id)
                );
            } else {
                await API.post(`/favourites/${song.id}`);

                setFavouriteIds(prev => [...prev, song.id]);
            }
        } catch (err) {
            console.error("Favourite update failed:", err);
        }
    };

    // Open playlist selection
    const openPlaylistModal = async (song) => {
        setSelectedSong(song);
        setPlaylistMessage("");
        setPlaylistError("");

        try {
            const response = await API.get("/playlists/");
            setPlaylists(response.data.playlists || []);
            setShowPlaylistModal(true);
        } catch (err) {
            console.error("Failed to fetch playlists:", err);
            setPlaylistError("Unable to load your playlists.");
            setShowPlaylistModal(true);
        }
    };

    // Add song to selected playlist
    const addSongToPlaylist = async (playlistId) => {
        try {
            await API.post(
                `/playlists/${playlistId}/songs/${selectedSong.id}`
            );

            setPlaylistMessage("Song added to playlist successfully!");
            setPlaylistError("");
        } catch (err) {
            console.error("Failed to add song:", err);

            setPlaylistError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to add song to playlist."
            );
            setPlaylistMessage("");
        }
    };

    const downloadSong = async (song) => {
        try {
            const response = await API.get(
                `/songs/${song.id}/download`,
                { responseType: "blob" }
            );

            const blob = new Blob([response.data]);
            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `${song.title}.mp3`;

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);

        } catch (error) {
            console.error("Song download failed:", error);
            alert(
                error.response?.status === 403
                    ? "Downloads are disabled for this song."
                    : "Unable to download this song."
            );
        }
    };


    return (
        <div className="min-h-screen bg-[#101014] text-white flex flex-col md:flex-row">

            {/* Sidebar */}
            <aside className="w-full md:w-60 bg-[#18181f] p-6 md:min-h-screen">

                <h1 className="text-3xl font-bold text-purple-400 mb-10">
                    <Music2 className="inline mr-2" />
                    TuneBox
                </h1>

                <p className="text-gray-500 text-xs uppercase mb-4">
                    Menu
                </p>
                
                <nav className="space-y-3">

                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center gap-3 w-full bg-purple-600 p-3 rounded-xl"
                    >
                        <Home size={20} /> Home
                    </button>

                    {/* <button
                        className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white"
                    >
                        <Compass size={20} /> Explore
                    </button> */}

                    <button
                        onClick={() => navigate("/favourites")}
                        className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white"
                    >
                        <Heart size={20} /> Favourites
                    </button>

                    <button
                        onClick={() => navigate("/playlists")}
                        className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white"
                    >
                        <ListMusic size={20} /> Playlists
                    </button>

                </nav>

                <div className="mt-12">

                    <button
                        onClick={() => navigate("/playlists")}
                        className="text-gray-500 text-xs uppercase mb-4 hover:text-purple-400"
                    >
                        Your library
                    </button>

                    <div className="space-y-2">

                        {playlistsLoading ? (
                            <p className="text-gray-500 text-sm">
                                Loading playlists...
                            </p>
                        ) : playlists.length === 0 ? (
                            <p className="text-gray-500 text-sm">
                                No playlists yet.
                            </p>
                        ) : (
                            playlists.map((playlist) => (
                                <button
                                    key={playlist.id}
                                    onClick={() => navigate(`/playlists/${playlist.id}`)}
                                    className="flex items-center gap-3 w-full p-2 rounded-lg text-gray-400 hover:text-white hover:bg-[#252530] text-left"
                                >
                                    <ListMusic size={18} className="text-purple-400 shrink-0" />

                                    <span className="truncate">
                                        {playlist.name}
                                    </span>
                                </button>
                            ))
                        )}

                    </div>

                    <button
                        onClick={() => navigate("/playlists")}
                        className="flex items-center gap-3 text-gray-400 hover:text-purple-400 mt-4"
                    >
                        <Plus size={18} />
                        Create playlist
                    </button>

                </div>


                {/* <div className="mt-12">

                    <button
                        onClick={() => navigate("/playlists")}
                        className="text-gray-500 text-xs uppercase mb-4 hover:text-purple-400"
                    >
                        Your library
                    </button>

                    <button
                        onClick={() => navigate("/playlists")}
                        className="flex items-center gap-3 text-gray-400 hover:text-white"
                    >
                        <Plus size={20} /> Create playlist
                    </button>

                </div> */}
                
                <div className="mt-10 border-t border-white/10 pt-5">
                    <p className="text-gray-400 text-sm mb-3">
                        <button onClick={() => navigate("/profile")}
                            className="flex items-center gap-3 text-gray-400 hover:text-purple-400 mb-5">
                            <User size={18} />
                            My Profile
                        </button>
                        {/* {user?.username || "User"} */}
                        
                    </p>

                    <button
                        onClick={logout}
                        className="flex items-center gap-3 text-gray-400 hover:text-red-400"
                    >
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 p-5 md:p-8 pb-40">

                <header className="flex flex-col md:flex-row gap-4 justify-between md:items-center mb-10">
                    <div>
                        <p className="text-gray-400">Welcome back! {user?.username || "User"}</p>

                        <h2 className="text-3xl font-bold mt-1">
                            Discover your music
                        </h2>
                    </div>

                    <div className="flex items-center bg-[#22222b] rounded-xl px-4 py-3 md:w-80">
                        <Search className="text-gray-400" size={20} />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search songs or artists..."
                            className="bg-transparent outline-none ml-3 w-full text-white"
                        />
                    </div>
                </header>

                {/* Featured section */}
                <section className="mb-10">
                    <div className="rounded-3xl p-8 md:p-12 bg-linear-to-r from-purple-900 to-indigo-700">

                        <p className="text-purple-200 uppercase text-sm tracking-widest">
                            Your music destination
                        </p>

                        <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4">
                            Feel every beat.
                        </h2>

                        <p className="text-purple-100 mb-7">
                            Discover music that matches your mood.
                        </p>

                        <button
                            onClick={() => {
                                if (songs.length > 0) {
                                    playSong(songs[0], songs);
                                }
                            }}
                            disabled={songs.length === 0}
                            className="bg-white text-purple-900 px-7 py-3 rounded-full font-bold hover:bg-purple-100 disabled:opacity-50"
                        >
                            <Play size={18} className="inline mr-2" />
                            Start listening
                        </button>
                    </div>
                </section>

                {/* Song list */}
                <section className="pb-20">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">
                            Popular songs
                        </h2>

                        <span className="text-gray-400 text-sm">
                            {filteredSongs.length} songs
                        </span>
                    </div>

                    {loading && (
                        <p className="text-gray-400 py-8">
                            Loading songs...
                        </p>
                    )}

                    {error && (
                        <p className="text-red-400 py-8">
                            {error}
                        </p>
                    )}

                    {!loading && !error && (
                        <div className="space-y-3">
                            {filteredSongs.map((song) => (
                                <div
                                    key={song.id}
                                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#22222b] transition"
                                >
                                    {song.cover_url ? (
                                        <img
                                            src={`${SERVER_URL}${song.cover_url}`}
                                            alt={song.title}
                                            className="w-14 h-14 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="bg-purple-700 w-14 h-14 rounded-lg flex items-center justify-center">
                                            <Music2 size={25} />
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
                                    
                                    <button onClick={() => downloadSong(song)}
                                        disabled={!song.downloads_enabled}
                                        className="p-3 rounded-full hover:bg-[#33333f] disabled:opacity-30 disabled:cursor-not-allowed"
                                        title={
                                            song.downloads_enabled
                                                ? "Download song"
                                                : "Downloads disabled"
                                        }
                                    >
                                        <Download size={20} className="text-gray-400" />
                                    </button>

                                    <div className="flex items-center gap-2">

                                        <button
                                            onClick={() => toggleFavourite(song)}
                                            className="p-3 rounded-full hover:bg-[#33333f]"
                                            title={
                                                favouriteIds.includes(song.id)
                                                    ? "Remove from favourites"
                                                    : "Add to favourites"
                                            }
                                        >
                                            <Heart
                                                size={20}
                                                className={
                                                    favouriteIds.includes(song.id)
                                                        ? "text-red-500 fill-red-500"
                                                        : "text-gray-400"
                                                }
                                            />
                                        </button>

                                        <button onClick={() => openPlaylistModal(song)}
                                            className="p-3 rounded-full hover:bg-[#33333f]"
                                            title="Add to playlist"
                                        >
                                            <Plus size={20} className="text-purple-400" />
                                        </button>

                                        <button
                                            onClick={() => playSong(song, songs)}
                                            className="p-3 bg-purple-600 rounded-full hover:bg-purple-500"
                                        >
                                            {currentSong?.id === song.id && isPlaying
                                                ? <Pause size={17} />
                                                : <Play size={17} />}
                                        </button>

                                    </div>
                                    
                                </div>
                            ))}

                            {filteredSongs.length === 0 && (
                                <p className="text-gray-400 py-8 text-center">
                                    No songs found.
                                </p>
                            )}
                        </div>
                    )}
                </section>
            </main>

            {/* Add to Playlist Modal */}
            {showPlaylistModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#202029] w-full max-w-md p-6 rounded-2xl">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold">
                                Add to Playlist
                            </h2>

                            <button
                                onClick={() => setShowPlaylistModal(false)}
                                className="text-gray-400 hover:text-white text-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <p className="text-gray-400 mb-4">
                            Song: {selectedSong?.title}
                        </p>

                        {playlistError && (
                            <p className="text-red-400 mb-3">
                                {playlistError}
                            </p>
                        )}

                        {playlistMessage && (
                            <p className="text-green-400 mb-3">
                                {playlistMessage}
                            </p>
                        )}

                        {playlists.length === 0 ? (
                            <p className="text-gray-400">
                                You haven't created any playlists yet.
                            </p>
                        ) : (
                            <div className="space-y-3 max-h-60 overflow-y-auto">
                                {playlists.map((playlist) => (
                                    <button
                                        key={playlist.id}
                                        onClick={() =>
                                            addSongToPlaylist(playlist.id)
                                        }
                                        className="w-full flex items-center gap-3 p-3 bg-[#30303b] hover:bg-purple-700 rounded-xl text-left"
                                    >
                                        <ListMusic size={20} />

                                        <span>{playlist.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* Music player */}
            {/* <footer className="fixed bottom-0 left-0 right-0 z-50 w-full bg-[#202029] border-t border-gray-700 p-4">
                <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4 z-0">

                    <div className="flex items-center gap-3 min-w-0">
                        {currentSong?.cover_url ? (
                            <img
                                src={`${SERVER_URL}${currentSong.cover_url}`}
                                alt={currentSong.title}
                                className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                        ) : (
                            <div className="bg-purple-700 w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
                                <Music2 />
                            </div>
                        )}

                        <div className="min-w-0">
                            <p className="font-semibold truncate">
                                {currentSong?.title || "No song selected"}
                            </p>

                            <p className="text-gray-400 text-sm">
                                {currentSong?.artist || "Select a song"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={previousSong}
                            disabled={!currentSong}
                        >
                            <SkipBack />
                        </button>

                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            disabled={!currentSong}
                            className="bg-white text-black p-3 rounded-full"
                        >
                            {isPlaying ? <Pause /> : <Play />}
                        </button>

                        <button
                            onClick={nextSong}
                            disabled={!currentSong}
                        >
                            <SkipForward />
                        </button>
                    </div>

                    <div className="hidden md:flex items-center gap-2 text-gray-400">
                        <Volume2 size={20} />

                        <input
                            type="range"
                            min="0"
                            max="100"
                            defaultValue="70"
                            onChange={(e) => {
                                if (audioRef.current) {
                                    audioRef.current.volume =
                                        Number(e.target.value) / 100;
                                }
                            }}
                        />
                    </div>
                </div>

                <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={nextSong}
                />
            </footer> */}
        </div>
    );
}

export default HomePage;
