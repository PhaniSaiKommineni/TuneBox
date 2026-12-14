
import { useEffect, useState } from "react";
import {
    Home,
    Heart,
    ListMusic,
    Music2,
    Plus,
    LogOut,
    User,
    Menu,
    X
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
    const [isOpen, setIsOpen] = useState(false);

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

    // Close mobile menu whenever the route changes
    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    const navigateTo = (path) => {
        navigate(path);
        setIsOpen(false);
    };

    const isActive = (path) => {
        if (path === "/playlists") {
            return location.pathname.startsWith("/playlists");
        }
        return location.pathname === path;
    };

    const navClass = (path) =>
        `w-full flex items-center gap-3 p-3 rounded-lg transition ${
            isActive(path)
                ? "bg-purple-600 text-white"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`;

    return (
        <>
            {/* Mobile top bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#18181f] border-b border-white/10 px-5 py-4 flex items-center gap-5">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="text-white p-2 rounded-lg hover:bg-white/10"
                    aria-label={isOpen ? "Close menu" : "Open menu"}
                >
                    {isOpen ? <X size={26} /> : <Menu size={26} />}
                </button>
                <h1
                    onClick={() => navigateTo("/")}
                    className="text-2xl font-bold text-purple-400 cursor-pointer"
                >
                    <Music2 className="inline mr-2" />
                    TuneBox
                </h1>

            </div>

            {/* Mobile overlay */}
            {isOpen && (
                <button
                    className="md:hidden fixed inset-0 z-40 bg-black/60"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close sidebar"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed top-0 left-0 z-50
                    w-72 h-screen
                    bg-[#18181f] p-6
                    overflow-y-auto
                    transform transition-transform duration-300 ease-in-out
                    md:sticky md:translate-x-0 md:w-60 md:h-screen
                    md:min-h-screen md:z-30
                    ${
                        isOpen
                            ? "translate-x-0"
                            : "-translate-x-full md:translate-x-0"
                    }
                `}
            >
                {/* Sidebar heading */}
                <div className="flex items-center justify-between mb-10">
                    <h1
                        onClick={() => navigateTo("/")}
                        className="text-3xl font-bold text-purple-400 cursor-pointer"
                    >
                        <Music2 className="inline mr-2" />
                        TuneBox
                    </h1>

                    <button
                        onClick={() => setIsOpen(false)}
                        className="md:hidden text-gray-400 hover:text-white"
                        aria-label="Close menu"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Main navigation */}
                <p className="text-gray-500 uppercase text-xs mb-4">
                    Menu
                </p>

                <nav className="space-y-3">
                    <button
                        onClick={() => navigateTo("/")}
                        className={navClass("/")}
                    >
                        <Home size={20} />
                        Home
                    </button>

                    <button
                        onClick={() => navigateTo("/favourites")}
                        className={navClass("/favourites")}
                    >
                        <Heart size={20} />
                        Favourites
                    </button>

                    <button
                        onClick={() => navigateTo("/playlists")}
                        className={navClass("/playlists")}
                    >
                        <ListMusic size={20} />
                        Playlists
                    </button>
                </nav>

                {/* User playlists */}
                <div className="mt-12">
                    <button
                        onClick={() => navigateTo("/playlists")}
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
                                        navigateTo(`/playlists/${playlist.id}`)
                                    }
                                    className="w-full text-left text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-lg text-sm truncate"
                                >
                                    {playlist.name}
                                </button>
                            ))
                        )}
                    </div>

                    <button
                        onClick={() => navigateTo("/playlists")}
                        className="flex items-center gap-2 text-purple-400 mt-5 hover:text-purple-300"
                    >
                        <Plus size={18} />
                        Create playlist
                    </button>
                </div>

                {/* Account navigation */}
                <div className="mt-10 border-t border-white/10 pt-5 space-y-3">
                    <button
                        onClick={() => navigateTo("/profile")}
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
        </>
    );
}

export default Sidebar;
