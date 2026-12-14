
import { createContext, useContext, useState } from "react";
import API from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(
        () => localStorage.getItem("token") || null
    );

    const login = async (email, password) => {
        const response = await API.post("/auth/login", {email, password,});
        const { token, user } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        setToken(token);
        setUser(user);

        return user;
    };

    const register = async (username, email, password) => {
        const response = await API.post("/auth/register", {
            username,
            email,
            password,
        });

        return response.data;
    };


    const updateUser = (updatedUser) => {
        const updated = {
            ...user,
            ...updatedUser
        };

        localStorage.setItem("user", JSON.stringify(updated));
        setUser(updated);
    };


    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                updateUser,
                logout,
                isAuthenticated: !!token,
                isAdmin: user?.role === "admin",
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
