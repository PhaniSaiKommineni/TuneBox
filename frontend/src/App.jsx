
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";

import MainLayout from "./layouts/MainLayout";

import HomePage from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import ManageSongs from "./pages/ManageSongs";
import Favourites from "./pages/Favourites";
import Playlists from "./pages/Playlists";
import PlaylistDetails from "./pages/PlaylistDetails";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Normal user routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/favourites" element={<Favourites />} />
                        <Route path="/playlists" element={<Playlists />} />
                        <Route path="/playlists/:playlistId" element={<PlaylistDetails />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/change-password" element={<ChangePassword />} />
                    </Route>
                </Route>

                {/* Admin routes - no sidebar or music player */}
                <Route element={<ProtectedRoute adminOnly />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/songs" element={<ManageSongs />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
