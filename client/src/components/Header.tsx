import React from "react";

export interface HeaderBadge {
  id?: string;
  label: string;
  icon?: string;
  target?: string;
  href?: string;
  variant?: "primary" | "secondary" | string;
}

export interface HeaderProps {
  profile: {
    name: string;
    role: string;
    portfolioTitle?: string;
  };
  headerData?: {
    title?: string;
    role?: string;
    portfolioLabel?: string;
    badges?: HeaderBadge[];
  };
}

const Header: React.FC<HeaderProps> = ({ profile, headerData }) => {
  const title = headerData?.title || profile.name;
  const role = headerData?.role || profile.role;
  const portfolioLabel = headerData?.portfolioLabel || "Portfolio";

  const defaultBadges: HeaderBadge[] = [
    {
      id: "experience",
      label: "12+ YRS EXPERIENCE",
      icon: "fa-solid fa-award",
      target: "#experience",
      variant: "primary"
    },
    {
      id: "sandbox",
      label: "INTERACTIVE SKILLS SANDBOX",
      icon: "fa-solid fa-wand-magic-sparkles",
      target: "#home",
      variant: "secondary"
    }
  ];

  const badges = headerData?.badges && headerData.badges.length > 0 
    ? headerData.badges 
    : defaultBadges;

  const handleBadgeClick = (e: React.MouseEvent, target?: string) => {
    if (target && target.startsWith("#")) {
      e.preventDefault();
      const targetId = target.replace("#", "");
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full flex-shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-6 md:px-12 lg:px-16 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm select-none">
      {/* Title & Role */}
      <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 leading-tight">
          {title}
        </h1>
        <span className="text-slate-300 font-light hidden sm:inline text-lg leading-none">
          |
        </span>
        <p className="text-xs md:text-sm font-medium text-slate-600 tracking-tight leading-tight">
          {role} {portfolioLabel}
        </p>
      </div>

      {/* Badges / Actions */}
      <div className="flex items-center gap-3 flex-wrap">
        {badges.map((badge, idx) => {
          const target = badge.target || badge.href || "#";
          const isPrimary = badge.variant === "primary";

          return (
            <a
              key={badge.id || idx}
              href={target}
              onClick={(e) => handleBadgeClick(e, target)}
              className={
                isPrimary
                  ? "inline-flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold tracking-wider uppercase shadow-sm transition-all duration-150 cursor-pointer active:scale-95"
                  : "inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50/40 hover:bg-blue-50 border border-blue-200/80 text-blue-700 rounded-md text-xs font-bold tracking-wider uppercase transition-all duration-150 cursor-pointer active:scale-95"
              }
            >
              {badge.icon && (
                <i className={`${badge.icon} ${isPrimary ? "text-white" : "text-blue-600"} text-xs`}></i>
              )}
              {badge.label}
            </a>
          );
        })}
      </div>
    </header>
  );
};

export default Header;

