import React from "react";
import { PoemOrEBook, CategoryType } from "../types";
import { Search, Bookmark, Sparkles, Trash2, ArrowRight, Tag } from "lucide-react";

interface LibraryGridProps {
  poems: PoemOrEBook[];
  selectedCategory: CategoryType;
  setSelectedCategory: (cat: CategoryType) => void;
  typeFilter: "all" | "ebooks" | "single" | "user";
  setTypeFilter: (filter: "all" | "ebooks" | "single" | "user") => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onReadPoem: (poem: PoemOrEBook) => void;
  onAnalyzePoem: (poem: PoemOrEBook) => void;
  onDeleteUserPoem: (id: string) => void;
  onClearAllPoems?: () => void;
  onResetSampleCollection?: () => void;
  onShowPoetBio: (poetName: string) => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

const CATEGORY_MAP: { label: string; value: string }[] = [
  { label: "सभी", value: "All Collection" },
  { label: "ई-बुक्स & पुस्तकें", value: "E-Books & Books" },
  { label: "जीवन", value: "Jivan" },
  { label: "देश भक्ति", value: "Veer Ras & Patriotism" },
  { label: "प्रकृति", value: "Prakriti" },
  { label: "प्रेम", value: "Prem & Love" },
  { label: "प्रेरणा", value: "Prerna" },
];

export const LibraryGrid: React.FC<LibraryGridProps> = ({
  poems,
  selectedCategory,
  setSelectedCategory,
  savedIds,
  onToggleSave,
  onReadPoem,
  onAnalyzePoem,
  onDeleteUserPoem,
  onClearAllPoems,
  onResetSampleCollection,
  searchQuery = "",
  setSearchQuery,
}) => {
  // Filter by category map
  const filteredPoems = poems.filter((poem) => {
    if (selectedCategory === "All Collection") return true;
    if (
      selectedCategory === "E-Books & Books" &&
      (poem.isEBook || poem.pdfUrl || poem.category.includes("Book") || poem.category.includes("E-Book"))
    )
      return true;
    if (
      selectedCategory === "Jivan" &&
      (poem.category.includes("Jivan") || poem.category.includes("जीवन") || poem.tags.some((t) => t.includes("जीवन") || t.includes("life")))
    )
      return true;
    if (
      selectedCategory === "Prakriti" &&
      (poem.category.includes("Prakriti") || poem.category.includes("प्रकृति") || poem.tags.some((t) => t.includes("प्रकृति") || t.includes("nature")))
    )
      return true;
    if (
      selectedCategory === "Prerna" &&
      (poem.category.includes("Prerna") || poem.category.includes("प्रेरणा") || poem.tags.some((t) => t.includes("प्रेरणा") || t.includes("motivation")))
    )
      return true;
    if (
      selectedCategory === "Prem & Love" &&
      (poem.category.includes("Prem") || poem.category.includes("प्रेम") || poem.tags.some((t) => t.includes("प्रेम") || t.includes("प्यार")))
    )
      return true;
    if (
      selectedCategory === "Veer Ras & Patriotism" &&
      (poem.category.includes("Veer") || poem.category.includes("वीर") || poem.tags.some((t) => t.includes("देश") || t.includes("तिरंगा")))
    )
      return true;
    return poem.category === selectedCategory;
  });

  return (
    <div className="space-y-8 mb-16 max-w-7xl mx-auto px-2 sm:px-4">
      
      {/* Search Bar (Exact match for Kavita Sangrah) */}
      <div className="max-w-2xl mx-auto relative mb-6">
        <div className="relative flex items-center bg-white rounded-full border border-[#E2DAD0] shadow-sm hover:border-[#D5C9BA] transition-all overflow-hidden">
          <Search className="w-5 h-5 text-[#8C827A] absolute left-5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            placeholder="कविता खोजिए..."
            className="w-full pl-13 pr-6 py-3.5 bg-transparent text-[#1C1815] text-sm font-['Noto_Serif_Devanagari'] placeholder-[#8C827A] focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery && setSearchQuery("")}
              className="mr-4 text-xs font-semibold text-[#8C827A] hover:text-[#1C1815]"
            >
              साफ़ करें
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
        {CATEGORY_MAP.map((cat) => {
          const isActive = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value as CategoryType)}
              className={`px-5 py-2 rounded-full text-xs font-semibold font-['Noto_Serif_Devanagari'] transition-all ${
                isActive
                  ? "bg-[#221C18] text-white shadow-sm"
                  : "bg-white text-[#221C18] border border-[#E2DAD0] hover:bg-[#F2ECE0]"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Grid List of Poems / E-Books */}
      {filteredPoems.length === 0 ? (
        <div className="text-center py-20 bg-white/60 rounded-3xl border border-dashed border-[#E2DAD0] p-8 space-y-4 max-w-lg mx-auto mt-8">
          <h3 className="text-lg font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
            संग्रह में कोई कविता नहीं है
          </h3>
          <p className="text-xs text-[#7E7369] font-serif">
            {searchQuery ? "कृपया अपनी खोज बदलें।" : "कोई कविता उपलब्ध नहीं है।"}
          </p>

          {onResetSampleCollection && poems.length === 0 && (
            <div className="pt-2">
              <button
                onClick={onResetSampleCollection}
                className="px-5 py-2 rounded-full bg-[#221C18] text-white text-xs font-bold hover:bg-black transition-all shadow-sm font-['Noto_Serif_Devanagari']"
              >
                सैंपल कविता संग्रह पुनः लाएं
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-4">
          {filteredPoems.map((poem) => {
            const isSaved = savedIds.includes(poem.id);
            const isPdf = !!poem.pdfUrl || poem.isEBook;
            const displayCategory = isPdf
              ? "📄 PDF E-Book"
              : poem.category.includes("Prem") 
              ? "प्रेम" 
              : poem.category.includes("Veer") 
              ? "देश भक्ति" 
              : poem.category.includes("Prakriti")
              ? "प्रकृति"
              : poem.category.includes("Prerna")
              ? "प्रेरणा"
              : poem.category.includes("Jivan")
              ? "जीवन"
              : poem.category || "कविता";

            const snippetText = poem.description || (poem.chapters[0]?.stanzas[0]?.lines.slice(0, 3).join(", ") + "...");

            return (
              <div
                key={poem.id}
                onClick={() => onReadPoem(poem)}
                className="group relative bg-white rounded-[28px] border border-[#ECE6DA] p-7 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-md transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Category Pill Tag & Bookmark */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3.5 py-1 rounded-full text-xs font-bold font-['Noto_Serif_Devanagari'] ${
                      isPdf ? "bg-[#221C18] text-white" : "bg-[#F5EFDF] text-[#635547]"
                    }`}>
                      {displayCategory}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(poem.id);
                      }}
                      className={`p-1.5 rounded-full transition-all ${
                        isSaved ? "text-[#1C1815]" : "text-[#A3998E] hover:text-[#1C1815]"
                      }`}
                      title={isSaved ? "सहेजा गया" : "सहेजें"}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current text-[#1C1815]" : ""}`} />
                    </button>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815] mb-2 group-hover:text-[#000] transition-colors leading-snug">
                    {poem.title}
                  </h3>

                  {/* Description / Snippet */}
                  <p className="text-sm text-[#5B5047] leading-relaxed line-clamp-3 mb-6 font-serif">
                    {snippetText}
                  </p>
                </div>

                <div>
                  {/* Tags Pill List */}
                  {poem.tags && poem.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-5">
                      {poem.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-3 py-0.5 bg-[#F9F6F0] text-[#554A40] border border-[#EAE3D5] text-[11px] rounded-full font-sans"
                        >
                          <Tag className="w-2.5 h-2.5 text-[#8C827A]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Link: "पढ़िए →" */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE0]">
                    <div className="flex items-center gap-1 text-sm font-bold text-[#1C1815] group-hover:translate-x-1 transition-transform font-['Noto_Serif_Devanagari']">
                      <span>पढ़िए</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>

                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onAnalyzePoem(poem)}
                        title="AI व्याख्या"
                        className="p-1.5 rounded-full text-[#8C827A] hover:text-[#1C1815] hover:bg-[#F5EFDF] transition-colors"
                      >
                        <Sparkles className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

