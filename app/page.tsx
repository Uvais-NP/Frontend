"use client"

import Link from "next/link";
import { useAuth } from "./context/AuthContext";
import { useEffect, useState } from "react";

export default function Home() {
    const { user } = useAuth();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit selection:bg-indigo-100 selection:text-indigo-700">
            {/* Navigation */}
            <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 px-8 py-5 flex items-center justify-between ${scrolled ? 'bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm' : 'bg-transparent'}`}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-100">
                        J
                    </div>
                    <span className="text-2xl font-bold text-slate-950 tracking-tight">JobHub</span>
                </div>

                <div className="flex items-center gap-8">
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">Features</a>
                        <a href="#about" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">About Us</a>
                    </div>
                    {user ? (
                        <Link href="/dashboard" className="bg-slate-950 text-white px-6 py-2.5 text-sm font-semibold rounded-lg hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200">
                            Go to Dashboard
                        </Link>
                    ) : (
                        <div className="flex items-center gap-5">
                            <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors">
                                Log In
                            </Link>
                            <Link href="/signup" className="bg-indigo-600 text-white px-6 py-2.5 text-sm font-semibold rounded-lg shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.05] active:scale-95 transition-all text-center">
                                Join Now
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <main className="flex-1 flex flex-col pt-32 relative overflow-hidden">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50 rounded-full blur-[100px] -z-10 opacity-60" />
                <div className="absolute bottom-20 left-0 w-[300px] h-[300px] bg-blue-50 rounded-full blur-[100px] -z-10 opacity-60" />

                <div className="max-w-7xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[70vh] py-20">
                    <div className="space-y-10 animate-fade-in">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-sm font-bold">
                            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                            Over 10,000+ Active Jobs Today
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-950 leading-[1.1] tracking-tight">
                            Find Your <span className="text-indigo-600">Dream Job</span> in Seconds.
                        </h1>
                        <p className="text-lg text-slate-600 font-medium max-w-lg leading-relaxed">
                            Join thousands of people finding great jobs at top companies. Easy, fast, and completely free for job seekers.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
                            <Link href="/signup?role=USER" className="w-full sm:w-auto bg-indigo-600 text-white px-10 py-4 font-bold text-lg rounded-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all text-center">
                                I'm a Job Seeker
                            </Link>
                            <Link href="/signup?role=HR" className="w-full sm:w-auto bg-white border-2 border-slate-100 text-slate-900 px-10 py-4 font-bold text-lg rounded-xl shadow-sm hover:border-indigo-600 hover:text-indigo-600 transition-all text-center">
                                I'm an HR
                            </Link>
                        </div>

                        <div className="pt-8 flex items-center gap-10 opacity-50 grayscale">
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Trusted By:</span>
                            <span className="text-sm font-bold text-slate-900 font-serif">TechNexus</span>
                            <span className="text-sm font-bold text-slate-900 font-serif">AeroScale</span>
                            <span className="text-sm font-bold text-slate-900 font-serif">GlobalLogic</span>
                        </div>
                    </div>

                    <div className="relative animate-fade-in-up">
                        <div className="absolute inset-0 bg-indigo-500/5 blur-[50px] rounded-[40px]" />
                        <div className="relative bg-white border border-slate-100 p-3 rounded-[32px] shadow-2xl">
                            <img
                                src="/professional_career_hero.png"
                                alt="Job Search Illustration"
                                className="rounded-[24px] w-full h-auto shadow-sm"
                            />
                            {/* Simple Achievement Card */}
                            <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-2xl border border-slate-50 shadow-2xl max-w-[220px]">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900">Great Match!</span>
                                </div>
                                <p className="text-xs font-medium text-slate-500">You just matched with 5 new companies based on your skills.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Section */}
                <section id="features" className="py-32 bg-slate-50">
                    <div className="max-w-7xl mx-auto px-8">
                        <div className="text-center max-w-3xl mx-auto space-y-4 mb-20">
                            <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Why Choose Us</span>
                            <h2 className="text-4xl font-extrabold text-slate-950 tracking-tight">Easiest Way to Build Your Career</h2>
                            <p className="text-lg text-slate-500 font-medium">Simple tools to help you find work or hire the right people quickly.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {[
                                { title: "Simple Matches", desc: "We show you the best jobs based on your skills and experience.", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
                                { title: "Clear Analytics", desc: "See who's viewing your profile and track all your applications easily.", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
                                { title: "Safe & Secure", desc: "Your data is always private and protected by the latest security.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" }
                            ].map((feature, i) => (
                                <div key={i} className="bg-white p-10 rounded-3xl border border-slate-100 hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                                        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={feature.icon} /></svg>
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-xl font-bold text-slate-950">{feature.title}</h3>
                                        <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-slate-950 py-20 px-8 text-white">
                <div className="max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-16 pb-20 border-b border-white/10">
                        <div className="col-span-2 space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-950 font-bold text-xl">J</div>
                                <span className="text-2xl font-bold text-white tracking-tight">JobHub</span>
                            </div>
                            <p className="text-slate-400 max-w-sm leading-relaxed font-medium">
                                We make it easy for talented people to find their next move and for companies to grow their teams.
                            </p>
                        </div>
                        <div className="space-y-6">
                            <h4 className="text-sm font-bold text-white uppercase tracking-widest">Jobs</h4>
                            <ul className="space-y-3">
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Find a Job</a></li>
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Career Blog</a></li>
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Help Center</a></li>
                            </ul>
                        </div>
                        <div className="space-y-6">
                            <h4 className="text-sm font-bold text-white uppercase tracking-widest">Connect</h4>
                            <ul className="space-y-3">
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Contact Us</a></li>
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">LinkedIn</a></li>
                                <li><a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Twitter</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-10 text-center text-slate-600 text-xs font-medium uppercase tracking-widest">
                        &copy; 2026 JobHub. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
