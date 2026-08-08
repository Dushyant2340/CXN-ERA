import React, { useState } from "react";
import { PoemOrEBook, CategoryType, Chapter, Stanza } from "../types";
import { X, Plus, Trash2, Upload, FileText, CheckCircle2, Feather, Tag } from "lucide-react";
import confetti from "canvas-confetti";

interface PoemUploadModalProps {
  onClose: () => void;
  onSavePoem: (poem: PoemOrEBook) => void;
  isAdmin?: boolean;
  onAdminLogin?: (pin: string) => boolean;
}

const CATEGORIES_MAP = [
  { label: "प्रेम (Prem & Love)", value: "Prem & Love" },
  { label: "देश भक्ति (Patriotism)", value: "Veer Ras & Patriotism" },
  { label: "प्रकृति (Nature)", value: "Prakriti" },
  { label: "प्रेरणा (Motivation)", value: "Prerna" },
  { label: "जीवन (Life)", value: "Jivan" },
];

export const PoemUploadModal: React.FC<PoemUploadModalProps> = ({
  onClose,
  onSavePoem,
}) => {
  const [title, setTitle] = useState("");
  const [poet, setPoet] = useState("Dushyant Chauhan");
  const [category, setCategory] = useState<CategoryType>("Prem & Love");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("प्रेम, जीवन, कविता");

  // PDF File attachment state
  const [attachedPdfUrl, setAttachedPdfUrl] = useState<string | undefined>(undefined);
  const [attachedPdfName, setAttachedPdfName] = useState<string | undefined>(undefined);
  const [isProcessingPdf, setIsProcessingPdf] = useState(false);

  // Chapters & Stanzas state
  const [chapters, setChapters] = useState<Chapter[]>([
    {
      id: "ch-1",
      title: "अध्याय 1 / कविता पंक्तियाँ",
      stanzas: [
        {
          id: "st-1",
          lines: ["यहाँ कविता की पहली पंक्ति लिखें...", "यहाँ दूसरी पंक्ति लिखें..."],
        },
      ],
    },
  ]);

  const [activeChapterIdx] = useState(0);

  // Add Stanza
  const addStanza = () => {
    const updated = [...chapters];
    updated[activeChapterIdx].stanzas.push({
      id: `st-${Date.now()}-${Math.random()}`,
      lines: [""],
    });
    setChapters(updated);
  };

  // Remove Stanza
  const removeStanza = (sIdx: number) => {
    const updated = [...chapters];
    updated[activeChapterIdx].stanzas.splice(sIdx, 1);
    setChapters(updated);
  };

  // Update Line text
  const updateLineText = (sIdx: number, lIdx: number, value: string) => {
    const updated = [...chapters];
    updated[activeChapterIdx].stanzas[sIdx].lines[lIdx] = value;
    setChapters(updated);
  };

  // Add Line
  const addLineToStanza = (sIdx: number) => {
    const updated = [...chapters];
    updated[activeChapterIdx].stanzas[sIdx].lines.push("");
    setChapters(updated);
  };

  // Handle PDF or Text File Upload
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

        setChapters([
          {
            id: `ch-pdf-${Date.now()}`,
            title: `PDF Document: ${file.name}`,
            stanzas: [
              {
                id: `st-pdf-1`,
                lines: [
                  `📄 PDF Document: ${file.name}`,
                  `लेखक / Poet: ${poet || "Dushyant Chauhan"}`,
                  `यह PDF E-Book पाठक मोड में भी पढ़ी जा सकती है।`
                ],
              },
            ],
          },
        ]);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          const rawBlocks = content.split(/\n\s*\n/);
          const importedStanzas: Stanza[] = rawBlocks
            .filter((b) => b.trim().length > 0)
            .map((block, idx) => ({
              id: `imp-${idx}-${Date.now()}`,
              lines: block.split("\n").map((l) => l.trim()),
            }));

          if (importedStanzas.length > 0) {
            setChapters([
              {
                id: `ch-txt-${Date.now()}`,
                title: file.name,
                stanzas: importedStanzas,
              },
            ]);
          }
        }
        setAttachedPdfName(file.name);
        setIsProcessingPdf(false);
      };
      reader.readAsText(file);
    }
  };

  // Save / Publish
  const handlePublish = () => {
    if (!title.trim()) {
      alert("कृपया कविता या E-Book का शीर्षक (Title) दर्ज करें।");
      return;
    }

    const tagArray = tagsInput
      .split(/[,،]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newPoem: PoemOrEBook = {
      id: `cxn-${Date.now()}`,
      title: title.trim(),
      poet: poet.trim() || "Dushyant Chauhan",
      category: category,
      publisher: "CXN ERA • Dushyant Chauhan",
      isEBook: !!attachedPdfUrl,
      coverBg: "from-amber-100 via-stone-100 to-amber-50",
      coverPattern: "mandala",
      description: description.trim() || `${poet.trim() || "Dushyant Chauhan"} द्वारा रचित "${title.trim()}"`,
      chapters: chapters.map((ch) => ({
        ...ch,
        stanzas: ch.stanzas.filter((st) => st.lines.some((l) => l.trim().length > 0)),
      })),
      tags: tagArray.length > 0 ? tagArray : ["CXN ERA", poet.trim() || "Dushyant Chauhan"],
      publishedDate: new Date().toLocaleDateString("en-IN"),
      readCount: 1,
      likesCount: 1,
      isUserUploaded: true,
      pdfUrl: attachedPdfUrl,
      pdfFileName: attachedPdfName,
    };

    onSavePoem(newPoem);
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    onClose();
  };

  const currentChapter = chapters[activeChapterIdx] || chapters[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221C18]/60 backdrop-blur-sm overflow-y-auto font-serif">
      <div className="bg-[#F7F4EC] border border-[#E2DAD0] rounded-[32px] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl text-[#1C1815] overflow-hidden my-auto">
        
        {/* Modal Header */}
        <div className="px-8 py-5 border-b border-[#E8E1D3] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F5EFDF] text-[#1C1815] flex items-center justify-center font-bold border border-[#E2DAD0]">
              <Feather className="w-5 h-5 text-[#1C1815]" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                नयी कविता / E-Book जोड़ें
              </h2>
              <p className="text-xs text-[#7E7369] font-serif">
                CXN ERA by Dushyant Chauhan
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

        {/* Modal Form Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
          
          {/* PDF Drag & Drop Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#635547]">
              1. PDF E-Book या फ़ाइल अपलोड करें (Optional)
            </label>
            
            <div className="relative border-2 border-dashed border-[#D5C9BA] rounded-2xl p-6 text-center hover:bg-white/80 transition-all bg-white/50">
              <input
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              
              {isProcessingPdf ? (
                <div className="space-y-2 py-2">
                  <div className="w-7 h-7 border-2 border-[#1C1815] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-semibold text-[#1C1815]">PDF प्रोसेसिंग हो रही है...</p>
                </div>
              ) : attachedPdfName ? (
                <div className="flex items-center justify-between p-3 bg-[#F5EFDF] rounded-xl border border-[#E2DAD0] text-[#1C1815]">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-[#1C1815] shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold font-serif">{attachedPdfName}</p>
                      <p className="text-[10px] text-[#7E7369]">PDF संलग्न हो गई है</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedPdfUrl(undefined);
                      setAttachedPdfName(undefined);
                    }}
                    className="p-1.5 hover:bg-[#EAE3D5] rounded-full text-[#7E7369] z-20"
                    title="फ़ाइल हटाएं"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2 py-1">
                  <div className="w-10 h-10 rounded-full bg-[#F5EFDF] text-[#1C1815] flex items-center justify-center mx-auto border border-[#E2DAD0]">
                    <Upload className="w-5 h-5 text-[#1C1815]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
                      यहाँ PDF E-Book खींचें या क्लिक करके चुनें
                    </p>
                    <p className="text-xs text-[#7E7369]">
                      PDF (.pdf) या टेक्स्ट (.txt) फ़ाइलें समर्थित हैं
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-[#635547] mb-1.5">
              2. कविता या E-Book का शीर्षक (Title) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="जैसे: 'जीवन पथ', 'प्रेम की अनुभूति'..."
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-sm font-['Noto_Serif_Devanagari'] font-semibold focus:outline-none focus:border-[#221C18]"
            />
          </div>

          {/* Author Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#635547] mb-1.5">
                3. लेखक / कवि का नाम
              </label>
              <input
                type="text"
                value={poet}
                onChange={(e) => setPoet(e.target.value)}
                placeholder="Dushyant Chauhan"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-sm font-serif focus:outline-none focus:border-[#221C18]"
              />
            </div>

            {/* Category Select */}
            <div>
              <label className="block text-xs font-bold text-[#635547] mb-1.5">
                4. श्रेणी (Category)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-['Noto_Serif_Devanagari'] focus:outline-none focus:border-[#221C18]"
              >
                {CATEGORIES_MAP.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#635547] mb-1.5">
              5. विवरण या पंक्तियों का सारांश (Description)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="कविता या पुस्तक के बारे में संक्षेप में लिखें..."
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-serif focus:outline-none focus:border-[#221C18]"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-[#635547] mb-1.5">
              6. टैग्स (Tags - अल्पविराम से अलग करें)
            </label>
            <div className="relative flex items-center">
              <Tag className="w-4 h-4 text-[#8C827A] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="प्रेम, प्रकृति, जीवन"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2DAD0] text-[#1C1815] text-xs font-serif focus:outline-none focus:border-[#221C18]"
              />
            </div>
          </div>

          {/* Manual Lines Input Editor */}
          <div className="pt-3 border-t border-[#E8E1D3] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#635547] uppercase tracking-wider">
                कविता पंक्तियाँ (Manual Lines)
              </span>
              <button
                type="button"
                onClick={addStanza}
                className="px-3 py-1 rounded-full bg-white text-[#1C1815] border border-[#E2DAD0] text-xs font-semibold hover:bg-[#F2ECE0] transition-colors flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>+ पद्य (Stanza)</span>
              </button>
            </div>

            <div className="space-y-3">
              {currentChapter.stanzas.map((stanza, sIdx) => (
                <div key={stanza.id || sIdx} className="p-4 rounded-2xl bg-white border border-[#ECE6DA] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#635547]">
                    <span>पद्य {sIdx + 1}</span>
                    {currentChapter.stanzas.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStanza(sIdx)}
                        className="text-rose-500 hover:underline text-[11px]"
                      >
                        पद्य हटाएं
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {stanza.lines.map((lineText, lIdx) => (
                      <input
                        key={lIdx}
                        type="text"
                        value={lineText}
                        onChange={(e) => updateLineText(sIdx, lIdx, e.target.value)}
                        placeholder={`पंक्ति ${lIdx + 1}...`}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F9F6F0] border border-[#EAE3D5] text-[#1C1815] text-xs font-['Noto_Serif_Devanagari'] focus:outline-none focus:bg-white"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addLineToStanza(sIdx)}
                    className="text-[11px] text-[#7E7369] hover:text-[#1C1815] font-semibold flex items-center gap-1 pt-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ पंक्ति जोड़ें</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-8 py-4 border-t border-[#E8E1D3] bg-white flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-[#E2DAD0] hover:bg-[#F2ECE0] text-[#5B5047] text-xs font-semibold"
          >
            रद्द करें
          </button>

          <button
            onClick={handlePublish}
            className="px-7 py-2.5 rounded-full bg-[#221C18] text-white font-semibold text-xs hover:bg-black transition-all flex items-center gap-2 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>संग्रह में प्रकाशित करें</span>
          </button>
        </div>

      </div>
    </div>
  );
};
