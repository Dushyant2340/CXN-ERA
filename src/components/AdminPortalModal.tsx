import React, { useState } from "react";
import { PoemOrEBook, CategoryType } from "../types";
import {
  X,
  Upload,
  Lock,
  ShieldCheck,
  Award,
  FileText,
  Trash2,
  CheckCircle2,
  PlusCircle,
  LogOut,
  BookOpen,
  BookMarked,
  Feather
} from "lucide-react";
import confetti from "canvas-confetti";

interface AdminPortalModalProps {
  onClose: () => void;
  onSavePoem: (poem: PoemOrEBook) => void;
  onDeletePoem?: (id: string) => void;
  onClearAllPoems?: () => void;
  onResetSampleCollection?: () => void;
  poems: PoemOrEBook[];
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
}

const CATEGORIES: CategoryType[] = [
  "E-Books & Books",
  "Prem & Love",
  "Veer Ras & Patriotism",
  "Bhakti & Spiritual",
  "Ghazal & Shayari",
  "Modern Poetry",
  "Kids Poems",
];

const COVER_GRADIENTS = [
  { name: "Warm Amber", bg: "from-amber-100 via-stone-100 to-amber-50" },
  { name: "Earthy Cream", bg: "from-stone-200 via-amber-50 to-stone-100" },
  { name: "Classic Terracotta", bg: "from-orange-100 via-amber-50 to-orange-50" },
  { name: "Regal Maroon", bg: "from-rose-100 via-stone-100 to-rose-50" },
  { name: "Obsidian Slate", bg: "from-stone-800 via-stone-900 to-black" },
];

