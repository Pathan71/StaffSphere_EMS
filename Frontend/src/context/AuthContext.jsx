import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";


const AuthContext = createContext(null)

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem("token"))
    const [loading, setLoading] = useState(true)

    const refreshSession = async () => {
        const storedToken = localStorage.getItem("token")

        if (!storedToken) {
            setUser(null)
            setToken(null)
            setLoading(false)
            return;
        }

        try {
            const { data } = await api.get("/auth/session")

            setUser(data.user)
            setToken(storedToken)
        } catch (err) {
            // Token is invalid, clear it
            console.error("Session refresh failed:", err.response?.data || err.message);
            localStorage.removeItem("token")

            setUser(null)
            setToken(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        refreshSession();
    }, [])

    const login = async (email, password, role_type) => {
        try {
            const { data } = await api.post("/auth/login", {
                email: email.trim(),
                password,
                role_type
            });

            if (!data.token) {
                throw new Error("Token was not received from server");
            }

            // Save token
            localStorage.setItem("token", data.token);

            // Update React state
            setToken(data.token);
            setUser(data.user);

            return data.user;
        } catch (err) {
            console.error("Login failed:", err.response?.data || err.message);
            throw err;
        }
    }

    const logout = async () => {
        localStorage.removeItem("token")
        setToken(null)
        setUser(null)
    }

    const value = { user, token, loading, login, logout, refreshSession }

     return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error(
            "useAuth must be used within AuthProvider"
        );
    }
    return ctx;
}