"use client"

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "../context/AuthContext";

function SignupForm() {
    const { signup } = useAuth();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"USER" | "HR">("USER");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const roleParam = searchParams.get("role");
        if (roleParam === "USER" || roleParam === "HR") {
            setRole(roleParam);
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !name || !password) return setError("Please fill in all fields.");
        if (role === "HR" && !companyName) return setError("Company name is required for HR accounts.");

        setIsLoading(true);
        try {
            await signup(email, name, password, role, companyName);
        } catch (err: any) {
            setError(err.message || "Failed to create account. Please check your information.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-white font-outfit">
            {/* Branding Sidebar - High visibility */}
            <div className="hidden md:flex md:w-5/12 bg-indigo-600 p-16 flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-[80px]" />
                <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-indigo-400/20 rounded-full blur-[60px]" />

                <Link href="/" className="flex items-center gap-3 relative z-10 transition-transform hover:scale-105 active:scale-95 inline-flex self-start">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 font-bold text-xl shadow-lg">
                        J
                    </div>
                    <span className="text-2xl font-bold text-white tracking-tight">JobHub</span>
                </Link>

                <div className="relative z-10">
                    <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-6">
                        Join Thousands <br />Finding <span className="text-indigo-200">Work.</span>
                    </h1>
                    <p className="text-indigo-100 text-lg font-medium max-w-sm leading-relaxed">
                        Create your free account today and start applying for your dream job in seconds.
                    </p>
                </div>

                <div className="relative z-10 text-white/60 text-[10px] font-bold uppercase tracking-[0.3em]">
                    &copy; 2026 JobHub
                </div>
            </div>

            {/* Signup Form Area */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-20 py-20">
                <div className="w-full max-w-[400px] animate-fade-in">
                    <div className="space-y-10">
                        <div>
                            <h2 className="text-4xl font-extrabold text-slate-950 tracking-tight mb-3">Create Account</h2>
                            <p className="text-slate-500 font-medium">Join as {role === "HR" ? "an HR" : "a job seeker"} to get started.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Role Switcher */}
                            <div className="bg-slate-50 p-1 rounded-xl flex border border-slate-100 mb-4">
                                <button
                                    type="button"
                                    onClick={() => { setRole("USER"); setName(""); setEmail(""); setPassword(""); setCompanyName(""); setError(""); }}
                                    className={`flex-1 py-3 text-sm font-bold transition-all rounded-lg ${role === "USER" ? "bg-white text-indigo-600 shadow-md shadow-slate-200" : "text-slate-500 hover:text-slate-700"}`}
                                >
                                    Job Seeker
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setRole("HR"); setName(""); setEmail(""); setPassword(""); setCompanyName(""); setError(""); }}
                                    className={`flex-1 py-3 text-sm font-bold transition-all rounded-lg ${role === "HR" ? "bg-white text-indigo-600 shadow-md shadow-slate-200" : "text-slate-500 hover:text-slate-700"}`}
                                >
                                    HR
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Your Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="John Doe"
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white outline-none transition-all"
                                        required
                                    />
                                </div>

                                {role === "HR" && (
                                    <div className="space-y-2 animate-fade-in">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Company Name</label>
                                        <input
                                            type="text"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                            placeholder="Your Company Ltd"
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white outline-none transition-all"
                                            required
                                        />
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@email.com"
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white outline-none transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Min 8 characters"
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold rounded-xl flex items-center gap-3">
                                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-indigo-600 text-white py-4.5 rounded-xl font-bold text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 mt-4"
                            >
                                {isLoading ? "Creating account..." : "Create Account"}
                            </button>
                        </form>

                        <div className="text-center pb-8">
                            <p className="text-slate-500 text-sm font-medium">
                                Already have an account?
                                <Link href="/login" className="ml-1 text-indigo-600 font-bold hover:underline transition-all">Log In</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white text-slate-400 font-bold uppercase tracking-widest animate-pulse">Loading...</div>}>
            <SignupForm />
        </Suspense>
    );
}
