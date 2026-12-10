import React, { useEffect, useState } from "react";
import ProtectedCoverImage from "./animations/ProtectedCoverImage";
import { resolveAssetUrl } from "../utils/assetUrl";

interface ProfileData {
  name: string;
  role: string;
}

interface NavigationItem {
  value: string;
  label: string;
}

interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

interface SidebarProps {
  profile: ProfileData & { avatar?: string; [key: string]: any };
  navigation: NavigationItem[];
  sidebarData?: {
    avatar?: string;
    socialLinks?: SocialLink[];
    copyright?: string;
  };
}

const Sidebar: React.FC<SidebarProps> = ({ profile, navigation, sidebarData }) => {
  const [activeSection, setActiveSection] = useState<string>(() => {
    const hash = window.location.hash.replace("#", "").trim();
    return hash || "home";
  });

  const avatar = sidebarData?.avatar || profile.avatar || "me.jpeg";
  const defaultSocialLinks: SocialLink[] = [
    {
      platform: "LinkedIn",
      url: "https://www.linkedin.com/in/vis6ky",
      icon: "fa-brands fa-linkedin-in",
    },
    {
      platform: "GitHub",
      url: "https://github.com/vis6ky",
      icon: "fa-brands fa-github",
    },
    {
      platform: "Instagram",
      url: "https://www.instagram.com/vis6ky",
      icon: "fa-brands fa-instagram",
    },
  ];
  const socialLinks = sidebarData?.socialLinks && sidebarData.socialLinks.length > 0
    ? sidebarData.socialLinks
    : defaultSocialLinks;

  const copyrightText = sidebarData?.copyright || "All Rights Reserved";

useEffect(() => {
  if (!navigation || navigation.length === 0) return;

  const observerCallback: IntersectionObserverCallback = (entries) => {
    entries.forEach((entry) => {
      // Triggers when a section crosses into the upper-middle zone of the viewport
      if (entry.isIntersecting) {
        const id = entry.target.id;
        setActiveSection(id);

        if (id === "home") {
          window.history.replaceState(null, "", window.location.pathname);
        } else {
          window.history.replaceState(null, "", `#${id}`);
        }
      }
    });
  };

  // rootMargin creates a horizontal trigger line across the upper-middle of the screen
  const observer = new IntersectionObserver(observerCallback, {
    root: null, // null = watches relative to the browser viewport regardless of which div scrolls!
    rootMargin: "-25% 0px -60% 0px",
    threshold: 0,
  });

  // Attach the observer to every section matching your navigation values
  navigation.forEach((item) => {
    const element = document.getElementById(item.value);
    if (element) {
      observer.observe(element);
    }
  });

  return () => observer.disconnect();
}, [navigation]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    value: string,
  ) => {
    e.preventDefault();
    const targetElement = document.getElementById(value);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(value);
    }
  };

  return (
    <aside className="w-64 h-screen sticky top-0 bg-[#f2f3f7] border-r border-slate-200/60 flex flex-col select-none flex-shrink-0 overflow-hidden">
      {/* TOP 50% - IMAGE SECTION */}
      <div className="h-1/2 w-full relative overflow-hidden group">
        <ProtectedCoverImage src={resolveAssetUrl(avatar)} alt={profile.name} />
        {/* Gradient Overlay for Text Readability */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"
          onContextMenu={(e) => e.preventDefault()} // Disables Right-Click entirely
          draggable="false"
        />

        {/* Name and Role Overlayed on Image */}
        <div className="absolute bottom-0 left-0 w-full p-6 text-left">
          <h1 className="text-xl font-bold text-white tracking-tight">
            {profile.name}
          </h1>
          <span className="text-xs text-sky-400 font-semibold tracking-widest uppercase mt-1 block">
            {profile.role}
          </span>
        </div>
      </div>

      {/* BOTTOM 50% - NAVIGATION & FOOTER */}
      <div className="h-1/2 w-full flex flex-col justify-between p-6">
        {/* Navigation Links */}
        <nav className="flex flex-col space-y-4 mt-4">
          {navigation.map(({ label, value }) => {
            const isActive = activeSection === value;
            return (
              <a
                key={value}
                href={`#${value}`}
                onClick={(e) => handleNavClick(e, value)}
                className={`group flex items-center text-sm tracking-wide transition-all duration-200 ${
                  isActive
                    ? "text-sky-500 font-bold"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <span
                  className={`h-px transition-all duration-300 mr-2 bg-sky-500 ${isActive ? "w-6" : "w-0 group-hover:w-4"}`}
                />
                {label}
              </a>
            );
          })}
        </nav>

        {/* Footer and Social Block */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            {socialLinks.map((social, idx) => (
              <a
                key={idx}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                title={social.platform}
                className="text-slate-400 hover:text-sky-500 transition-colors"
              >
                <i className={social.icon}></i>
              </a>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest">
            © {new Date().getFullYear()} {copyrightText}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
