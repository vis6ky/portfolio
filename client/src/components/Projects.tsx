import React, { useState, useEffect } from "react";
import { resolveImageUrl } from "../utils/assetUrl";

interface ProjectItem {
    title: string;
    image: string;
    description?: string;
    value?: string;
    tag: string[];
}

interface ProjectsProps {
    data?: {
        projects?: ProjectItem[];
        projectsContent?: {
            badge?: string;
            title?: string;
            description?: string;
            drawerBadge?: string;
            architectureHeading?: string;
            technologiesHeading?: string;
            productionStatus?: string;
            selectRowHint?: string;
            emptyState?: string;
        };
    };
}

const Projects: React.FC<ProjectsProps> = ({ data }) => {
    const projects = data?.projects || [];
    const projContent = data?.projectsContent;

    const badgeText = projContent?.badge || "Showcase";
    const titleText = projContent?.title || "My Work";
    const descriptionText = projContent?.description || "A showcase of production systems and experimental codebases.";
    const drawerBadge = projContent?.drawerBadge || "Case Study Specs";
    const architectureHeading = projContent?.architectureHeading || "Architecture & Overview";
    const technologiesHeading = projContent?.technologiesHeading || "Technologies Used";
    const productionStatus = projContent?.productionStatus || "Production Ready System";
    const selectRowHint = projContent?.selectRowHint || "Select any row to inspect";
    const emptyStateText = projContent?.emptyState || "No project records mapped inside the configuration data sheet.";

    const uniqueTags = Array.from(
        new Set(projects.flatMap((project) => project.tag || []))
    );

    // Default starting highlighted navigation tab category filter
    const [activeTab, setActiveTab] = useState<string>(uniqueTags[0] || "");
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

    if (projects.length === 0) {
        return (
            <div className="w-full text-center text-slate-400 py-12 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                {emptyStateText}
            </div>
        );
    }

    const filteredProjects = projects.filter((p) => p.tag.includes(activeTab));

    // Automatically select the first project when tab changes or on initial load
    useEffect(() => {
        if (filteredProjects.length > 0) {
            setSelectedProject(filteredProjects[0]);
        } else {
            setSelectedProject(null);
        }
    }, [activeTab, projects]);

    const handleSelectProject = (project: ProjectItem) => {
        setSelectedProject(project);
    };

    return (
        <div className="container w-full max-w-7xl mx-auto px-4 relative py-12">
            {/* Header Content Title */}
            <div className="title mb-8">
                <span className="text-xs font-bold uppercase tracking-widest text-sky-500">{badgeText}</span>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mt-1">{titleText}</h1>
                <p className="text-sm text-slate-500 font-medium mt-1">{descriptionText}</p>
            </div>

            {/* Navigation Menu Tabs */}
            <div className="w-full mb-10">
                <div className="flex space-x-2 bg-slate-100 border border-slate-200 p-1.5 rounded-xl max-w-max shadow-sm select-none">
                    {uniqueTags.map((tag) => {
                        const isActive = activeTab === tag;
                        return (
                            <button
                                key={tag}
                                onClick={() => setActiveTab(tag)}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg capitalize transition-all duration-200 ${
                                    isActive
                                        ? "bg-white text-sky-600 shadow-sm font-bold"
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                {tag}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* TWO-COLUMN LAYOUT: LEFT PROJECT ROW GRID, RIGHT PERSISTENT DRAWER PANEL */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* LEFT COLUMN: PROJECT ROW GRID */}
                <div className="lg:col-span-7 space-y-4">
                    {filteredProjects.map((project, index) => {
                        const displayDescription = project.value || project.description || "";
                        const isSelected = selectedProject?.title === project.title;
                        
                        return (
                            <div 
                                key={index} 
                                onClick={() => handleSelectProject(project)}
                                className={`group p-4 md:p-5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 ${
                                    isSelected 
                                        ? "bg-blue-50/40 border-blue-500 shadow-md ring-2 ring-blue-500/15" 
                                        : "bg-white border-slate-200/90 hover:border-sky-400 hover:shadow-md"
                                }`}
                            >
                                {/* Left Thumbnail Image */}
                                <div className="w-full sm:w-36 md:w-40 aspect-video sm:aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100 flex-shrink-0 shadow-inner">
                                    <img 
                                        src={resolveImageUrl(project.image)} 
                                        alt={project.title} 
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                                        loading="lazy"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.opacity = '0.6';
                                        }}
                                    />
                                </div>

                                {/* Center Info Section */}
                                <div className="flex-1 min-w-0 space-y-1.5">
                                    <h3 className={`text-lg font-bold transition-colors tracking-tight ${isSelected ? "text-blue-600" : "text-slate-900 group-hover:text-blue-600"}`}>
                                        {project.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
                                        {displayDescription}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {project.tag.map((t) => (
                                            <span key={t} className="text-[11px] font-semibold text-blue-600 bg-blue-50/80 border border-blue-100 px-2.5 py-0.5 rounded-lg">
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Right Arrow Action Icon */}
                                <div className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all flex-shrink-0 self-center sm:self-auto ${
                                    isSelected ? "border-blue-500 bg-blue-600 text-white shadow-sm" : "border-slate-200 text-slate-400 group-hover:border-blue-500 group-hover:bg-blue-600 group-hover:text-white"
                                }`}>
                                    <i className="fa-solid fa-chevron-right text-[10px]"></i>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* RIGHT COLUMN: PERSISTENT CASE STUDY DRAWER PANEL */}
                <div className="lg:col-span-5 sticky top-8">
                    {selectedProject ? (
                        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden flex flex-col justify-between">
                            {/* Drawer Header Area */}
                            <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-start justify-between">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-sky-600 bg-sky-50 border border-sky-100 px-2.5 py-0.5 rounded-md">
                                        {drawerBadge}
                                    </span>
                                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
                                        {selectedProject.title}
                                    </h3>
                                </div>
                            </div>

                            {/* Scrollable Project Metrics Body info description content */}
                            <div className="p-6 space-y-6 max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-thin">
                                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100 aspect-video flex-shrink-0">
                                    <img 
                                        src={resolveImageUrl(selectedProject.image)} 
                                        alt={selectedProject.title} 
                                        className="w-full h-full object-cover"
                                        onError={(e) => { 
                                            (e.target as HTMLImageElement).style.opacity = '0.6';
                                        }}
                                    />
                                </div>

                                <div className="space-y-3">
                                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">{architectureHeading}</h5>
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                                        {selectedProject.value || selectedProject.description}
                                    </p>
                                    
                                    <div className="pt-2">
                                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">{technologiesHeading}</h5>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedProject.tag.map((t) => (
                                                <span key={t} className="inline-flex items-center justify-center px-3 py-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 rounded-xl">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Drawer Footer Status */}
                            <div className="p-5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs font-bold text-slate-500">
                                <span className="flex items-center gap-2 text-emerald-600">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    {productionStatus}
                                </span>
                                <span className="text-slate-400">{selectRowHint}</span>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-50 rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-400 font-medium">
                            {selectRowHint}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Projects;
