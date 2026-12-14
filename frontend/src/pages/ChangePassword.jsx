
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import API from "../api/axios";

function ChangePassword() {
    const navigate = useNavigate();

    const [passwordData, setPasswordData] = useState({
        current_password: "",
        new_password: "",
        confirm_password: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const changePassword = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (passwordData.new_password !== passwordData.confirm_password) {
            setError("New passwords do not match.");
            return;
        }

        if (passwordData.new_password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        try {
            setSaving(true);

            const response = await API.put("/profile/change-password", {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password
            });

            setMessage(response.data.message);

            setPasswordData({
                current_password: "",
                new_password: "",
                confirm_password: ""
            });

        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Unable to change password."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#101014] text-white p-6 md:p-10">
            <div className="max-w-xl mx-auto">

                <button
                    onClick={() => navigate("/profile")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={20} />
                    Back to Profile
                </button>

                <div className="bg-[#202029] p-6 md:p-8 rounded-2xl">

                    <div className="flex items-center gap-3 mb-6">
                        <LockKeyhole size={28} className="text-purple-400" />

                        <div>
                            <h1 className="text-2xl font-bold">
                                Change Password
                            </h1>
                            <p className="text-gray-400 text-sm mt-1">
                                Update your account password securely.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={changePassword} className="space-y-5">

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">
                                Current Password
                            </label>
                            <input
                                type="password"
                                name="current_password"
                                value={passwordData.current_password}
                                onChange={handleChange}
                                required
                                className="w-full bg-[#30303b] rounded-xl p-3 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">
                                New Password
                            </label>
                            <input
                                type="password"
                                name="new_password"
                                value={passwordData.new_password}
                                onChange={handleChange}
                                required
                                minLength={8}
                                className="w-full bg-[#30303b] rounded-xl p-3 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                name="confirm_password"
                                value={passwordData.confirm_password}
                                onChange={handleChange}
                                required
                                className="w-full bg-[#30303b] rounded-xl p-3 outline-none"
                            />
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
                            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 py-3 rounded-xl font-semibold"
                        >
                            {saving ? "Updating..." : "Update Password"}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}

export default ChangePassword;
