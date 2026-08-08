import React, { useState, useRef } from "react";
import { PoemOrEBook } from "../types";
import {
  ArrowLeft,
  Printer,
  Volume2,
  Tag,
  Check,
  Copy,
  FileText,
  BookOpen
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";

interface EBookReaderProps {
  poem: PoemOrEBook;
  onClose: () => void;
  onAnalyzeStanza?: (poemTitle: string, poetName: string, stanzaText: string) => void;
}

export const EBookReader: React.FC<EBookReaderProps> = ({
  poem,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<"text" | "pdf">(poem.pdfUrl ? "pdf" : "text");
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Extract all lines across chapters/stanzas
  const allLines: string[] = [];
  poem.chapters.forEach((ch) => {
    ch.stanzas.forEach((s) => {
      s.lines.forEach((l) => {
        if (l.trim()) allLines.push(l);
      });
    });
  });

  // Display category mapping
  const displayCategory = poem.category.includes("Prem") 
    ? "प्रेम" 
    : poem.category.includes("Veer") 
    ? "देश भक्ति" 
    : poem.category.includes("Prakriti")
    ? "प्रकृति"
    : poem.category.includes("Prerna")
    ? "प्रेरणा"
    : poem.category.includes("Jivan")
    ? "जीवन"
    : "कविता";

  // PDF Export
  const exportPDF = async () => {
    if (!cardRef.current) return;
    setIsExportingPDF(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#FFFFFF",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${poem.title}_कविता_संग्रह.pdf`);

      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
    } catch (e) {
      console.error("PDF Export failed", e);
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Text-to-speech
  const speakPoem = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const textToRead = `${poem.title}। ${allLines.join(". ")}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "hi-IN";
    utterance.rate = 0.85;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  // Copy text
  const copyText = () => {
    const text = `${poem.title}\n\n${allLines.join("\n")}\n\n— CXN ERA by Dushyant Chauhan`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F7F4EC] text-[#221C18] overflow-y-auto selection:bg-[#221C18] selection:text-white font-serif">
      
      {/* Top Navigation Bar (Exact match for Kavita Sangrah reader) */}
      <div className="sticky top-0 z-10 h-16 sm:h-20 px-4 sm:px-12 flex items-center justify-between bg-[#F7F4EC]/95 backdrop-blur-md border-b border-[#E8E1D3]">
        
        {/* Left: Back to poems */}
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5B5047] hover:text-[#1C1815] transition-colors font-serif"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to poems</span>
        </button>

        {/* Right: Save as PDF & Audio */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={speakPoem}
            title="कविता सुनें"
            className="p-2 rounded-full bg-white text-[#1C1815] border border-[#E2DAD0] hover:bg-[#F2ECE0] transition-all"
          >
            <Volume2 className={`w-4 h-4 ${isPlayingAudio ? "text-amber-600 animate-pulse" : ""}`} />
          </button>

          <button
            onClick={copyText}
            title="प्रतिलिपि बनाएँ"
            className="p-2 rounded-full bg-white text-[#1C1815] border border-[#E2DAD0] hover:bg-[#F2ECE0] transition-all"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={exportPDF}
            disabled={isExportingPDF}
            className="bg-white text-[#1C1815] border border-[#E2DAD0] hover:bg-[#F2ECE0] transition-all rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium shadow-sm flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>{isExportingPDF ? "सहेज रहे हैं..." : "Save as PDF"}</span>
          </button>
        </div>

      </div>

      {/* Main Content Area */}
      <div className="flex-1 py-6 sm:py-10 px-4 flex flex-col justify-between items-center max-w-5xl mx-auto w-full">
        
        {/* Toggle Mode if PDF exists */}
        {poem.pdfUrl && (
          <div className="mb-6 flex items-center gap-2 p-1 bg-[#EAE3D5] rounded-full border border-[#D5C9BA]">
            <button
              onClick={() => setViewMode("pdf")}
              className={`px-5 py-2 rounded-full text-xs font-bold font-['Noto_Serif_Devanagari'] transition-all flex items-center gap-2 ${
                viewMode === "pdf"
                  ? "bg-[#221C18] text-white shadow-sm"
                  : "text-[#5B5047] hover:text-[#1C1815]"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>PDF E-Book व्यूवर</span>
            </button>
            <button
              onClick={() => setViewMode("text")}
              className={`px-5 py-2 rounded-full text-xs font-bold font-['Noto_Serif_Devanagari'] transition-all flex items-center gap-2 ${
                viewMode === "text"
                  ? "bg-[#221C18] text-white shadow-sm"
                  : "text-[#5B5047] hover:text-[#1C1815]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>पाठक विवरण मोड (Text Mode)</span>
            </button>
          </div>
        )}

        {/* View Mode PDF Embed */}
        {viewMode === "pdf" && poem.pdfUrl ? (
          <div className="w-full bg-white rounded-[28px] border border-[#ECE6DA] p-3 sm:p-4 shadow-[0_4px_25px_rgba(0,0,0,0.03)] flex flex-col items-center">
            <div className="w-full flex items-center justify-between pb-3 px-2 border-b border-[#E8E1D3]">
              <span className="text-xs font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                📄 {poem.pdfFileName || poem.title}
              </span>
              <a
                href={poem.pdfUrl}
                download={poem.pdfFileName || `${poem.title}.pdf`}
                className="text-xs font-semibold text-[#221C18] hover:underline flex items-center gap-1 bg-[#F5EFDF] px-3 py-1 rounded-full border border-[#E2DAD0]"
              >
                <span>डाउनलोड करें</span>
              </a>
            </div>
            <iframe
              src={poem.pdfUrl}
              title={poem.title}
              className="w-full h-[70vh] sm:h-[80vh] rounded-2xl border border-[#E2DAD0] mt-3"
            />
          </div>
        ) : (
          /* Poem Reader Card */
          <div
            ref={cardRef}
            className="w-full max-w-2xl bg-white rounded-[32px] border border-[#ECE6DA] p-10 sm:p-16 shadow-[0_4px_25px_rgba(0,0,0,0.02)] flex flex-col items-center text-center relative my-auto"
          >
            {/* Top-Left Category Badge */}
            <div className="self-start mb-6 sm:mb-8">
              <span className="px-4 py-1.5 rounded-full bg-[#EAE3D5] text-[#635547] text-xs font-medium font-['Noto_Serif_Devanagari']">
                {displayCategory}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815] mb-8 leading-snug tracking-wide">
              {poem.title}
            </h1>

            {/* Stanzas / Lines */}
            <div className="space-y-4 text-[#3E352E] font-['Noto_Serif_Devanagari'] text-base sm:text-lg leading-relaxed max-w-md mx-auto">
              {allLines.map((line, idx) => (
                <p key={idx} className="tracking-wide">
                  {line}
                </p>
              ))}
            </div>

            {/* Bottom Tag Pills */}
            {poem.tags && poem.tags.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-10 sm:mt-12">
                {poem.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1 bg-[#F9F6F0] text-[#554A40] border border-[#EAE3D5] text-xs rounded-full font-serif flex items-center gap-1"
                  >
                    <Tag className="w-3 h-3 text-[#8C827A]" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reader Footer */}
        <footer className="text-center pt-10 pb-4 text-xs text-[#8C827A] font-serif">
          © 2026 CXN ERA by Dushyant Chauhan.
        </footer>

      </div>

    </div>
  );
};
