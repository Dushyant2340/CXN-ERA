import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-[#E8E1D3] bg-[#F7F4EC] text-[#221C18] py-12 px-4 text-center font-serif">
      <div className="max-w-4xl mx-auto space-y-2">
        <h3 className="text-xl font-bold font-['Playfair_Display'] text-[#1C1815]">
          CXN ERA <span className="text-sm font-normal text-[#7E7369]">by Dushyant Chauhan</span>
        </h3>
        <p className="text-xs text-[#7E7369] tracking-wide font-['Noto_Serif_Devanagari']">
          © 2026 CXN ERA by Dushyant Chauhan · सभी रचनाएँ मौलिक एवं सर्वाधिकार सुरक्षित।
        </p>
      </div>
    </footer>
  );
};

