"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import NotificationCenter from "../../components/NotificationCenter";
import SkillTagInput from "../../components/SkillTagInput";

const API_URL = "http://127.0.0.1:8000/api/core";

export default function PostedJobsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [jobs, setJobs] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);

    // Modal state for editing
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingJob, setEditingJob] = useState<any>(null);
    const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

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
            fetchJobs();
        }
    }, [user, isLoading]);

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

    const handleDelete = async (jobId: number) => {
        if (!confirm("Are you sure you want to delete this job posting?")) return;
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/jobs/${jobId}/`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) fetchJobs();
        } catch (err) {
            console.error("Failed to delete job:", err);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/jobs/${editingJob.id}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: editingJob.title,
                    category: editingJob.category,
                    description: editingJob.description,
                    location: editingJob.location,
                    salary_min: editingJob.salary_min,
                    salary_max: editingJob.salary_max,
                    required_skill_names: requiredSkills
                }),
            });
            if (res.ok) {
                setIsEditModalOpen(false);
                fetchJobs();
            }
        } catch (err) {
            console.error("Failed to update job:", err);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading || isDataLoading) return <div className="min-h-screen flex items-center justify-center bg-white font-outfit text-slate-400 font-bold uppercase tracking-widest animate-pulse">Loading Job Hub...</div>;

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100 shadow-sm">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden hover:opacity-90 transition-all shadow-lg shadow-indigo-50 border border-slate-50">
                        <img src="/logo.jpg" alt="JobHub" className="w-full h-full object-contain p-1" />
                    </Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">HR Management</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <Link href="/dashboard" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Dashboard</Link>
                    <NotificationCenter />
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-16">
                <div className="space-y-12">
                    <div className="flex justify-between items-end">
                        <div className="space-y-3">
                            <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Active Listings</span>
                            <h1 className="text-5xl font-extrabold text-slate-950 tracking-tight">Currently Posted Jobs</h1>
                            <p className="text-lg text-slate-500 font-medium max-w-xl">Manage all job postings across the platform. Edit details or remove listings as needed.</p>
                        </div>
                        <Link href="/dashboard" className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all">Post New Job</Link>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Job Details</th>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Category</th>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Location</th>
                                        <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {jobs.map((job) => (
                                        <tr key={job.id} className="hover:bg-slate-50/50 transition-all group">
                                            <td className="px-8 py-6">
                                                <div>
                                                    <p className="text-lg font-bold text-slate-950 tracking-tight group-hover:text-indigo-600 transition-colors">{job.title}</p>
                                                    <p className="text-xs text-slate-500 font-medium">{job.company_name}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest px-3 py-1 bg-indigo-50 rounded-lg">
                                                    {job.category}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-sm font-bold text-slate-600">{job.location} • {job.location_type}</p>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <button
                                                        onClick={() => {
                                                            setEditingJob(job);
                                                            setRequiredSkills(job.required_skills.map((s: any) => s.name));
                                                            setIsEditModalOpen(true);
                                                        }}
                                                        className="text-xs font-bold text-indigo-600 hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(job.id)}
                                                        className="text-xs font-bold text-rose-500 hover:underline"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Edit Modal */}
            {isEditModalOpen && editingJob && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)} />
                    <div className="relative bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-scale-up">
                        <div className="px-10 py-10">
                            <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-2">Edit Job Posting</h2>
                            <p className="text-slate-500 font-medium mb-8">Update the details for the {editingJob.title} position.</p>

                            <form onSubmit={handleUpdate} className="grid grid-cols-2 gap-6">
                                <div className="col-span-2 space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Job Title</label>
                                    <input
                                        type="text"
                                        value={editingJob.title}
                                        onChange={e => setEditingJob({ ...editingJob, title: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Category</label>
                                    <select
                                        value={editingJob.category}
                                        onChange={e => setEditingJob({ ...editingJob, category: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all"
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
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Location</label>
                                    <input
                                        type="text"
                                        value={editingJob.location}
                                        onChange={e => setEditingJob({ ...editingJob, location: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all"
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
                                    <textarea
                                        rows={4}
                                        value={editingJob.description}
                                        onChange={e => setEditingJob({ ...editingJob, description: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:border-indigo-600 focus:bg-white transition-all"
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Required Skills</label>
                                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                        <SkillTagInput skills={requiredSkills} onSkillsChange={setRequiredSkills} placeholder="Add a skill..." />
                                    </div>
                                </div>
                                <div className="col-span-2 flex gap-4 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="flex-1 bg-indigo-600 text-white py-4 font-bold rounded-2xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                                    >
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditModalOpen(false)}
                                        className="flex-1 bg-slate-100 text-slate-600 py-4 font-bold rounded-2xl hover:bg-slate-200 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
