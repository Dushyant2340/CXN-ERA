import React, { useState, useEffect } from "react";
import { PoemOrEBook, AIAnalysisResult, AIPoemGenResult, PoetBio } from "../types";
import { X, Sparkles, BookOpen, Feather, User, Check, Copy, RefreshCw, Layers, Flame, BookMarked } from "lucide-react";

interface AICreatorModalProps {
  initialMode?: "analyze" | "write" | "bio";
  initialStanza?: { poemTitle: string; poetName: string; stanzaText: string };
  onClose: () => void;
  onSaveGeneratedPoem?: (poem: PoemOrEBook) => void;
}

export const AICreatorModal: React.FC<AICreatorModalProps> = ({
  initialMode = "analyze",
  initialStanza,
  onClose,
  onSaveGeneratedPoem,
}) => {
  const [activeTab, setActiveTab] = useState<"analyze" | "write" | "bio">(initialMode);

  // Analyze tab states
  const [poemTitle, setPoemTitle] = useState(initialStanza?.poemTitle || "");
  const [poetName, setPoetName] = useState(initialStanza?.poetName || "");
  const [stanzaText, setStanzaText] = useState(initialStanza?.stanzaText || "");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState("");

  // Write tab states
  const [writeTheme, setWriteTheme] = useState("प्रकृति व जीवन संघर्ष");
  const [writeMood, setWriteMood] = useState("वीर व प्रेरणादायक");
  const [linesToContinue, setLinesToContinue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPoem, setGeneratedPoem] = useState<AIPoemGenResult | null>(null);
  const [generateError, setGenerateError] = useState("");

  // Bio tab states
  const [bioPoetSearch, setBioPoetSearch] = useState("दुष्यंत चौहान");
  const [isBioLoading, setIsBioLoading] = useState(false);
  const [poetBioResult, setPoetBioResult] = useState<PoetBio | null>(null);

  // Auto-trigger analyze if initialStanza provided
  useEffect(() => {
    if (initialStanza && initialStanza.stanzaText && !analysisResult) {
      handleAnalyzeStanza();
    }
  }, [initialStanza]);

  // Handle Analyze API
  const handleAnalyzeStanza = async () => {
    if (!stanzaText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisError("");

    try {
      const res = await fetch("/api/gemini/analyze-poem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: poemTitle,
          poet: poetName,
          stanza: stanzaText,
        }),
      });

      const data = await res.json();
      if (data.success && data.analysis) {
        setAnalysisResult(data.analysis);
      } else {
        setAnalysisError(data.error || "व्याख्या प्राप्त करने में त्रुटि हुई।");
      }
    } catch (err: any) {
      setAnalysisError("सर्वर त्रुटि। कृपया पुनः प्रयास करें।");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Generate API
  const handleGeneratePoem = async () => {
    setIsGenerating(true);
    setGenerateError("");

    try {
      const res = await fetch("/api/gemini/generate-poem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: writeTheme,
          mood: writeMood,
          linesToContinue,
        }),
      });

      const data = await res.json();
      if (data.success && data.poem) {
        setGeneratedPoem(data.poem);
      } else {
        setGenerateError(data.error || "कविता बनाने में त्रुटि हुई।");
      }
    } catch (err: any) {
      setGenerateError("सर्वर त्रुटि। कृपया पुनः प्रयास करें।");
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Poet Bio API
  const handleFetchPoetBio = async () => {
    if (!bioPoetSearch.trim()) return;
    setIsBioLoading(true);

    try {
      const res = await fetch("/api/gemini/poet-bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poetName: bioPoetSearch }),
      });

      const data = await res.json();
      if (data.success && data.bio) {
        setPoetBioResult(data.bio);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsBioLoading(false);
    }
  };

  // Save AI Generated Poem to Library
  const handleSaveToLibrary = () => {
    if (!generatedPoem || !onSaveGeneratedPoem) return;

    const newPoem: PoemOrEBook = {
      id: `ai-${Date.now()}`,
      title: generatedPoem.title || "एआई रचित कविता",
      poet: generatedPoem.poetName || "एआई कवि",
      category: "Modern Poetry",
      isEBook: false,
      coverBg: "from-purple-900 via-indigo-950 to-slate-900",
      description: generatedPoem.summary || "एआई द्वारा रचित नवीन हिंदी काव्य पद।",
      publishedDate: new Date().toLocaleDateString("hi-IN"),
      isUserUploaded: true,
      tags: ["एआई कविता", "स्वरचित"],
      chapters: [
        {
          id: "ch-ai",
          title: "एआई काव्य पद",
          stanzas: generatedPoem.stanzas.map((st, idx) => ({
            id: `st-${idx}`,
            lines: st.split("\n"),
          })),
        },
      ],
    };

    onSaveGeneratedPoem(newPoem);
    alert("कविता आपके पुस्तकालय में जोड़ दी गई है!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
        
        {/* Header Tabs */}
        <div className="px-6 py-4 border-b border-zinc-800 bg-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-white" />
            <span className="font-bold font-['Rozha_One'] text-white text-lg">
              एआई काव्य सहायक (Gemini AI)
            </span>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex border-b border-zinc-800 bg-zinc-950 p-2 gap-2 text-xs font-['Noto_Serif_Devanagari'] font-semibold">
          <button
            onClick={() => setActiveTab("analyze")}
            className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "analyze"
                ? "bg-white text-black font-bold shadow"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>भावार्थ व व्याख्या</span>
          </button>

          <button
            onClick={() => setActiveTab("write")}
            className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "write"
                ? "bg-white text-black font-bold shadow"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
            }`}
          >
            <Feather className="w-4 h-4" />
            <span>एआई कवि (कविता रचना)</span>
          </button>

          <button
            onClick={() => setActiveTab("bio")}
            className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "bio"
                ? "bg-white text-black font-bold shadow"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
            }`}
          >
            <User className="w-4 h-4" />
            <span>कवि परिचय</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 font-['Hind']">
          
          {/* TAB 1: STANZA ANALYSIS */}
          {activeTab === "analyze" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={poemTitle}
                  onChange={(e) => setPoemTitle(e.target.value)}
                  placeholder="कविता का शीर्षक..."
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 text-xs focus:outline-none focus:ring-1 focus:ring-white"
                />
                <input
                  type="text"
                  value={poetName}
                  onChange={(e) => setPoetName(e.target.value)}
                  placeholder="कवि का नाम..."
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 text-xs focus:outline-none focus:ring-1 focus:ring-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-zinc-300 font-['Noto_Serif_Devanagari']">
                  काव्य पंक्तियां (व्याख्या हेतु):
                </label>
                <textarea
                  rows={4}
                  value={stanzaText}
                  onChange={(e) => setStanzaText(e.target.value)}
                  placeholder="यहाँ कविता की पंक्तियां पेस्ट करें..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 text-sm font-['Noto_Serif_Devanagari'] focus:outline-none focus:ring-1 focus:ring-white"
                />
              </div>

              <button
                onClick={handleAnalyzeStanza}
                disabled={isAnalyzing || !stanzaText.trim()}
                className="w-full py-3 rounded-xl bg-white text-black hover:bg-zinc-200 font-bold text-sm shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 font-['Noto_Serif_Devanagari'] transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>गहन व्याख्या विश्लेषण हो रहा है...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>भावार्थ व व्याख्या प्राप्त करें</span>
                  </>
                )}
              </button>

              {analysisError && (
                <p className="text-xs text-rose-400 text-center font-medium">{analysisError}</p>
              )}

              {/* Analysis Result Display */}
              {analysisResult && (
                <div className="mt-6 p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-5 animate-fadeIn">
                  
                  {/* Bhavarth Box */}
                  <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-1">
                    <span className="text-xs font-bold text-zinc-300 font-['Noto_Serif_Devanagari'] uppercase tracking-wider">
                      मुख्य भावार्थ (Core Meaning)
                    </span>
                    <p className="text-sm font-['Noto_Serif_Devanagari'] text-white leading-relaxed font-medium">
                      {analysisResult.bhavarth}
                    </p>
                  </div>

                  {/* Detailed Vyakhya */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-zinc-300 font-['Noto_Serif_Devanagari']">
                      विस्तृत व्याख्या व सन्दर्भ (Context & Message):
                    </span>
                    <p className="text-xs text-zinc-300 leading-relaxed font-['Hind']">
                      {analysisResult.vyakhya}
                    </p>
                  </div>

                  {/* Difficult Words (Shabdarth) */}
                  {analysisResult.shabdarth && analysisResult.shabdarth.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-zinc-300 font-['Noto_Serif_Devanagari'] block mb-2">
                        कठिन शब्दार्थ (Word Meanings):
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {analysisResult.shabdarth.map((item, i) => (
                          <div key={i} className="p-2 rounded-lg bg-black border border-zinc-800 text-xs flex justify-between">
                            <span className="font-bold text-white font-['Noto_Serif_Devanagari']">{item.word}:</span>
                            <span className="text-zinc-300">{item.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Alankar & Ras */}
                  {analysisResult.alankarAndRas && (
                    <div className="p-3 rounded-xl bg-black text-xs border border-zinc-800">
                      <span className="font-bold text-white font-['Noto_Serif_Devanagari']">
                        काव्य सौंदर्य (रस/छंद/अलंकार):{" "}
                      </span>
                      <span className="text-zinc-300">{analysisResult.alankarAndRas}</span>
                    </div>
                  )}

                  {/* Quote */}
                  {analysisResult.inspirationalQuote && (
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs italic text-zinc-200 font-['Noto_Serif_Devanagari']">
                      “{analysisResult.inspirationalQuote}”
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* TAB 2: AI POEM GENERATOR */}
          {activeTab === "write" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-zinc-300 font-['Noto_Serif_Devanagari']">
                    काव्य विषय (Theme):
                  </label>
                  <input
                    type="text"
                    value={writeTheme}
                    onChange={(e) => setWriteTheme(e.target.value)}
                    placeholder="उदा. प्रकृति, प्रेम, देशप्रेम, जीवन संघर्ष..."
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-zinc-300 font-['Noto_Serif_Devanagari']">
                    भाव/रस (Mood):
                  </label>
                  <input
                    type="text"
                    value={writeMood}
                    onChange={(e) => setWriteMood(e.target.value)}
                    placeholder="उदा. शांत, वीर, करुण, रोमांचित..."
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-zinc-300 font-['Noto_Serif_Devanagari']">
                  शुरूआती पंक्तियाँ / निर्देश (Optional):
                </label>
                <textarea
                  rows={2}
                  value={linesToContinue}
                  onChange={(e) => setLinesToContinue(e.target.value)}
                  placeholder="अपनी मनपसंद प्रथम पंक्तियाँ यहाँ लिखें ताकि एआई आगे रचना करे..."
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-['Noto_Serif_Devanagari'] text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white"
                />
              </div>

              <button
                onClick={handleGeneratePoem}
                disabled={isGenerating}
                className="w-full py-3 rounded-xl bg-white text-black hover:bg-zinc-200 font-bold text-sm shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 font-['Noto_Serif_Devanagari'] transition-all"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>काव्य रचना हो रही है...</span>
                  </>
                ) : (
                  <>
                    <Feather className="w-4 h-4 text-black" />
                    <span>एआई द्वारा कविता रचें</span>
                  </>
                )}
              </button>

              {generateError && (
                <p className="text-xs text-rose-400 text-center">{generateError}</p>
              )}

              {/* Generated Poem Result */}
              {generatedPoem && (
                <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4 font-['Noto_Serif_Devanagari']">
                  <div className="text-center pb-3 border-b border-zinc-800">
                    <h3 className="text-xl font-bold font-['Rozha_One'] text-white">
                      {generatedPoem.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      कवि: {generatedPoem.poetName || "एआई कवि"}
                    </p>
                  </div>

                  <div className="space-y-4 text-center py-2">
                    {generatedPoem.stanzas.map((st, i) => (
                      <div key={i} className="p-3 rounded-xl bg-black border border-zinc-800 text-sm leading-relaxed text-zinc-200">
                        {st.split("\n").map((line, lIdx) => (
                          <p key={lIdx}>{line}</p>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-['Hind']">
                      {generatedPoem.summary}
                    </span>

                    {onSaveGeneratedPoem && (
                      <button
                        onClick={handleSaveToLibrary}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs flex items-center gap-1.5 shadow transition-all"
                      >
                        <BookMarked className="w-3.5 h-3.5 text-black" />
                        <span>पाठालय में जोड़ें</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: POET BIO */}
          {activeTab === "bio" && (
            <div className="space-y-5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bioPoetSearch}
                  onChange={(e) => setBioPoetSearch(e.target.value)}
                  placeholder="कवि का नाम (उदा. दुष्यंत चौहान, कबीर, महादेवी वर्मा)..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 font-['Noto_Serif_Devanagari'] focus:outline-none focus:ring-1 focus:ring-white"
                />
                <button
                  onClick={handleFetchPoetBio}
                  disabled={isBioLoading}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs font-['Noto_Serif_Devanagari'] shrink-0 transition-all"
                >
                  {isBioLoading ? "खोज जारी..." : "परिचय खोजें"}
                </button>
              </div>

              {/* Bio Result */}
              {poetBioResult && (
                <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <div>
                      <h3 className="text-xl font-bold font-['Rozha_One'] text-white">
                        {poetBioResult.name}
                      </h3>
                      <p className="text-xs text-zinc-400 font-['Noto_Serif_Devanagari'] font-semibold">
                        {poetBioResult.era} • जन्म: {poetBioResult.born}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed font-['Hind']">
                    {poetBioResult.biography}
                  </p>

                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white font-['Noto_Serif_Devanagari']">
                      प्रमुख रचनाएं:
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {poetBioResult.famousWorks.map((work, wIdx) => (
                        <span key={wIdx} className="px-2.5 py-1 rounded-lg bg-black text-white border border-zinc-800">
                          {work}
                        </span>
                      ))}
                    </div>
                  </div>

                  {poetBioResult.styleAndThemes && (
                    <div className="text-xs text-zinc-400 pt-2 border-t border-zinc-800">
                      <span className="font-bold text-white font-['Noto_Serif_Devanagari']">
                        काव्य शैली व विषय:{" "}
                      </span>
                      {poetBioResult.styleAndThemes}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
