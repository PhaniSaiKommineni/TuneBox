
import { useEffect, useState } from "react";
import {
    Home,
    Heart,
    ListMusic,
    Music2,
    Plus,
    LogOut,
    User
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const { logout } = useAuth();

    const [playlists, setPlaylists] = useState([]);
    const [playlistsLoading, setPlaylistsLoading] = useState(true);

    useEffect(() => {
        const fetchPlaylists = async () => {
            try {
                const response = await API.get("/playlists/");
                setPlaylists(response.data.playlists || []);
            } catch (error) {
                console.error("Error fetching playlists:", error);
            } finally {
                setPlaylistsLoading(false);
            }
        };

        fetchPlaylists();
    }, []);

    const isActive = (path) => location.pathname === path;

    const navClass = (path) =>
        `w-full flex items-center gap-3 p-3 rounded-lg transition ${
            isActive(path)
                ? "bg-purple-600 text-white"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`;

    return (
        <aside className="w-full md:w-60 bg-[#18181f] p-6 md:min-h-screen md:sticky md:top-0 md:h-screen md:overflow-y-auto">

            <h1
                className="text-3xl font-bold text-purple-400 mb-10 cursor-pointer"
                onClick={() => navigate("/")}
            >
                <Music2 className="inline mr-2" />
                TuneBox
            </h1>

            <p className="text-gray-500 uppercase text-xs mb-4">
                Menu
            </p>

            <nav className="space-y-3">

                <button
                    onClick={() => navigate("/")}
                    className={navClass("/")}
                >
                    <Home size={20} />
                    Home
                </button>

                <button
                    onClick={() => navigate("/favourites")}
                    className={navClass("/favourites")}
                >
                    <Heart size={20} />
                    Favourites
                </button>

                <button
                    onClick={() => navigate("/playlists")}
                    className={navClass("/playlists")}
                >
                    <ListMusic size={20} />
                    Playlists
                </button>

            </nav>

            <div className="mt-12">

                <button
                    onClick={() => navigate("/playlists")}
                    className="text-gray-500 uppercase text-xs mb-4 hover:text-white"
                >
                    Your Library
                </button>

                <div className="space-y-2">

                    {playlistsLoading ? (
                        <p className="text-gray-500 text-sm">
                            Loading playlists...
                        </p>
                    ) : playlists.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                            No playlists yet
                        </p>
                    ) : (
                        playlists.map((playlist) => (
                            <button
                                key={playlist.id}
                                onClick={() =>
                                    navigate(`/playlists/${playlist.id}`)
                                }
                                className="w-full text-left text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-lg text-sm truncate"
                            >
                                {playlist.name}
                            </button>
                        ))
                    )}

                </div>

                <button
                    onClick={() => navigate("/playlists")}
                    className="flex items-center gap-2 text-purple-400 mt-5 hover:text-purple-300"
                >
                    <Plus size={18} />
                    Create playlist
                </button>

            </div>

            <div className="mt-10 border-t border-white/10 pt-5 space-y-3">

                <button
                    onClick={() => navigate("/profile")}
                    className={navClass("/profile")}
                >
                    <User size={20} />
                    My Profile
                </button>

                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 p-3 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition"
                >
                    <LogOut size={20} />
                    Logout
                </button>

            </div>

        </aside>
    );
}

export default Sidebar;
