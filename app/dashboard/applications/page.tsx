"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import NotificationCenter from "../../components/NotificationCenter";

const API_URL = "http://127.0.0.1:8000/api/core";

export default function SeekerApplicationsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [applications, setApplications] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
            return;
        }
        if (user && user.role !== "USER") {
            router.push("/dashboard");
            return;
        }
        if (user) {
            fetchMyApplications();
        }
    }, [user, isLoading]);

    const fetchMyApplications = async () => {
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/applications/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setApplications(data);
        } catch (err) {
            console.error("Failed to fetch applications:", err);
        } finally {
            setIsDataLoading(false);
        }
    };

    if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center bg-white font-outfit">Loading...</div>;

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl hover:bg-indigo-700 transition-all">J</Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">Job Seeker</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <NotificationCenter />
                    <Link href="/dashboard" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Find Jobs</Link>
                </div>
            </header>

            <main className="flex-1 max-w-5xl mx-auto w-full px-8 py-16">
                <div className="space-y-12">
                    <div className="space-y-3">
                        <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Your Status</span>
                        <h1 className="text-5xl font-extrabold text-slate-950 tracking-tight">My Applications</h1>
                        <p className="text-lg text-slate-500 font-medium max-w-xl">Track your job applications and check for updates from employers.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {isDataLoading ? (
                            <div className="p-20 text-center text-sm font-bold text-slate-300 uppercase tracking-widest animate-pulse">Checking applications...</div>
                        ) : applications.length === 0 ? (
                            <div className="p-16 bg-slate-50 border border-slate-100 rounded-[32px] text-center">
                                <div className="w-20 h-20 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-6">
                                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" /></svg>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-950 tracking-tight mb-3">No Applications Yet</h3>
                                <p className="text-sm text-slate-500 font-medium max-w-xs mx-auto mb-8">You haven't applied to any jobs yet. Start searching to find your next move.</p>
                                <Link href="/dashboard" className="inline-flex bg-indigo-600 text-white px-8 py-3.5 font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">Browse All Jobs</Link>
                            </div>
                        ) : (
                            applications.map((app, i) => (
                                <div key={app.id} className="group bg-white border border-slate-100 p-8 rounded-[24px] shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                                    <div className="flex flex-col md:flex-row gap-8 items-center">
                                        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-900 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shrink-0">
                                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                        </div>
                                        <div className="flex-1 text-center md:text-left">
                                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                                                <div>
                                                    <h4 className="text-2xl font-bold text-slate-950 tracking-tight group-hover:text-indigo-600 transition-colors">{app.job_title}</h4>
                                                    <p className="text-sm font-bold text-slate-500">{app.company_name}</p>
                                                </div>
                                                <div className="flex items-center justify-center md:justify-end gap-3">
                                                    <div className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100">
                                                        {Math.round(app.match_score)}% Match
                                                    </div>
                                                    <span className={`text-[11px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border ${app.status === 'SHORTLISTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                        app.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                            'bg-slate-50 text-slate-600 border-slate-100'
                                                        }`}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-center md:justify-start gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                                <p className="text-xs font-bold text-slate-400">
                                                    Applied on {new Date(app.applied_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
