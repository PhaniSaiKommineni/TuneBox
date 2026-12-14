
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [totalSongs, setTotalSongs] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPlaylists, setTotalPlaylists] = useState(0);

    useEffect(() => {
        const fetchSongs = async () => {
            try {
                const response = await API.get("/songs/");
                setTotalSongs(response.data.songs.length);
            } catch (error) {
                console.error("Unable to fetch songs:", error);
            }
        };

        fetchSongs();
    }, []);

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const response = await API.get("/admin/dashboard");

                setTotalUsers(response.data.total_users);
                setTotalPlaylists(response.data.total_playlists);
            } catch (error) {
                console.error("Unable to fetch dashboard statistics:", error);
            }
        };

        fetchDashboardStats();
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-[#0b0b0f] text-white flex">

            {/* Sidebar */}
            <aside className="w-64 bg-[#15151d] p-6">
                <h1 className="text-2xl font-bold text-purple-400 mb-10">
                    TuneBox
                </h1>

                <nav className="space-y-4">
                    <button className="block w-full text-left p-3 rounded-lg bg-purple-600">
                        Dashboard
                    </button>

                    <button
                        onClick={() => navigate("/admin/songs")}
                        className="block w-full text-left p-3 rounded-lg hover:bg-[#252532]"
                    >
                        Manage Songs
                    </button>

                    <button
                        onClick={handleLogout}
                        className="block w-full text-left p-3 rounded-lg hover:bg-red-600 mt-10"
                    >
                        Logout
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8">

                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-3xl font-bold">
                            Admin Dashboard
                        </h2>
                        <p className="text-gray-400 mt-2">
                            Welcome back, {user?.username || user?.name || "Admin"}
                        </p>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div className="bg-[#191923] p-6 rounded-xl">
                        <p className="text-gray-400">Total Songs</p>
                        <h3 className="text-3xl font-bold mt-3">
                            {totalSongs}
                        </h3>
                    </div>

                    <div className="bg-[#191923] p-6 rounded-xl">
                        <p className="text-gray-400">Total Users</p>
                        <h3 className="text-3xl font-bold mt-3">
                            {totalUsers}
                        </h3>
                    </div>

                    <div className="bg-[#191923] p-6 rounded-xl">
                        <p className="text-gray-400">Total Playlists</p>
                        <h3 className="text-3xl font-bold mt-3">
                            {totalPlaylists}
                        </h3>
                    </div>

                </div>

                <div className="mt-10 bg-[#191923] p-6 rounded-xl">
                    <h3 className="text-xl font-semibold mb-4">
                        Quick Actions
                    </h3>

                    <button
                        onClick={() => navigate("/admin/songs")}
                        className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg"
                    >
                        Manage Music Library
                    </button>
                </div>

            </main>
        </div>
    );
}

export default AdminDashboard;
