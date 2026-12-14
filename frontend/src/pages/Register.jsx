
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await register(username, email, password);

            setSuccess("Registration successful! Redirecting to login...");

            setTimeout(() => {
                navigate("/login");
            }, 1200);
        } catch (err) {
            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0b0b0f] flex items-center justify-center px-4">
            <div className="w-full max-w-md bg-[#17171f] p-8 rounded-2xl border border-white/10">
                <h1 className="text-3xl font-bold text-white text-center mb-2">
                    Join TuneBox
                </h1>

                <p className="text-gray-400 text-center mb-8">
                    Create an account and enjoy your music.
                </p>

                {error && (
                    <p className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="bg-green-500/10 text-green-400 p-3 rounded-lg mb-4">
                        {success}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-gray-300 mb-2">
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Choose a username"
                            required
                            className="w-full bg-[#22222c] text-white p-3 rounded-lg outline-none border border-white/10 focus:border-purple-500"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-300 mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="w-full bg-[#22222c] text-white p-3 rounded-lg outline-none border border-white/10 focus:border-purple-500"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-300 mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            required
                            minLength={8}
                            className="w-full bg-[#22222c] text-white p-3 rounded-lg outline-none border border-white/10 focus:border-purple-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold p-3 rounded-lg transition"
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="text-gray-400 text-center mt-6">
                    Already have an account?{" "}
                    <Link to="/login" className="text-purple-400 hover:text-purple-300">
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
