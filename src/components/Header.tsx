import React, { useState } from "react";
import { BookMarked, Feather, ShieldCheck } from "lucide-react";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenUpload: () => void;
  onOpenAIAssistant: () => void;
  activeTab: "library" | "saved" | "uploads";
  setActiveTab: (tab: "library" | "saved" | "uploads") => void;
  savedCount: number;
  isAdmin?: boolean;
  onLogoutAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenUpload,
  onOpenAIAssistant,
  activeTab,
  setActiveTab,
  savedCount,
  isAdmin = false,
  onLogoutAdmin,
}) => {
  const [logoClicks, setLogoClicks] = useState(0);
  const [clickTimeout, setClickTimeout] = useState<NodeJS.Timeout | null>(null);

  // Secret 5-click trigger on CXN ERA Feather Logo
  const handleLogoClick = () => {
    setActiveTab("library");
    
    // Increment click count
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);

    if (newCount >= 5) {
      setLogoClicks(0);
      if (clickTimeout) clearTimeout(clickTimeout);
      onOpenUpload(); // Opens Author PIN / Upload portal
    } else {
      if (clickTimeout) clearTimeout(clickTimeout);
      const timer = setTimeout(() => {
        setLogoClicks(0);
      }, 3000); // reset if inactive for 3s
      setClickTimeout(timer as unknown as NodeJS.Timeout);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F4EC]/95 text-[#221C18] backdrop-blur-md border-b border-[#E8E1D3] shadow-sm select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Name with Secret 5-click trigger */}
          <div 
            onClick={handleLogoClick} 
            className="flex items-center gap-3 cursor-pointer group shrink-0 relative"
            title="CXN ERA"
          >
            <div className={`w-10 h-10 rounded-full bg-[#EFE9DC] text-[#221C18] flex items-center justify-center border border-[#DDD3C2] group-hover:scale-105 transition-all relative ${
              logoClicks > 0 ? "ring-2 ring-[#221C18]/30 scale-105" : ""
            }`}>
              <Feather className="w-5 h-5 text-[#221C18]" />
              
              {/* Subtle click progress indicator */}
              {logoClicks > 0 && logoClicks < 5 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#221C18] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
                  {logoClicks}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-['Playfair_Display'] tracking-wide text-[#221C18]">
                CXN ERA
              </h1>
              <p className="text-[11px] font-medium text-[#7E7369] tracking-wider -mt-1 font-serif">
                by Dushyant Chauhan
              </p>
            </div>
          </div>

          {/* Right side: Admin logout (if logged in) & Saved collection */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* If Admin is logged in, show logout icon */}
            {isAdmin && onLogoutAdmin && (
              <button
                onClick={onLogoutAdmin}
                className="p-1.5 rounded-full bg-white text-[#7E7369] hover:text-rose-600 border border-[#E2DAD0] hover:bg-rose-50 text-xs transition-colors"
                title="लॉगआउट / लॉक करें"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </button>
            )}

            {/* Saved Collection */}
            <button
              onClick={() => setActiveTab(activeTab === "saved" ? "library" : "saved")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-serif transition-all border ${
                activeTab === "saved"
                  ? "bg-[#221C18] text-white border-[#221C18]"
                  : "bg-white text-[#221C18] border-[#E2DAD0] hover:bg-[#F2ECE0]"
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>सहेजे गए ({savedCount})</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};


