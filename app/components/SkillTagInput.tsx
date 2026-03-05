"use client";

import { useState } from "react";

interface SkillTagInputProps {
    skills: string[];
    onSkillsChange: (skills: string[]) => void;
    placeholder?: string;
}

export default function SkillTagInput({ skills, onSkillsChange, placeholder = "Add a skill (e.g. React)..." }: SkillTagInputProps) {
    const [inputValue, setInputValue] = useState("");

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            const value = inputValue.trim();
            if (value && !skills.includes(value)) {
                onSkillsChange([...skills, value]);
                setInputValue("");
            }
        } else if (e.key === "Backspace" && !inputValue && skills.length > 0) {
            onSkillsChange(skills.slice(0, -1));
        }
    };

    const removeSkill = (skillToRemove: string) => {
        onSkillsChange(skills.filter(s => s !== skillToRemove));
    };

    return (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg min-h-[50px] focus-within:ring-2 focus-within:ring-slate-900/5 focus-within:border-slate-400 transition-all">
            {skills.map((skill, index) => (
                <span key={index} className="flex items-center gap-2 pl-4 pr-3 py-1.5 bg-slate-950 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-sm">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-rose-400 transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </span>
            ))}
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={skills.length === 0 ? placeholder : ""}
                className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 min-w-[120px]"
            />
        </div>
    );
}
