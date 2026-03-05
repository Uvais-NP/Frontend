"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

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

export default function FindJobs() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [insightJob, setInsightJob] = useState<Job | null>(null);
    const [missingSkills, setMissingSkills] = useState<string[]>([]);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
            return;
        }
        fetchJobs();
    }, [user, isLoading, router]);

    const fetchJobs = async () => {
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/jobs/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setJobs(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Failed to fetch jobs:", err);
        } finally {
            setIsDataLoading(false);
        }
    };

    const fetchInsight = async (jobId: number) => {
        const token = localStorage.getItem("access_token");
        try {
            const profileRes = await fetch(`${API_URL}/profiles/me/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (profileRes.ok) {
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
            }
        } catch (err) {
            console.error("Insight failed:", err);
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
            } else {
                const data = await res.json();
                alert(data.detail || "Failed to apply.");
            }
        } catch (err) {
            console.error("Failed to apply:", err);
        }
    };

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.location.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === "ALL" || job.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center bg-white text-slate-400 font-outfit">Loading...</div>;

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100 shadow-sm backdrop-blur-md bg-white/90">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden hover:opacity-90 transition-all shadow-lg shadow-indigo-50 border border-slate-50">
                        <img src="/logo.jpg" alt="JobHub" className="w-full h-full object-contain p-1" />
                    </Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Find a Job</span>
                    </div>
                </div>
                <Link href="/dashboard" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Back to Dashboard</Link>
            </header>

            <main className="max-w-6xl mx-auto w-full px-8 py-12">
                <div className="mb-12">
                    <h1 className="text-4xl font-extrabold text-slate-950 tracking-tight mb-4">Discover Jobs</h1>
                    <p className="text-slate-500 font-medium max-w-2xl text-lg">Browse through hundreds of high-quality roles from verified companies.</p>
                </div>

                <div className="mb-10 flex flex-col md:flex-row gap-4">
                    <div className="flex-[2] relative">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search by title, company, or location..."
                            className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex-1">
                        <select
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm cursor-pointer"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="ALL">All Categories</option>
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
                </div>

                <div className="space-y-6">
                    {isDataLoading ? (
                        <div className="p-20 text-center text-slate-400 animate-pulse font-bold text-sm uppercase tracking-widest">Searching for jobs...</div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="p-20 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] text-center">
                            <h3 className="text-2xl font-bold text-slate-950 mb-2">No jobs found</h3>
                            <p className="text-sm text-slate-500 max-w-xs mx-auto">Try searching for something else or adjusting your filters.</p>
                        </div>
                    ) : (
                        filteredJobs.map((job, i) => (
                            <div key={job.id} className="bg-white border border-slate-100 p-8 rounded-[32px] shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="flex flex-col md:flex-row gap-8">
                                    <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-slate-200">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="text-2xl font-extrabold text-slate-950 tracking-tight">{job.title}</h4>
                                                <div className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                                                    {job.category || 'IT ROLE'}
                                                </div>
                                            </div>
                                            <div className="bg-emerald-50 text-emerald-700 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                                                Active Job
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 mb-6">
                                            <span className="text-sm font-bold text-slate-600">{job.company_name}</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                                            <span className="text-sm font-medium text-slate-400">{job.location}</span>
                                        </div>
                                        <p className="text-base font-medium text-slate-500 mb-6 line-clamp-2 leading-relaxed">{job.description}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {job.required_skills?.map((s, idx) => (
                                                <span key={idx} className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                                                    {s.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="md:border-l border-slate-50 md:pl-8 flex flex-col gap-3 justify-center min-w-[160px]">
                                        {user?.role === "USER" ? (
                                            <>
                                                <button
                                                    onClick={() => fetchInsight(job.id)}
                                                    className="px-6 py-3 text-xs font-bold bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm"
                                                >
                                                    Check Fit
                                                </button>
                                                <button
                                                    onClick={() => handleApply(job.id)}
                                                    className="px-6 py-3.5 text-xs font-bold bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.97]"
                                                >
                                                    Apply Now
                                                </button>
                                            </>
                                        ) : (
                                            <Link
                                                href="/dashboard"
                                                className="px-6 py-3.5 text-xs font-bold bg-slate-950 text-white rounded-xl text-center hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200"
                                            >
                                                Manage Settings
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>

            {/* Insight Modal */}
            {insightJob && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-scale-up">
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
        </div>
    );
}
