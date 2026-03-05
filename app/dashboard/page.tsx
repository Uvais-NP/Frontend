"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import SkillTagInput from "../components/SkillTagInput";
import NotificationCenter from "../components/NotificationCenter";

import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
    PieChart, Pie, Cell, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

const API_URL = "http://127.0.0.1:8000/api/core";

type Job = {
    id: number;
    title: string;
    category: string;
    description: string;
    company_name: string;
    location: string;
    job_type: string;
    salary_min: string;
    salary_max: string;
    required_skills: { name: string }[];
};

export default function Dashboard() {
    const { user, logout, isLoading } = useAuth();
    const router = useRouter();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [stats, setStats] = useState({ first: "0", second: "0" });
    const [globalSkills, setGlobalSkills] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
            return;
        }

        if (user) {
            fetchDashboardData();
        }
    }, [user, isLoading, router]);

    const fetchDashboardData = async () => {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        try {
            // Fetch Jobs
            const jobsRes = await fetch(`${API_URL}/jobs/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            let jobsData = [];
            if (jobsRes.ok) {
                jobsData = await jobsRes.json();
            }
            setJobs(Array.isArray(jobsData) ? jobsData : []);

            // Fetch Stats
            const appsRes = await fetch(`${API_URL}/applications/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            let appsData = [];
            if (appsRes.ok) {
                appsData = await appsRes.json();
            }
            const appCount = Array.isArray(appsData) ? appsData.length : 0;

            if (user?.role === "HR") {
                setStats({ first: (Array.isArray(jobsData) ? jobsData.length : 0).toString(), second: appCount.toString() });

                // Fetch Global Skills Popularity
                const skillsRes = await fetch(`${API_URL}/jobs/global_skill_popularity/`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (skillsRes.ok) {
                    const skillsData = await skillsRes.json();
                    setGlobalSkills(Array.isArray(skillsData) ? skillsData : []);
                }
            } else {
                setStats({ first: appCount.toString(), second: "0" });
            }
        } catch (err) {
            console.error("Failed to fetch dashboard data:", err);
        } finally {
            setIsDataLoading(false);
        }
    };

    const [isPostModalOpen, setIsPostModalOpen] = useState(false);
    const [newJob, setNewJob] = useState({ title: "", category: "OTHER", description: "", location: "", salary_min: "", salary_max: "" });
    const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
    const [editingJobId, setEditingJobId] = useState<number | null>(null);
    const [insightJob, setInsightJob] = useState<Job | null>(null);
    const [missingSkills, setMissingSkills] = useState<string[]>([]);
    const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
    const [complaintData, setComplaintData] = useState({ subject: "", description: "" });
    const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);

    const fetchInsight = async (jobId: number) => {
        const token = localStorage.getItem("access_token");
        // We'll use the existing match_analytics endpoint but filter for the current user
        try {
            const res = await fetch(`${API_URL}/jobs/${jobId}/match_analytics/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            // Actually, the backend doesn't have a per-user missing_skills yet on the JobPosting level, 
            // only on the Application level. Let's compute it frontend for now or use the job's required skills vs profile skills.
            // Better: Let's fetch the profile first if not cached.
            const profileRes = await fetch(`${API_URL}/profiles/me/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const profile = await profileRes.json();
            const userSkillNames = new Set(profile.skills.map((s: any) => s.name.toLowerCase()));
            const targetJob = jobs.find(j => j.id === jobId);
            if (targetJob) {
                const missing = targetJob.required_skills
                    .filter(s => !userSkillNames.has(s.name.toLowerCase()))
                    .map(s => s.name);
                setMissingSkills(missing);
                setInsightJob(targetJob);
            }
        } catch (err) {
            console.error("Insight failed:", err);
        }
    };

    const handlePostJob = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("access_token");
        try {
            const url = editingJobId ? `${API_URL}/jobs/${editingJobId}/` : `${API_URL}/jobs/`;
            const method = editingJobId ? "PATCH" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...newJob,
                    required_skill_names: requiredSkills
                }),
            });
            if (res.ok) {
                setIsPostModalOpen(false);
                setEditingJobId(null);
                setNewJob({ title: "", category: "OTHER", description: "", location: "", salary_min: "", salary_max: "" });
                setRequiredSkills([]);
                fetchDashboardData();
            }
        } catch (err) {
            console.error("Failed to post/update job:", err);
        }
    };

    const handleDeleteJob = async (jobId: number) => {
        if (!confirm("Are you sure you want to delete this job posting?")) return;
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/jobs/${jobId}/`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                fetchDashboardData();
            }
        } catch (err) {
            console.error("Failed to delete job:", err);
        }
    };

    const handleApply = async (jobId: number) => {
        const token = localStorage.getItem("access_token");
        try {
            // Check for resume first
            const profileRes = await fetch(`${API_URL}/profiles/me/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const profile = await profileRes.json();

            if (!profile.resume) {
                alert("You must upload a resume in your profile before applying for jobs.");
                router.push("/profile");
                return;
            }

            const res = await fetch(`${API_URL}/applications/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ job_posting: jobId }),
            });
            if (res.ok) {
                alert("Application submitted successfully!");
                fetchDashboardData();
            } else {
                const data = await res.json();
                alert(data.detail || "Failed to apply.");
            }
        } catch (err) {
            console.error("Failed to apply:", err);
        }
    };

    const handlePostComplaint = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("access_token");
        setIsSubmittingComplaint(true);
        try {
            const res = await fetch(`${API_URL}/complaints/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(complaintData),
            });
            if (res.ok) {
                alert("Complaint submitted successfully. HR will be notified.");
                setIsComplaintModalOpen(false);
                setComplaintData({ subject: "", description: "" });
            }
        } catch (err) {
            console.error("Failed to post complaint:", err);
        } finally {
            setIsSubmittingComplaint(false);
        }
    };

    if (isLoading || !user) {
        return <div className="min-h-screen flex items-center justify-center bg-white text-slate-400 font-outfit">Loading...</div>;
    }

    const isHR = user.role === "HR";

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            {/* Nav Bar */}
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden hover:opacity-90 transition-all shadow-lg shadow-indigo-50 border border-slate-50">
                        <img src="/logo.jpg" alt="JobHub" className="w-full h-full object-contain p-1" />
                    </Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                                {isHR ? "HR Dashboard" : "Job Seeker Dashboard"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    {!isHR && (
                        <Link href="/dashboard/find-jobs" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                            Find Jobs
                        </Link>
                    )}
                    <Link href="/profile" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                        My Profile
                    </Link>
                    {isHR && (
                        <>
                            <Link href="/dashboard/posted-jobs" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                                Posted Jobs
                            </Link>
                            <Link href="/dashboard/applicants" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors bg-indigo-50 px-4 py-2 rounded-lg">
                                All Applicants
                            </Link>
                        </>
                    )}
                    <NotificationCenter />
                    <button onClick={logout} className="text-sm font-bold text-slate-400 hover:text-rose-600 transition-colors">
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Sidebar: Role Identity & Stats */}
                    <div className="lg:col-span-4 space-y-8">
                        <section className="bg-slate-50 border border-slate-100 rounded-[32px] p-10">
                            <div className="flex items-center gap-6 mb-10">
                                <div className="w-20 h-20 bg-slate-950 rounded-[24px] flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-slate-200 overflow-hidden">
                                    {user.profile_picture ? (
                                        <img src={user.profile_picture} alt={user.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span>{user.name.charAt(0)}</span>
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">{user.name}</h2>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        {isHR ? "HR Account" : "Job Seeker Account"}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Link href="/profile" className="w-full bg-slate-950 text-white py-4 text-sm font-bold flex items-center justify-center rounded-xl hover:bg-indigo-600 transition-all">
                                    Edit My Profile
                                </Link>
                                {!isHR && (
                                    <Link href="/dashboard/applications" className="w-full bg-white border border-slate-100 text-slate-500 py-4 text-sm font-bold flex items-center justify-center rounded-xl hover:text-indigo-600 hover:border-indigo-100 transition-all">
                                        My Applications
                                    </Link>
                                )}
                            </div>
                        </section>

                        <section className="bg-slate-50 border border-slate-100 rounded-[32px] p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                    Your Overview
                                </h3>
                                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 bg-white rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-outfit">{isHR ? "Total Jobs" : "Applied"}</p>
                                    <p className="text-3xl font-extrabold text-slate-950">{stats.first}</p>
                                </div>
                                <div className="p-6 bg-white rounded-2xl border border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-outfit">{isHR ? "Applications" : "Interviews"}</p>
                                    <p className="text-3xl font-extrabold text-slate-950">{stats.second}</p>
                                </div>
                            </div>
                        </section>

                        {isHR && globalSkills.length > 0 && (
                            <section className="bg-slate-50 border border-slate-100 rounded-[32px] p-8">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8 text-center">
                                    Popular Skills Today
                                </h3>
                                <div className="h-[280px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={globalSkills} layout="vertical">
                                            <XAxis type="number" hide />
                                            <YAxis
                                                dataKey="name"
                                                type="category"
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: '700' }}
                                                width={90}
                                            />
                                            <Tooltip
                                                cursor={{ fill: 'transparent' }}
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                                            />
                                            <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={12} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right Main Area */}
                    <div className="lg:col-span-8 space-y-10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-extrabold text-slate-950 tracking-tight">
                                    Welcome, {user.name.split(' ')[0]}
                                </h1>
                                <p className="text-lg text-slate-500 font-medium">
                                    {isHR ? "Manage your hiring process and find great talent." : "Find your next job and keep track of your applications."}
                                </p>
                            </div>
                            {isHR ? (
                                <button
                                    onClick={() => setIsPostModalOpen(true)}
                                    className="bg-indigo-600 text-white px-8 py-3.5 text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 active:scale-[0.98] whitespace-nowrap"
                                >
                                    Post a New Job
                                </button>
                            ) : (
                                <Link
                                    href="/dashboard/find-jobs"
                                    className="bg-indigo-600 text-white px-8 py-3.5 text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 active:scale-[0.98] text-center whitespace-nowrap"
                                >
                                    Browse Jobs
                                </Link>
                            )}
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                                {isHR ? "Your Active Job Posts" : "Recommended for You"}
                            </h3>

                            {isDataLoading ? (
                                <div className="p-20 text-center text-slate-300 animate-pulse font-bold text-sm uppercase tracking-widest">Loading...</div>
                            ) : jobs.length === 0 ? (
                                <div className="p-16 bg-slate-50 border border-slate-100 rounded-[32px] text-center">
                                    <div className="w-16 h-16 bg-white border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <svg className="w-8 h-8 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-950 mb-3">{isHR ? "No Jobs Posted" : "No Matches Yet"}</h3>
                                    <p className="text-sm text-slate-500 max-w-xs mx-auto mb-8">
                                        {isHR ? "Ready to hire? Post your first job and start finding talent." : "Update your profile skills to get better job matches."}
                                    </p>
                                    {isHR && (
                                        <button onClick={() => setIsPostModalOpen(true)} className="bg-indigo-600 text-white px-8 py-3 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all">
                                            Post a Job
                                        </button>
                                    )}
                                </div>
                            ) : (
                                jobs.slice(0, 6).map((job: Job, i: number) => (
                                    <div key={job.id} className="bg-white border border-slate-100 p-8 rounded-[24px] shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                                        <div className="flex flex-col md:flex-row gap-8">
                                            <div className="w-14 h-14 bg-slate-950 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-slate-200 transition-all group-hover:bg-indigo-600">
                                                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="text-xl font-bold text-slate-950 hover:text-indigo-600 transition-colors tracking-tight">{job.title}</h4>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                                        {job.salary_max ? `$${Math.floor(parseFloat(job.salary_max) / 1000)}k Max` : "Negotiable"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mb-5">
                                                    <span className="text-sm font-bold text-slate-600">{job.company_name}</span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                    <span className="text-sm font-medium text-slate-400">{job.location}</span>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {job.required_skills?.slice(0, 3).map((s: { name: string }, idx: number) => (
                                                        <span key={idx} className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 py-1 bg-slate-50 rounded-lg border border-slate-100">
                                                            {s.name}
                                                        </span>
                                                    ))}
                                                    {job.required_skills?.length > 3 && <span className="text-xs text-slate-400 py-1">+{job.required_skills.length - 3} more</span>}
                                                </div>
                                            </div>
                                            <div className="md:border-l border-slate-50 md:pl-8 flex flex-col justify-center items-center">
                                                {isHR ? (
                                                    <div className="flex flex-col gap-2">
                                                        <Link
                                                            href={`/dashboard/applicants?jobId=${job.id}`}
                                                            className="bg-indigo-600 text-white px-8 py-2.5 text-sm font-bold rounded-xl shadow-lg shadow-indigo-50 hover:bg-indigo-700 transition-all text-center whitespace-nowrap"
                                                        >
                                                            Applicants
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                setEditingJobId(job.id);
                                                                setNewJob({
                                                                    title: job.title,
                                                                    category: job.category || "OTHER",
                                                                    description: job.description,
                                                                    location: job.location,
                                                                    salary_min: job.salary_min || "",
                                                                    salary_max: job.salary_max || ""
                                                                });
                                                                setRequiredSkills(job.required_skills.map(s => s.name));
                                                                setIsPostModalOpen(true);
                                                            }}
                                                            className="bg-white border border-slate-200 text-slate-600 px-8 py-2.5 text-sm font-bold rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-all"
                                                        >
                                                            Edit Job
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteJob(job.id)}
                                                            className="text-[10px] font-bold text-rose-400 uppercase tracking-tight hover:text-rose-600 transition-colors"
                                                        >
                                                            Delete Job
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-2">
                                                        <button
                                                            onClick={() => fetchInsight(job.id)}
                                                            className="px-6 py-2.5 text-xs font-bold bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm"
                                                        >
                                                            Check Fit
                                                        </button>
                                                        <button
                                                            onClick={() => handleApply(job.id)}
                                                            className="px-6 py-2.5 text-xs font-bold bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.97]"
                                                        >
                                                            Apply Now
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}

                            {!isDataLoading && jobs.length > 6 && (
                                <div className="pt-10 flex justify-center">
                                    <Link
                                        href="/dashboard/find-jobs"
                                        className="group flex items-center gap-3 px-8 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-600 hover:text-indigo-600 hover:border-indigo-100 hover:bg-white transition-all shadow-sm hover:shadow-md"
                                    >
                                        See More Jobs
                                        <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Post Job Modal */}
            {isPostModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-scale-up flex flex-col max-h-[90vh]">
                        <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">{editingJobId ? "Edit Job" : "Post a Job"}</h2>
                                <p className="text-sm font-medium text-slate-500 mt-1">{editingJobId ? "Update the details for this job post." : "Fill in the details for your new job post."}</p>
                            </div>
                            <button onClick={() => { setIsPostModalOpen(false); setEditingJobId(null); setNewJob({ title: "", category: "OTHER", description: "", location: "", salary_min: "", salary_max: "" }); setRequiredSkills([]); }} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-950">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <form onSubmit={handlePostJob} className="p-10 space-y-8 overflow-y-auto">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Job Title</label>
                                <input required placeholder="e.g. Frontend Developer" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Category</label>
                                <select
                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all"
                                    value={newJob.category}
                                    onChange={e => setNewJob({ ...newJob, category: e.target.value })}
                                >
                                    <option value="FRONTEND">Frontend Development</option>
                                    <option value="BACKEND">Backend Development</option>
                                    <option value="FULLSTACK">Fullstack Development</option>
                                    <option value="MOBILE">Mobile Development</option>
                                    <option value="AI_ML">AI & Machine Learning</option>
                                    <option value="DEVOPS">DevOps & Cloud</option>
                                    <option value="UI_UX">UI/UX Design</option>
                                    <option value="DATA_SCIENCE">Data Science</option>
                                    <option value="CYBERSECURITY">Cybersecurity</option>
                                    <option value="OTHER">Other IT Roles</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Location</label>
                                    <input required placeholder="Remote / City" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all" value={newJob.location} onChange={e => setNewJob({ ...newJob, location: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Max Salary ($)</label>
                                    <input required type="number" placeholder="100000" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all" value={newJob.salary_max} onChange={e => setNewJob({ ...newJob, salary_max: e.target.value })} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Skills Needed</label>
                                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                    <SkillTagInput
                                        skills={requiredSkills}
                                        onSkillsChange={setRequiredSkills}
                                        placeholder="Add skills..."
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Job Description</label>
                                <textarea required rows={5} placeholder="Describe the role..." className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all min-h-[140px]" value={newJob.description} onChange={e => setNewJob({ ...newJob, description: e.target.value })} />
                            </div>
                            <div className="pt-4">
                                <button type="submit" className="w-full bg-indigo-600 text-white py-4 text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98]">
                                    {editingJobId ? "Update Job" : "Post Job"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Job Insight Modal */}
            {insightJob && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-scale-up">
                        <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">Job Insights</h2>
                                <p className="text-sm font-medium text-slate-500 mt-1">Check how you match this role.</p>
                            </div>
                            <button onClick={() => setInsightJob(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400 hover:text-slate-950">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-10 space-y-8">
                            <div className="p-6 bg-indigo-600 rounded-[20px] text-white shadow-xl shadow-indigo-100">
                                <h4 className="text-lg font-bold tracking-tight mb-1">{insightJob.title}</h4>
                                <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest">{insightJob.company_name}</p>
                            </div>

                            <div className="space-y-4">
                                <h5 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Skill Analysis</h5>
                                {missingSkills.length > 0 ? (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-600 font-medium leading-relaxed">To improve your chances, you might want to learn these skills:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {missingSkills.map((s, idx) => (
                                                <span key={idx} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-4 p-5 bg-emerald-50 border border-emerald-100 rounded-2xl">
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <p className="text-sm text-emerald-700 font-bold">You have all the required skills!</p>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => { handleApply(insightJob.id); setInsightJob(null); }}
                                className="w-full bg-indigo-600 text-white py-4 text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98]"
                            >
                                Apply Now
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {isPostModalOpen && (
                // ... (Post modal code remains unchanged)
                null
            )}

            {/* Complaint Modal */}
            {isComplaintModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-scale-up flex flex-col">
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-rose-50/50">
                            <div>
                                <h2 className="text-xl font-bold text-slate-950 tracking-tight text-rose-600">File a Complaint</h2>
                                <p className="text-xs font-medium text-slate-500 mt-1">Our HR team will review your request.</p>
                            </div>
                            <button onClick={() => setIsComplaintModalOpen(false)} className="p-2 hover:bg-rose-100 rounded-xl transition-colors text-rose-400">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <form onSubmit={handlePostComplaint} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Subject</label>
                                <input
                                    required
                                    placeholder="Brief summary of the issue"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:border-rose-600 focus:bg-white transition-all"
                                    value={complaintData.subject}
                                    onChange={e => setComplaintData({ ...complaintData, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
                                <textarea
                                    required
                                    rows={4}
                                    placeholder="Please provide details..."
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:border-rose-600 focus:bg-white transition-all"
                                    value={complaintData.description}
                                    onChange={e => setComplaintData({ ...complaintData, description: e.target.value })}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmittingComplaint}
                                className="w-full bg-rose-600 text-white py-4 font-bold rounded-xl hover:bg-rose-700 transition-all disabled:opacity-50"
                            >
                                {isSubmittingComplaint ? "Sending..." : "Submit Complaint"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
