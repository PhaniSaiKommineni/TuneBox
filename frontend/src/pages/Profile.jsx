
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Shield, Save } from "lucide-react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";


function Profile() {
    const navigate = useNavigate();
    const {updateUser} = useAuth();

    const [profile, setProfile] = useState({
        username: "",
        email: "",
        role: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");


    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/profile/me");
                setProfile(response.data);
            } catch (err) {
                console.error("Profile loading failed:", err);
                setError(
                    err.response?.data?.error ||
                    "Unable to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const updateProfile = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const response = await API.put("/profile/me", {
                username: profile.username,
                email: profile.email
            });

            setProfile(response.data.user);
            updateUser(response.data.user);
            setMessage("Profile updated successfully!");
        } catch (err) {
            console.error("Profile update failed:", err);
            setError(
                err.response?.data?.error ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#101014] text-white flex items-center justify-center">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101014] text-white p-6 md:p-10">
            <div className="max-w-3xl mx-auto">

                <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={20} />
                    Back to Home
                </button>

                <h1 className="text-3xl font-bold mb-2">
                    My Profile
                </h1>

                <p className="text-gray-400 mb-8">
                    View and manage your account details.
                </p>

                <form
                    onSubmit={updateProfile}
                    className="bg-[#202029] p-6 md:p-8 rounded-2xl space-y-6"
                >
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-full bg-purple-700 flex items-center justify-center">
                            <User size={32} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold">
                                {profile.username}
                            </h2>
                            <p className="text-gray-400 text-sm capitalize">
                                {profile.role} account
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">
                            Username
                        </label>

                        <div className="flex items-center gap-3 bg-[#30303b] rounded-xl px-4">
                            <User className="text-gray-400" size={20} />
                            <input
                                type="text"
                                name="username"
                                value={profile.username}
                                onChange={handleChange}
                                required
                                className="w-full bg-transparent py-3 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">
                            Email
                        </label>

                        <div className="flex items-center gap-3 bg-[#30303b] rounded-xl px-4">
                            <Mail className="text-gray-400" size={20} />
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleChange}
                                required
                                className="w-full bg-transparent py-3 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">
                            Account Role
                        </label>

                        <div className="flex items-center gap-3 bg-[#30303b] rounded-xl px-4 py-3">
                            <Shield className="text-gray-400" size={20} />
                            <span className="capitalize">{profile.role}</span>
                        </div>
                    </div>

                    {error && (
                        <p className="text-red-400">{error}</p>
                    )}

                    {message && (
                        <p className="text-green-400">{message}</p>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 py-3 rounded-xl font-semibold"
                    >
                        <Save size={18} />
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                </form>

                <div className="bg-[#202029] p-6 md:p-8 rounded-2xl mt-8">
                    <h2 className="text-xl font-bold mb-2">
                        Security
                    </h2>

                    <p className="text-gray-400 text-sm mb-5">
                        Manage your account password.
                    </p>

                    <button
                        onClick={() => navigate("/change-password")}
                        className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-semibold"
                    >
                        Change Password
                    </button>
                </div>

            </div>
        </div>
    );
}

export default Profile;
