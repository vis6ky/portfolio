import React, { useState, useEffect } from "react";
import { useWindowSize } from "react-use";
import ReactConfetti from "react-confetti";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Page from "./components/Page";
import { resolveAssetUrl } from "./utils/assetUrl";

// 1. Define distinct data branch structures
interface ProfileData {
  name: string;
  role: string;
}

interface NavigationItem {
  value: string;
  label: string;
}

// 2. Define the exact nested object layout matching your data log snippet
interface PortfolioDataSchema {
  profile: ProfileData & { [key: string]: any };
  navigation: NavigationItem[];
  header?: any;
  sidebar?: any;
  home?: any;
  about?: any;
  educationContent?: any;
  experienceContent?: any;
  projectsContent?: any;
  servicesContent?: any;
  contactContent?: any;
  data: {
    skills: Array<{ label: string; value: number; image: string }>;
    projects?: any[];
    experience?: any[];
    education?: any[];
    services?: any[];
    certificates?: any[];
    certifications?: any[];
    domain?: any[];
    [key: string]: any;
  };
  contactInfo?: {
    email: string;
    location: string;
    phone: string;
  };
  [key: string]: any;
}

const App = () => {
  const { width, height } = useWindowSize();
  const [portfolioData, setPortfolioData] = useState<PortfolioDataSchema | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(resolveAssetUrl("data.json"), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        setPortfolioData(data);
        setLoading(false);
        if (data.profile?.name) {
          const role = data.profile.role ? ` | ${data.profile.role}` : "";
          document.title = `${data.profile.name}${role}`;
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Error fetching portfolio layout data stream:", err);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);


  if (loading) {
    return (
      <div className="h-screen w-screen bg-white text-slate-400 flex items-center justify-center font-medium">
        Loading Portfolio Engine...
      </div>
    );
  }

  if (!portfolioData) {
    return (
      <div className="h-screen w-screen bg-white text-red-500 flex items-center justify-center font-medium">
        Error: Portfolio structure data layout is unreadable or missing.
      </div>
    );
  }

  // Aggregate unified data package from client/public/data.json
  const unifiedDataPackage = {
    ...portfolioData,
    ...portfolioData.data,
    profile: portfolioData.profile,
    contactInfo: portfolioData.contactInfo,
    home: portfolioData.home,
    about: portfolioData.about,
    educationContent: portfolioData.educationContent,
    experienceContent: portfolioData.experienceContent,
    projectsContent: portfolioData.projectsContent,
    servicesContent: portfolioData.servicesContent,
    contactContent: portfolioData.contactContent
  };

  return (
    <div className="App flex h-screen w-screen overflow-hidden bg-white antialiased text-slate-800">
      <ReactConfetti width={width} height={height} recycle={false} />

      {/* FIXED LEFT SIDEBAR */}
      <div className="w-64 h-full flex-shrink-0 border-r border-slate-200 bg-[#f2f3f7]">
        <Sidebar
          profile={portfolioData.profile}
          navigation={portfolioData.navigation}
          sidebarData={portfolioData.sidebar}
        />
      </div>

      {/* RIGHT PANE WITH FIXED HEADER AND SCROLLABLE CONTENT */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden bg-white">
        <Header 
          profile={portfolioData.profile} 
          headerData={portfolioData.header} 
        />

        {/* INDEPENDENT RIGHT SCROLL CONTAINER */}
        <main className="flex-1 h-full overflow-y-auto scroll-smooth bg-white px-8 md:px-16 lg:px-24">
          {portfolioData.navigation.map((item, index) => (
            <section
              key={index}
              id={item.value}
              className="min-h-screen w-full flex flex-col justify-center border-b border-slate-100 py-16 last:border-none"
            >
              <Page 
                component={item.value} 
                fullData={unifiedDataPackage} 
              />
            </section>
          ))}
        </main>
      </div>
    </div>
  );
};

export default App;
