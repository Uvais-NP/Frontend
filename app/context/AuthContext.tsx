"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type User = {
    id: string;
    email: string;
    name: string;
    first_name: string;
    last_name: string;
    role: "USER" | "HR";
    profile_picture: string | null;
};

type AuthContextType = {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, name: string, password: string, role: "USER" | "HR", companyName?: string) => Promise<void>;
    logout: () => void;
    updateUser: (data: Partial<User>) => Promise<void>;
    refreshUser: () => Promise<void>;
    isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = "http://127.0.0.1:8000/api";

const setAuthCookie = (user: User) => {
    // Set cookie for middleware (expires in 7 days)
    const expires = new Date();
    expires.setDate(expires.getDate() + 7);
    document.cookie = `auth_token=${JSON.stringify(user)}; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
};

const clearAuthCookie = () => {
    document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        let res;
        try {
            res = await fetch(`${API_URL}/accounts/login/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: email, password }),
            });
        } catch (err) {
            throw new Error("Unable to connect to the server. Please ensure the backend is running.");
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || data.message || "Invalid credentials. Please try again.");

        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);

        // Fetch user data after login
        const userRes = await fetch(`${API_URL}/accounts/me/`, {
            headers: { "Authorization": `Bearer ${data.access}` }
        });

        if (!userRes.ok) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            throw new Error("Failed to retrieve user profile.");
        }

        const userData = await userRes.json();

        localStorage.setItem("user", JSON.stringify(userData));
        setAuthCookie(userData);
        setUser(userData);

        if (userData.role === "HR") {
            router.push("/dashboard?role=HR");
        } else {
            router.push("/dashboard");
        }
        router.refresh();
    };

    const signup = async (email: string, name: string, password: string, role: "USER" | "HR" = "USER", companyName?: string) => {
        let res;
        try {
            res = await fetch(`${API_URL}/accounts/register/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: email,
                    email: email,
                    password: password,
                    role: role,
                    first_name: name,
                    last_name: '',
                    company_name: role === "HR" ? companyName : ""
                }),
            });
        } catch (err) {
            throw new Error("Unable to connect to the server. Please ensure the backend is running.");
        }

        const data = await res.json();
        if (!res.ok) {
            const errorMsg = typeof data === 'object' ? Object.values(data).flat().join(" ") : "Signup failed";
            throw new Error(errorMsg);
        }

        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        localStorage.setItem("user", JSON.stringify(data.user));
        setAuthCookie(data.user);
        setUser(data.user);

        if (data.user.role === "HR") {
            router.push("/dashboard?role=HR");
        } else {
            router.push("/dashboard");
        }
        router.refresh();
    };

    const logout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        clearAuthCookie();
        setUser(null);
        router.push("/login");
        router.refresh();
    };

    const updateUser = async (updateData: Partial<User & { first_name?: string; last_name?: string }>) => {
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/accounts/me/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(updateData),
            });
            if (res.ok) {
                const refreshedUser = await res.json();
                localStorage.setItem("user", JSON.stringify(refreshedUser));
                setAuthCookie(refreshedUser);
                setUser(refreshedUser);
            } else {
                const error = await res.json();
                throw new Error(error.detail || "Failed to update profile.");
            }
        } catch (err) {
            console.error("Update user failed:", err);
            throw err;
        }
    };

    const refreshUser = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/accounts/me/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const refreshedUser = await res.json();
                localStorage.setItem("user", JSON.stringify(refreshedUser));
                setAuthCookie(refreshedUser);
                setUser(refreshedUser);
            }
        } catch (err) {
            console.error("Refresh user failed:", err);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, updateUser, refreshUser, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
