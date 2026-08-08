import React from "react";

interface HeroBannerProps {
  onOpenUpload?: () => void;
  onOpenAIAssistant?: () => void;
  onSelectCategory?: (cat: any) => void;
  totalBooksCount?: number;
  isAdmin?: boolean;
}

export const HeroBanner: React.FC<HeroBannerProps> = () => {
  return (
    <div className="text-center py-12 sm:py-16 max-w-4xl mx-auto px-4 font-sans">
      
      {/* Eyebrow */}
      <p className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-[#7E7369] uppercase mb-4">
        A PRIVATE COLLECTION · EST. 2026
      </p>

      {/* Main Title */}
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#1C1815] font-['Noto_Serif_Devanagari'] tracking-tight leading-[1.2] mb-6">
        हिंदी कविताओं का <br className="hidden sm:inline" /> संग्रह
      </h1>

      {/* Elegant Divider Line */}
      <div className="w-20 h-[1.5px] bg-[#D8D0C3] mx-auto my-6" />

      {/* Subtitle */}
      <p className="text-base sm:text-lg text-[#5B5047] font-serif max-w-2xl mx-auto leading-relaxed">
        स्वरचित कविताएँ — हर रचना यहाँ पढ़िए या e-book के रूप में सहेज लीजिए।
      </p>

    </div>
  );
};

