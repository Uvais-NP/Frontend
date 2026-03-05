"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import NotificationCenter from "../../components/NotificationCenter";

const API_URL = "http://127.0.0.1:8000/api/core";

export default function ApplicantsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const jobId = searchParams.get("jobId");

    const [applicants, setApplicants] = useState<any[]>([]);
    const [analytics, setAnalytics] = useState<any>(null);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [skillFilter, setSkillFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
            return;
        }
        if (user && user.role !== "HR") {
            router.push("/dashboard");
            return;
        }
        if (user) {
            fetchJobApplicants();
        }
    }, [user, isLoading, jobId, skillFilter, categoryFilter]);

    const fetchJobApplicants = async () => {
        const token = localStorage.getItem("access_token");
        try {
            // Updated to fetch all applications if jobId is not present
            const url = jobId
                ? `${API_URL}/applications/?job_posting=${jobId}${skillFilter ? `&skill=${skillFilter}` : ""}`
                : `${API_URL}/applications/${skillFilter ? `?skill=${skillFilter}` : ""}`;

            const res = await fetch(url, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();

            // Filter by category frontend for simplicity if backend filter not implemented or to preserve existing analytics logic
            const filteredData = categoryFilter === "ALL"
                ? data
                : data.filter((app: any) => app.job_category.toUpperCase().includes(categoryFilter));

            setApplicants(filteredData);

            if (jobId) {
                const analyticsRes = await fetch(`${API_URL}/jobs/${jobId}/match_analytics/`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const analyticsData = await analyticsRes.json();
                setAnalytics(analyticsData);
            } else {
                setAnalytics(null);
            }
        } catch (err) {
            console.error("Failed to fetch applicants:", err);
        } finally {
            setIsDataLoading(false);
        }
    };

    const updateStatus = async (appId: number, status: string) => {
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/applications/${appId}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                fetchJobApplicants();
            }
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };

    if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center bg-white font-outfit">Loading...</div>;

    const radarData = analytics?.skill_radar ? Object.entries(analytics.skill_radar).map(([name, value]) => ({
        subject: name,
        A: value,
        fullMark: applicants.length || 1,
    })) : [];

    const pieData = analytics?.status_pie ? Object.entries(analytics.status_pie).map(([name, value]) => ({
        name,
        value
    })) : [];

    const COLORS = ['#94a3b8', '#10b981', '#f43f5e'];

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl hover:bg-indigo-700 transition-all">J</Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">HR Dashboard</span>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <Link href="/dashboard" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Dashboard</Link>
                    <Link href="/dashboard/posted-jobs" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Posted Jobs</Link>
                    <NotificationCenter />
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-16">
                <div className="space-y-12">
                    <div className="space-y-3">
                        <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Job Analytics</span>
                        <h1 className="text-5xl font-extrabold text-slate-950 tracking-tight">{jobId ? "Review Applicants" : "All Job Applicants"}</h1>
                        <p className="text-lg text-slate-500 font-medium max-w-xl">Review and manage candidates who applied for {jobId ? "this position" : "any available positions"}.</p>
                    </div>

                    {/* Analytics Section - Only show if jobId is present */}
                    {jobId && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-slate-50 border border-slate-100 p-8 rounded-[32px] space-y-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">Required Skills Chart</h3>
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                            <PolarGrid stroke="#e2e8f0" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: '700' }} />
                                            <Radar name="Applicants" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.1} strokeWidth={3} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="bg-slate-50 border border-slate-100 p-8 rounded-[32px] space-y-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">Application Status</h3>
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={pieData} innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Applicant Table */}
                    <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden">
                        <div className="px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-6">
                            <div>
                                <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-1">Applicants</h3>
                                <p className="text-xl font-bold text-slate-950 tracking-tight">Full Applicant List</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                                <select
                                    className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:border-indigo-600 focus:bg-white outline-none transition-all cursor-pointer"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="ALL">All Categories</option>
                                    <option value="FRONTEND">Frontend</option>
                                    <option value="BACKEND">Backend</option>
                                    <option value="FULLSTACK">Fullstack</option>
                                    <option value="MOBILE">Mobile</option>
                                    <option value="AI_ML">AI & ML</option>
                                    <option value="DEVOPS">DevOps</option>
                                    <option value="UI_UX">UI/UX</option>
                                    <option value="DATA_SCIENCE">Data Science</option>
                                    <option value="CYBERSECURITY">Cybersecurity</option>
                                    <option value="OTHER">Other</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Search skills..."
                                    value={skillFilter}
                                    onChange={(e) => setSkillFilter(e.target.value)}
                                    className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white outline-none transition-all w-full md:w-48"
                                />
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{applicants.length} Candidates</span>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-y border-slate-100">
                                    <tr>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Candidate</th>
                                        {!jobId && <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Job & Company</th>}
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Match Score</th>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {applicants.map((app, i) => (
                                        <tr key={app.id} className="hover:bg-slate-50/50 transition-all duration-300 group animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-lg overflow-hidden group-hover:bg-indigo-600 transition-all duration-300">
                                                        {app.job_seeker_profile_picture ? (
                                                            <img src={app.job_seeker_profile_picture} alt={app.job_seeker_name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        ) : (
                                                            <span>{app.job_seeker_name?.charAt(0)}</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-lg font-bold text-slate-950 tracking-tight group-hover:text-indigo-600 transition-colors">{app.job_seeker_name}</p>
                                                        <p className="text-xs text-slate-500 font-medium">{app.job_seeker_email}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            {app.job_seeker_resume ? (
                                                                <a href={app.job_seeker_resume} target="_blank" className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight hover:underline">View Resume</a>
                                                            ) : (
                                                                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-tight">No Resume</span>
                                                            )}
                                                            <Link href={`/profile?seekerId=${app.job_seeker_id}`} className="text-[10px] font-bold text-slate-400 uppercase tracking-tight hover:text-slate-600">View Profile</Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            {!jobId && (
                                                <td className="px-8 py-6">
                                                    <p className="text-sm font-bold text-slate-950">{app.job_title}</p>
                                                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight">{app.job_category} • {app.company_name}</p>
                                                </td>
                                            )}
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${app.match_score}%` }} />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-950">{Math.round(app.match_score)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border ${app.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                    app.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                        'bg-slate-100 text-slate-600 border-slate-200'
                                                    }`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                    <button
                                                        onClick={() => updateStatus(app.id, 'APPROVED')}
                                                        className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 active:scale-95 transition-all"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => updateStatus(app.id, 'REJECTED')}
                                                        className="px-4 py-2 bg-white border border-slate-200 text-slate-500 text-xs font-bold rounded-lg hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 active:scale-95 transition-all"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {applicants.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-8 py-24 text-center text-slate-400 font-bold uppercase tracking-widest italic animate-pulse">
                                                No applicants found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
