import React, { useState } from 'react';
import { resolveImageUrl } from '../utils/assetUrl';

interface ISkill {
    label: string;
    value: number;
    image: string;
}

interface HomeProps {
    data?: {
        profile?: { name: string; role: string; about?: string };
        skills?: ISkill[];
        home?: {
            badge?: string;
            title?: string;
            description?: string;
            categories?: Array<{ key: string; label: string }>;
            tenurePrefix?: string;
            tenureSuffix?: string;
            milestone?: {
                badge?: string;
                number?: string;
                highlight?: string;
                description?: string;
                stats?: Array<{ value: string; label: string }>;
                inspectHint?: string;
                timelineText?: string;
                timelineTarget?: string;
            };
            footer?: {
                stats?: Array<{ value?: string; badge?: string; label: string }>;
                cta?: {
                    label: string;
                    target: string;
                };
            };
        };
    };
}

const Home: React.FC<HomeProps> = ({ data }) => {
    const homeData = data?.home;
    const skillSet = data?.skills || [];

    const badgeText = homeData?.badge || "2014 – 2026 · PRODUCTION ENGINEERING";
    const titleText = homeData?.title || "Technical Skills";
    const descriptionText = homeData?.description || "12+ years building resilient web platforms, enterprise APIs, and cloud-native deployments. Select any technology below to inspect hands-on tenure.";

    const defaultCategories = [
        { label: `All Stack (${skillSet.length})`, key: "All Stack" },
        { label: "Frontend", key: "Frontend" },
        { label: "Backend & Data", key: "Backend & Data" },
        { label: "Cloud & DevOps", key: "Cloud & DevOps" },
    ];
    const categoryTabs = homeData?.categories
        ? homeData.categories.map(c => ({
            ...c,
            label: c.key === "All Stack" ? `${c.label} (${skillSet.length})` : c.label
        }))
        : defaultCategories;

    const [activeTab, setActiveTab] = useState<string>("All Stack");
    const [selectedSkill, setSelectedSkill] = useState<ISkill | null>(null);

    // Categorize skills
    const frontendSkills = skillSet.filter(s => 
        ['html', 'css', 'javascript', 'typescript', 'react', 'angular', 'jquery', 'karma', 'jasmine'].some(k => s.label.toLowerCase().includes(k))
    );
    const backendSkills = skillSet.filter(s => 
        ['node', 'php', 'mysql', 'wordpress'].some(k => s.label.toLowerCase().includes(k))
    );
    const cloudSkills = skillSet.filter(s => 
        ['azure', 'google', 'agile', 'scrum', 'git'].some(k => s.label.toLowerCase().includes(k))
    );

    const getFilteredSkills = () => {
        if (activeTab === "Frontend") return frontendSkills;
        if (activeTab === "Backend & Data") return backendSkills;
        if (activeTab === "Cloud & DevOps") return cloudSkills;
        return skillSet;
    };

    const currentSkills = getFilteredSkills();
    const halfLen = Math.ceil(currentSkills.length / 2);
    const leftSkills = currentSkills.slice(0, halfLen);
    const rightSkills = currentSkills.slice(halfLen);

    const milestone = homeData?.milestone || {
        badge: "CAREER MILESTONE",
        number: "12+",
        highlight: "Years Experience",
        description: "Delivering full-stack web architecture, enterprise UI systems, and cloud-ready backends from concept to production since 2014.",
        stats: [
            { value: "12 Yrs", label: "Frontend" },
            { value: "10 Yrs", label: "Backend" },
            { value: "7 Yrs", label: "Cloud Ops" }
        ],
        inspectHint: "Click any icon to inspect skill",
        timelineText: "Timeline",
        timelineTarget: "#education"
    };

    const footerData = homeData?.footer || {
        stats: [
            { value: "12+ YRS", label: "Full Stack Engineering" },
            { value: `${skillSet.length}+`, label: "Core Technologies" },
            { badge: "END-TO-END", label: "UI · API · Cloud Delivery" }
        ],
        cta: {
            label: "Explore Experience",
            target: "#experience"
        }
    };

    const tenurePrefix = homeData?.tenurePrefix || "Tenure:";
    const tenureSuffix = homeData?.tenureSuffix || "+ Years";

    const handleScroll = (e: React.MouseEvent, target: string) => {
        e.preventDefault();
        const targetId = target.replace("#", "");
        const el = document.getElementById(targetId);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <div className="w-full mx-auto px-4 py-8 max-w-7xl">
            {/* SECTION TITLE & FILTERS */}
            <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-blue-600 font-bold text-xs uppercase tracking-[0.25em] block mb-2">
                    {badgeText}
                </span>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
                    {titleText}
                </h2>
                <p className="text-slate-600 text-sm md:text-base font-medium leading-relaxed mb-8">
                    {descriptionText}
                </p>

                {/* FILTER PILLS */}
                <div className="inline-flex flex-wrap justify-center gap-2 p-1.5 bg-slate-100 border border-slate-200/80 rounded-full shadow-inner">
                    {categoryTabs.map((tab) => {
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all duration-200 ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 3-COLUMN LAYOUT: LEFT SKILLS, CENTER MILESTONE CARD, RIGHT SKILLS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
                
                {/* LEFT COLUMN SKILLS GRID */}
                <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    {leftSkills.map((skill, index) => {
                        const isSelected = selectedSkill?.label === skill.label;
                        return (
                            <div
                                key={index}
                                onClick={() => setSelectedSkill(skill)}
                                className={`group p-4 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex items-center gap-4 ${
                                    isSelected ? "border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20" : "border-slate-200/80 hover:border-blue-300"
                                }`}
                            >
                                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                    <img
                                        src={resolveImageUrl(skill.image)}
                                        alt={skill.label}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-bold text-slate-800 text-sm tracking-tight truncate group-hover:text-blue-600 transition-colors">
                                        {skill.label}
                                    </h4>
                                    <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">
                                        {tenurePrefix} {skill.value}{tenureSuffix}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* CENTER CAREER MILESTONE CARD */}
                <div className="lg:col-span-4 bg-gradient-to-b from-slate-50 to-blue-50/30 border border-blue-100/80 rounded-3xl p-8 shadow-xl relative overflow-hidden flex flex-col justify-between text-center lg:sticky lg:top-8">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl pointer-events-none"></div>
                    
                    <div>
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 mb-6">
                            <i className="fa-solid fa-trophy text-lg"></i>
                        </div>
                        
                        <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block mb-1">
                            {milestone.badge}
                        </span>
                        
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-4">
                            {milestone.number} <span className="text-blue-600 text-3xl font-bold block sm:inline">{milestone.highlight}</span>
                        </h3>
                        
                        <p className="text-slate-600 text-sm font-medium leading-relaxed mb-8">
                            {milestone.description}
                        </p>

                        <div className="grid grid-cols-3 gap-3 mb-8">
                            {(milestone.stats || []).map((stat, idx) => (
                                <div key={idx} className="p-3 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
                                    <span className="text-base font-black text-blue-600 block">{stat.value}</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">{stat.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>{selectedSkill ? `Selected: ${selectedSkill.label}` : (milestone.inspectHint || "Click any icon to inspect skill")}</span>
                        <a 
                            href={milestone.timelineTarget || "#education"} 
                            onClick={(e) => handleScroll(e, milestone.timelineTarget || "#education")}
                            className="text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
                        >
                            {milestone.timelineText || "Timeline"} <i className="fa-solid fa-arrow-right text-[10px]"></i>
                        </a>
                    </div>
                </div>

                {/* RIGHT COLUMN SKILLS GRID */}
                <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    {rightSkills.map((skill, index) => {
                        const isSelected = selectedSkill?.label === skill.label;
                        return (
                            <div
                                key={index}
                                onClick={() => setSelectedSkill(skill)}
                                className={`group p-4 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex items-center gap-4 ${
                                    isSelected ? "border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20" : "border-slate-200/80 hover:border-blue-300"
                                }`}
                            >
                                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                    <img
                                        src={resolveImageUrl(skill.image)}
                                        alt={skill.label}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-bold text-slate-800 text-sm tracking-tight truncate group-hover:text-blue-600 transition-colors">
                                        {skill.label}
                                    </h4>
                                    <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">
                                        {tenurePrefix} {skill.value}{tenureSuffix}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>

            {/* BOTTOM FOOTER METRICS & EXPLORE CTA BAR */}
            <div className="p-8 bg-white border border-slate-200/80 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full md:w-auto text-center md:text-left">
                    {(footerData.stats || []).map((stat, idx) => (
                        <div key={idx}>
                            {stat.value ? (
                                <span className="text-xl font-black text-slate-900 block">{stat.value}</span>
                            ) : stat.badge ? (
                                <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest block mb-0.5">{stat.badge}</span>
                            ) : null}
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {footerData.cta && (
                    <a
                        href={footerData.cta.target || "#experience"}
                        onClick={(e) => handleScroll(e, footerData.cta?.target || "#experience")}
                        className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl transition-all duration-200 shadow-lg shadow-blue-600/25 active:scale-[0.98] text-center whitespace-nowrap"
                    >
                        {footerData.cta.label} <i className="fa-solid fa-arrow-right ml-2 text-xs"></i>
                    </a>
                )}
            </div>
        </div>
    );
};

export default Home;