export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({
  onClose,
  onSavePoem,
  onDeletePoem,
  onClearAllPoems,
  onResetSampleCollection,
  poems,
  isAdmin,
  setIsAdmin,
}) => {
  const [adminPinInput, setAdminPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState<"upload" | "manage">("upload");

  // Form states for uploading PDF E-book
  const [title, setTitle] = useState("");
  const [poet, setPoet] = useState("Dushyant Chauhan");
  const [category, setCategory] = useState<CategoryType>("E-Books & Books");
  const [description, setDescription] = useState("");
  const [selectedGradient, setSelectedGradient] = useState(COVER_GRADIENTS[0].bg);

  // PDF File attachment state
  const [attachedPdfUrl, setAttachedPdfUrl] = useState<string | undefined>(undefined);
  const [attachedPdfName, setAttachedPdfName] = useState<string | undefined>(undefined);
  const [isProcessingPdf, setIsProcessingPdf] = useState(false);

  // Login handler
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const pin = adminPinInput.trim().toLowerCase();
    if (pin === "2102135035" || pin === "cxn2102135035") {
      setIsAdmin(true);
      setPinError("");
      try {
        localStorage.setItem("cxn_admin_authenticated", "true");
      } catch (err) {
        // ignore storage errors
      }
    } else {
      setPinError("गलत सिक्योरिटी पिन (Incorrect PIN). सही PIN: 2102135035");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    try {
      localStorage.removeItem("cxn_admin_authenticated");
    } catch (err) {
      // ignore
    }
  };

  // Handle PDF File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!title.trim()) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setTitle(nameWithoutExt);
    }

    setIsProcessingPdf(true);

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setAttachedPdfUrl(dataUrl);
        setAttachedPdfName(file.name);
        setIsProcessingPdf(false);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setAttachedPdfUrl(undefined);
        setAttachedPdfName(file.name);
        setIsProcessingPdf(false);
        if (content && !description) {
          setDescription(content.slice(0, 300) + "...");
        }
      };
      reader.readAsText(file);
    }
  };

  // Publish PDF E-Book
  const handlePublish = () => {
    if (!title.trim()) {
      alert("कृपया पुस्तक का शीर्षक (Title) दर्ज करें।");
      return;
    }
    if (!poet.trim()) {
      alert("कृपया लेखक (Author) का नाम दर्ज करें।");
      return;
    }

    const newEBook: PoemOrEBook = {
      id: `cxn-${Date.now()}`,
      title: title.trim(),
      poet: poet.trim(),
      category: category,
      publisher: "CXN ERA • Dushyant Chauhan",
      isEBook: true,
      coverBg: selectedGradient,
      coverPattern: "mandala",
      description: description.trim() || `दुष्यंत चौहान (CXN ERA) द्वारा रचित पुस्तकें व काव्य ग्रंथ: ${title.trim()}`,
      chapters: [
        {
          id: `ch-main-${Date.now()}`,
          title: attachedPdfName ? `PDF E-Book: ${attachedPdfName}` : title.trim(),
          stanzas: [
            {
              id: `st-main-${Date.now()}`,
              lines: [
                `📖 ${title.trim()}`,
                `✍️ लेखक / Author: ${poet.trim()}`,
                `🏛️ प्रकाशक: CXN ERA (Dushyant Chauhan)`,
                attachedPdfName ? `📄 संलग्न PDF document: ${attachedPdfName}` : "डिजिटल व्यूवर लोड हो गया है।"
              ],
            },
          ],
        },
      ],
      tags: ["CXN ERA", poet, "Dushyant Chauhan", category, "PDF E-Book"],
      publishedDate: new Date().toLocaleDateString("en-IN"),
      readCount: 1,
      likesCount: 1,
      isUserUploaded: true,
      pdfUrl: attachedPdfUrl,
      pdfFileName: attachedPdfName,
    };

    onSavePoem(newEBook);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    
    // Reset form
    setTitle("");
    setDescription("");
    setAttachedPdfUrl(undefined);
    setAttachedPdfName(undefined);
    setActiveTab("manage");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221C18]/60 backdrop-blur-md overflow-y-auto font-serif">
      <div className="bg-[#F7F4EC] border border-[#E2DAD0] rounded-[32px] w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl text-[#1C1815] overflow-hidden my-auto">
        
        {/* Header - Warm Paper Theme */}
        <div className="px-6 sm:px-8 py-5 bg-white border-b border-[#E8E1D3] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#F5EFDF] text-[#1C1815] flex items-center justify-center font-bold border border-[#E2DAD0] shadow-sm">
              <Award className="w-6 h-6 text-[#1C1815]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815] flex items-center gap-2">
                <span>CXN ERA लेखक एवं पुस्तक पोर्टल</span>
                <span className="text-[10px] bg-[#221C18] text-white font-sans font-bold px-2.5 py-0.5 rounded-full tracking-wider uppercase">
                  Dushyant Chauhan
                </span>
              </h2>
              <p className="text-xs text-[#7E7369] font-serif">
                PDF E-Book एवं काव्य संग्रह प्रबंधन प्रणाली
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full border border-[#E2DAD0] hover:bg-[#F2ECE0] text-[#5B5047] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lock Screen if NOT logged in */}
        {!isAdmin ? (
          <div className="p-8 sm:p-12 text-center space-y-6 max-w-md mx-auto my-auto font-serif">
            <div className="w-16 h-16 rounded-2xl bg-[#F5EFDF] text-[#1C1815] border border-[#E2DAD0] flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-8 h-8 text-[#1C1815]" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                लेखक सुरक्षा सत्यापन
              </h3>
              <p className="text-xs text-[#635547] leading-relaxed font-serif">
                पुस्तक तथा PDF अपलोड की सुविधा लेखक <strong className="text-[#1C1815]">दुष्यंत चौहान (CXN ERA)</strong> हेतु संरक्षित है। आगे बढ़ने के लिए पासवर्ड / PIN दर्ज करें।
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-[#635547] mb-2">
                  सिक्योरिटी PIN (Security PIN):
                </label>
                <input
                  type="password"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="सिक्योरिटी PIN दर्ज करें..."
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-sm font-mono focus:outline-none focus:border-[#221C18] shadow-inner"
                  autoFocus
                />
                {pinError && <p className="text-xs text-rose-600 font-bold mt-2 font-['Noto_Serif_Devanagari']">{pinError}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#221C18] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 font-['Noto_Serif_Devanagari']"
              >
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>लेखक पोर्टल अनलॉक करें</span>
              </button>
            </form>

            <div className="p-4 bg-white rounded-2xl border border-[#E2DAD0] text-[12px] text-[#635547] space-y-1">
              <p className="font-bold text-[#1C1815] font-['Noto_Serif_Devanagari']">सुरक्षा सूचना:</p>
              <p>यह पोर्टल सिक्योरिटी PIN <code className="bg-[#F5EFDF] px-2 py-0.5 rounded font-bold text-[#1C1815] border border-[#E2DAD0]">2102135035</code> द्वारा सुरक्षित है।</p>
            </div>
          </div>
        ) : (
          /* Authenticated Author Portal Dashboard */
          <>
            {/* Sub-header Controls */}
            <div className="px-6 py-3 bg-[#F2ECE0] border-b border-[#E2DAD0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("upload")}
                  className={`px-4 py-2 rounded-full text-xs font-semibold font-['Noto_Serif_Devanagari'] flex items-center gap-2 transition-all ${
                    activeTab === "upload"
                      ? "bg-[#221C18] text-white shadow-sm"
                      : "bg-white text-[#1C1815] border border-[#E2DAD0] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ PDF E-Book अपलोड करें</span>
                </button>

                <button
                  onClick={() => setActiveTab("manage")}
                  className={`px-4 py-2 rounded-full text-xs font-semibold font-['Noto_Serif_Devanagari'] flex items-center gap-2 transition-all ${
                    activeTab === "manage"
                      ? "bg-[#221C18] text-white shadow-sm"
                      : "bg-white text-[#1C1815] border border-[#E2DAD0] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <BookMarked className="w-4 h-4" />
                  <span>संग्रह प्रबंधित करें ({poems.length})</span>
                </button>
              </div>

              <button
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-full border border-[#E2DAD0] text-[#5B5047] bg-white hover:bg-[#F2ECE0] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="लेखक मोड लॉक करें"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>लॉगआउट</span>
              </button>
            </div>

            {/* Dashboard Body */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 font-serif">
              
              {activeTab === "upload" ? (
                <div className="space-y-5">
                  <div className="p-3.5 bg-white border border-[#E2DAD0] rounded-2xl flex items-center gap-3 text-xs text-[#635547]">
                    <ShieldCheck className="w-5 h-5 text-[#221C18] shrink-0" />
                    <div>
                      <p className="font-bold text-[#1C1815] font-['Noto_Serif_Devanagari']">लेखक मोड सक्रिय (Dushyant Chauhan)</p>
                      <p className="text-[11px] text-[#7E7369]">
                        अपनी PDF पुस्तकों को सीधे जोड़ें। वे पाठकों के लिए डिजिटल व्यूवर में उपलब्ध होंगी।
                      </p>
                    </div>
                  </div>

                  {/* PDF Upload Box */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#635547]">
                      1. PDF E-Book फ़ाइल चुनें *
                    </label>

                    <div className="relative border-2 border-dashed border-[#D5C9BA] rounded-2xl p-6 text-center hover:bg-white transition-all bg-white/60">
                      <input
                        type="file"
                        accept=".pdf,.txt"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />

                      {isProcessingPdf ? (
                        <div className="space-y-2 py-3">
                          <div className="w-7 h-7 border-2 border-[#1C1815] border-t-transparent rounded-full animate-spin mx-auto"></div>
                          <p className="text-xs font-bold text-[#1C1815]">PDF फ़ाइल पढ़ी जा रही है...</p>
                        </div>
                      ) : attachedPdfName ? (
                        <div className="flex items-center justify-between p-3 bg-[#F5EFDF] rounded-xl border border-[#E2DAD0] text-[#1C1815] max-w-md mx-auto">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <FileText className="w-6 h-6 text-[#1C1815] shrink-0" />
                            <div className="text-left overflow-hidden">
                              <p className="text-xs font-bold font-serif text-[#1C1815] truncate">{attachedPdfName}</p>
                              <p className="text-[10px] text-[#7E7369]">✓ PDF संलग्न हो गई है</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAttachedPdfUrl(undefined);
                              setAttachedPdfName(undefined);
                            }}
                            className="p-1 hover:bg-[#EAE3D5] rounded-full text-[#7E7369] z-20"
                            title="फ़ाइल हटाएं"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2 py-3">
                          <div className="w-12 h-12 rounded-full bg-[#F5EFDF] text-[#1C1815] flex items-center justify-center mx-auto border border-[#E2DAD0]">
                            <Upload className="w-6 h-6 text-[#1C1815]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                              यहाँ PDF फ़ाइल खींचें या क्लिक करके चुनें
                            </p>
                            <p className="text-xs text-[#7E7369] pt-0.5">
                              PDF (.pdf) या टेक्स्ट फ़ाइलें समर्थित हैं
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Book Title */}
                  <div>
                    <label className="block text-xs font-bold text-[#635547] mb-1">
                      2. पुस्तक या कविता का शीर्षक (Title) *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="जैसे: 'जीवन गाथा', 'CXN काव्य संग्रह'..."
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-sm font-['Noto_Serif_Devanagari'] font-semibold focus:outline-none focus:border-[#221C18]"
                    />
                  </div>

                  {/* Author Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#635547] mb-1">
                        3. लेखक / कवि का नाम *
                      </label>
                      <input
                        type="text"
                        value={poet}
                        onChange={(e) => setPoet(e.target.value)}
                        placeholder="Dushyant Chauhan"
                        className="w-full px-4 py-2 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-serif focus:outline-none focus:border-[#221C18]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#635547] mb-1">
                        4. श्रेणी (Category)
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as CategoryType)}
                        className="w-full px-4 py-2 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-['Noto_Serif_Devanagari'] focus:outline-none focus:border-[#221C18]"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Description & Cover */}
                  <div>
                    <label className="block text-xs font-bold text-[#635547] mb-1">
                      5. विवरण / सारांश (Description)
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="पुस्तक या कविता के बारे में संक्षेप में लिखें..."
                      className="w-full px-4 py-2 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-serif focus:outline-none focus:border-[#221C18]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#635547] mb-1.5">
                      6. कवर स्टाइल रंग (Cover Theme)
                    </label>
                    <div className="flex gap-2">
                      {COVER_GRADIENTS.map((g) => (
                        <button
                          key={g.name}
                          onClick={() => setSelectedGradient(g.bg)}
                          className={`w-8 h-8 rounded-xl bg-gradient-to-br ${g.bg} border-2 transition-all ${
                            selectedGradient === g.bg ? "border-[#221C18] scale-105 shadow-md" : "border-[#E2DAD0] opacity-70"
                          }`}
                          title={g.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-3">
                    <button
                      onClick={handlePublish}
                      className="w-full py-3.5 rounded-full bg-[#221C18] text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 hover:bg-black shadow-sm font-['Noto_Serif_Devanagari']"
                    >
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>संग्रह में PDF E-Book प्रकाशित करें</span>
                    </button>
                  </div>

                </div>
              ) : (
                /* Manage Published Works */
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-sm font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                      संग्रह की कुल पुस्तकें व कविताएँ ({poems.length})
                    </h3>

                    <div className="flex items-center gap-2">
                      {poems.length > 0 && onClearAllPoems && (
                        <button
                          onClick={onClearAllPoems}
                          className="px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-xs font-semibold transition-all flex items-center gap-1.5 font-['Noto_Serif_Devanagari']"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>पूरा संग्रह खाली करें (Clear All)</span>
                        </button>
                      )}

                      {onResetSampleCollection && (
                        <button
                          onClick={onResetSampleCollection}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-[#E2DAD0] text-[#1C1815] hover:bg-[#F2ECE0] text-xs font-semibold transition-all font-['Noto_Serif_Devanagari']"
                        >
                          सैंपल संग्रह पुनः लाएं
                        </button>
                      )}
                    </div>
                  </div>

                  {poems.length === 0 ? (
                    <div className="text-center py-12 bg-white/70 rounded-3xl border border-dashed border-[#E2DAD0] space-y-3 p-6">
                      <BookOpen className="w-8 h-8 text-[#8C827A] mx-auto" />
                      <p className="text-xs font-bold text-[#1C1815] font-['Noto_Serif_Devanagari']">
                        संग्रह में कोई पुस्तक या कविता नहीं है।
                      </p>
                      <button
                        onClick={() => setActiveTab("upload")}
                        className="text-xs text-[#221C18] font-bold underline font-['Noto_Serif_Devanagari']"
                      >
                        + नयी PDF Book अपलोड करें
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {poems.map((poem) => (
                        <div
                          key={poem.id}
                          className="p-4 bg-white border border-[#ECE6DA] rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:border-[#D5C9BA] transition-colors"
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className={`w-10 h-12 rounded-lg bg-gradient-to-br ${poem.coverBg || "from-amber-100 to-amber-50"} flex items-center justify-center text-[#1C1815] shrink-0 font-serif font-bold text-xs border border-[#E2DAD0]`}>
                              <Feather className="w-4 h-4 text-[#1C1815]" />
                            </div>
                            <div className="overflow-hidden">
                              <h4 className="text-xs font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815] truncate">{poem.title}</h4>
                              <p className="text-[11px] text-[#7E7369] font-serif">
                                लेखक: {poem.poet} • {poem.category}
                              </p>
                              {poem.pdfUrl && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1C1815] bg-[#F5EFDF] border border-[#E2DAD0] px-2 py-0.5 rounded-full mt-1">
                                  <FileText className="w-3 h-3 text-[#1C1815]" />
                                  <span>PDF Attached</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {onDeletePoem && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`क्या आप "${poem.title}" को संग्रह से हटाना चाहते हैं?`)) {
                                    onDeletePoem(poem.id);
                                  }
                                }}
                                className="p-2 rounded-full text-[#8C827A] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="संग्रह से हटाएं (Delete)"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-white border-t border-[#E8E1D3] flex items-center justify-between text-xs font-serif">
              <span className="flex items-center gap-1.5 text-[#635547] font-semibold">
                <Award className="w-4 h-4 text-[#1C1815]" />
                <span>CXN ERA Publisher System</span>
              </span>
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-full border border-[#E2DAD0] hover:bg-[#F2ECE0] text-[#5B5047] text-xs font-semibold"
              >
                बंद करें
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};
