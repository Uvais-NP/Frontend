"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

import SkillTagInput from "../components/SkillTagInput";
import NotificationCenter from "../components/NotificationCenter";

const API_URL = "http://127.0.0.1:8000/api/core";

export default function Profile() {
    const { user, isLoading, updateUser, refreshUser } = useAuth();
    const router = useRouter();
    const [profileData, setProfileData] = useState<any>(null);
    const [userData, setUserData] = useState<any>({ first_name: '', last_name: '', email: '' });
    const [skills, setSkills] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
            return;
        }

        if (user) {
            fetchProfile();
            setUserData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || ''
            });
        }
    }, [user, isLoading, router]);

    const fetchProfile = async () => {
        const token = localStorage.getItem("access_token");
        const endpoint = user?.role === "HR" ? "companies/me/" : "profiles/me/";
        try {
            const res = await fetch(`${API_URL}/${endpoint}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setProfileData(data);
            if (data.skills && data.skills.length > 0) {
                setSkills(data.skills.map((s: any) => s.name));
            } else if (user?.role === "HR") {
                setSkills(["Talent Acquisition", "Strategic Planning", "Technical Recruiting", "Executive Search", "HR Strategy"]);
            }
        } catch (err) {
            console.error("Failed to fetch profile:", err);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setMessage("");
        const token = localStorage.getItem("access_token");
        const isHR = user?.role === "HR";
        const endpoint = isHR ? "companies/me/" : "profiles/me/";

        const formData = new FormData();
        Object.keys(profileData).forEach(key => {
            if (key !== 'skills' && key !== 'resume' && key !== 'logo' && profileData[key] !== null) {
                formData.append(key, profileData[key]);
            }
        });

        skills.forEach(skill => formData.append('skill_names', skill));

        if (selectedFile) {
            formData.append(isHR ? 'logo' : 'profile_picture', selectedFile);
        }
        if (resumeFile) {
            formData.append('resume', resumeFile);
        }

        try {
            // Update User Details (Name & Email)
            await updateUser({
                first_name: userData.first_name,
                last_name: userData.last_name,
                email: userData.email
            });

            const res = await fetch(`${API_URL}/${endpoint}`, {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData,
            });
            if (res.ok) {
                setMessage("Profile updated successfully");
                setIsEditing(false);
                fetchProfile();
                refreshUser();
                setSelectedFile(null);
                setResumeFile(null);
                setPreviewUrl(null);
            } else {
                setMessage("Failed to update profile");
            }
        } catch (err) {
            console.error("Failed to save profile:", err);
            setMessage("Error saving profile");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteResume = async () => {
        if (!window.confirm("Are you sure you want to delete your resume?")) return;

        const token = localStorage.getItem("access_token");
        try {
            const res = await fetch(`${API_URL}/profiles/me/`, {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ resume: null }),
            });
            if (res.ok) {
                setMessage("Resume deleted successfully");
                fetchProfile();
            } else {
                setMessage("Failed to delete resume");
            }
        } catch (err) {
            console.error("Failed to delete resume:", err);
            setMessage("Error deleting resume");
        }
    };

    if (isLoading || !user) {
        return <div className="min-h-screen flex items-center justify-center bg-white text-slate-400 font-outfit">Loading...</div>;
    }

    const isHR = user.role === "HR";

    return (
        <div className="min-h-screen bg-white flex flex-col font-outfit">
            {/* Nav Bar */}
            <header className="bg-white sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-100 shadow-sm backdrop-blur-md bg-white/90">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="w-12 h-12 bg-white rounded-xl flex items-center justify-center overflow-hidden hover:opacity-90 transition-all shadow-lg shadow-indigo-50 border border-slate-50">
                        <img src="/logo.jpg" alt="JobHub" className="w-full h-full object-contain p-1" />
                    </Link>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 tracking-tight block leading-tight">JobHub</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                                {isHR ? "Recruiter Portal" : "Seeker Profile"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    <Link href="/dashboard" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                        Dashboard
                    </Link>
                    {isHR && (
                        <Link href="/dashboard/posted-jobs" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
                            Posted Jobs
                        </Link>
                    )}
                    <NotificationCenter />
                </div>
            </header>

            <main className="flex-1 max-w-5xl mx-auto w-full px-8 py-16">
                <div className="space-y-12">
                    <div className="border-b border-slate-100 pb-8">
                        <h1 className="text-4xl font-extrabold text-slate-950 tracking-tight mb-2">
                            {isHR ? "Company Profile" : "My Profile"}
                        </h1>
                        <div className="flex items-center gap-4">
                            <p className="text-lg text-slate-500 font-medium">
                                {isHR ? "Manage your company details and recruiter profile." : "Manage your personal profile and job seeker details."}
                            </p>
                            {!isEditing && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
                                >
                                    Edit Profile
                                </button>
                            )}
                            {isEditing && (
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-6 py-2 bg-slate-100 text-slate-600 text-sm font-bold rounded-lg hover:bg-slate-200 transition-all"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        {/* Left Column */}
                        <div className="lg:col-span-1 space-y-8">
                            <section className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">
                                    Account Details
                                </h3>
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">First Name</label>
                                            <input
                                                readOnly={!isEditing}
                                                value={userData.first_name}
                                                onChange={e => setUserData({ ...userData, first_name: e.target.value })}
                                                className={`w-full px-4 py-3 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-white border-slate-100 focus:border-indigo-600"} border rounded-xl font-bold text-sm text-slate-900 outline-none transition-all`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Last Name</label>
                                            <input
                                                readOnly={!isEditing}
                                                value={userData.last_name}
                                                onChange={e => setUserData({ ...userData, last_name: e.target.value })}
                                                className={`w-full px-4 py-3 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-white border-slate-100 focus:border-indigo-600"} border rounded-xl font-bold text-sm text-slate-900 outline-none transition-all`}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                                        <input
                                            readOnly={!isEditing}
                                            value={userData.email}
                                            onChange={e => setUserData({ ...userData, email: e.target.value })}
                                            className={`w-full px-4 py-3 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-white border-slate-100 focus:border-indigo-600"} border rounded-xl font-bold text-sm text-slate-900 outline-none transition-all`}
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">
                                    Profile Picture
                                </h3>
                                <div className="space-y-6">
                                    <div className="w-32 h-32 bg-white border-2 border-dashed border-slate-200 rounded-[28px] flex items-center justify-center overflow-hidden relative group">
                                        {(isHR ? profileData?.logo : profileData?.profile_picture) || previewUrl ? (
                                            <img src={previewUrl || (isHR ? profileData?.logo : profileData?.profile_picture)} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-center">
                                                <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center mx-auto mb-2 text-slate-400">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                </div>
                                            </div>
                                        )}
                                        {isEditing && (
                                            <label className="absolute inset-0 bg-indigo-600/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Update</span>
                                                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                            </label>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                        Formal profile picture
                                    </p>
                                </div>
                            </section>

                            {!isHR && (
                                <section className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">
                                        Professional Resume
                                    </h3>
                                    <div className="space-y-4">
                                        {profileData?.resume ? (
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-2xl group hover:border-indigo-600 transition-all">
                                                    <a href={profileData.resume} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 flex-1 min-w-0">
                                                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0">
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                        </div>
                                                        <div className="truncate flex-1">
                                                            <p className="text-xs font-bold text-slate-900 leading-none truncate">resume.pdf</p>
                                                            <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">Click to view</p>
                                                        </div>
                                                    </a>
                                                    {isEditing && (
                                                        <div className="flex items-center gap-1 shrink-0">
                                                            <button
                                                                type="button"
                                                                onClick={handleDeleteResume}
                                                                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                                title="Delete Resume"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : !isEditing && (
                                            <div className="flex flex-col items-center justify-center p-6 bg-white/50 border border-slate-100 border-dashed rounded-2xl text-center">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">No resume uploaded</p>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsEditing(true)}
                                                    className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest hover:text-indigo-700 underline flex items-center gap-1"
                                                >
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                                                    Upload Now
                                                </button>
                                            </div>
                                        )}
                                        {isEditing && (
                                            <div className="flex items-center justify-center w-full">
                                                <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-slate-100 border-dashed rounded-2xl cursor-pointer bg-white hover:bg-slate-50 transition-all">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{resumeFile ? resumeFile.name : "Upload New PDF"}</p>
                                                    </div>
                                                    <input type="file" className="hidden" accept=".pdf" onChange={e => setResumeFile(e.target.files?.[0] || null)} />
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Right Column */}
                        <div className="lg:col-span-2 space-y-8">
                            <section className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">
                                    {isHR ? "Company Details" : "Profile Details"}
                                </h3>
                                <div className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
                                                {isHR ? "Industry" : "Location"}
                                            </label>
                                            <input
                                                readOnly={!isEditing}
                                                value={isHR ? (profileData?.industry || "") : (profileData?.location || "")}
                                                onChange={e => setProfileData({ ...profileData, [isHR ? "industry" : "location"]: e.target.value })}
                                                placeholder={isHR ? "e.g. Technology" : "e.g. London, UK"}
                                                className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
                                                {isHR ? "Website" : "Phone Number"}
                                            </label>
                                            <input
                                                readOnly={!isEditing}
                                                value={isHR ? (profileData?.website || "") : (profileData?.phone || "")}
                                                onChange={e => setProfileData({ ...profileData, [isHR ? "website" : "phone"]: e.target.value })}
                                                placeholder={isHR ? "https://example.com" : "+1 234 567 890"}
                                                className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
                                            {isHR ? "About Company" : "Short Bio"}
                                        </label>
                                        <textarea
                                            readOnly={!isEditing}
                                            rows={5}
                                            value={profileData?.bio || ""}
                                            onChange={e => setProfileData({ ...profileData, bio: e.target.value })}
                                            placeholder={isHR ? "Describe your company..." : "Tell us a bit about yourself..."}
                                            className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all min-h-[120px]`}
                                        />
                                    </div>

                                    {!isHR && (
                                        <>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Job Title</label>
                                                    <input
                                                        readOnly={!isEditing}
                                                        value={profileData?.current_job_title || ""}
                                                        onChange={e => setProfileData({ ...profileData, current_job_title: e.target.value })}
                                                        placeholder="e.g. Senior Developer"
                                                        className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Years of Exp.</label>
                                                    <input
                                                        type="number"
                                                        readOnly={!isEditing}
                                                        value={profileData?.experience_years || ""}
                                                        onChange={e => setProfileData({ ...profileData, experience_years: e.target.value })}
                                                        placeholder="e.g. 5"
                                                        className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Education</label>
                                                    <textarea
                                                        readOnly={!isEditing}
                                                        rows={4}
                                                        value={profileData?.education || ""}
                                                        onChange={e => setProfileData({ ...profileData, education: e.target.value })}
                                                        placeholder="Your degrees..."
                                                        className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Experience</label>
                                                    <textarea
                                                        readOnly={!isEditing}
                                                        rows={4}
                                                        value={profileData?.experience || ""}
                                                        onChange={e => setProfileData({ ...profileData, experience: e.target.value })}
                                                        placeholder="Your past roles..."
                                                        className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Gender</label>
                                                    <select
                                                        disabled={!isEditing}
                                                        value={profileData?.gender || ""}
                                                        onChange={e => setProfileData({ ...profileData, gender: e.target.value })}
                                                        className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default appearance-none" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                    >
                                                        <option value="">Select Gender</option>
                                                        <option value="MALE">Male</option>
                                                        <option value="FEMALE">Female</option>
                                                        <option value="OTHER">Other</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {isHR && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Company Size</label>
                                                <input
                                                    readOnly={!isEditing}
                                                    value={profileData?.company_size || ""}
                                                    onChange={e => setProfileData({ ...profileData, company_size: e.target.value })}
                                                    placeholder="e.g. 50-100"
                                                    className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Headquarters</label>
                                                <input
                                                    readOnly={!isEditing}
                                                    value={profileData?.headquarters || ""}
                                                    onChange={e => setProfileData({ ...profileData, headquarters: e.target.value })}
                                                    placeholder="e.g. NY, USA"
                                                    className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Founded</label>
                                                <input
                                                    type="number"
                                                    readOnly={!isEditing}
                                                    value={profileData?.founded_year || ""}
                                                    onChange={e => setProfileData({ ...profileData, founded_year: e.target.value })}
                                                    placeholder="e.g. 2010"
                                                    className={`w-full px-5 py-4 ${!isEditing ? "bg-white border-transparent cursor-default" : "bg-slate-50 border-slate-100 focus:border-indigo-600 focus:bg-white"} rounded-2xl font-bold text-sm outline-none transition-all`}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">
                                    {isHR ? "Desired Skills" : "My Skills"}
                                </h3>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
                                        {isHR ? "Skills you look for" : "Add your professional skills"}
                                    </label>
                                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                        <SkillTagInput
                                            skills={skills}
                                            onSkillsChange={(newSkills) => isEditing && setSkills(newSkills)}
                                            placeholder={isEditing ? "Type a skill and press Enter..." : "Skills locked - Edit profile to change"}
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
                                <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Auto-save Enabled</span>
                                </div>

                                <div className="flex items-center gap-6">
                                    {message && (
                                        <span className={`text-xs font-bold uppercase tracking-widest animate-fade-in ${message.includes("successfully") ? "text-emerald-600" : "text-rose-600"}`}>
                                            {message}
                                        </span>
                                    )}
                                    {isEditing && (
                                        <button
                                            type="submit"
                                            disabled={isSaving}
                                            className="bg-indigo-600 text-white px-10 py-4 text-sm font-extrabold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-50"
                                        >
                                            {isSaving ? "Saving..." : "Save Changes"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
