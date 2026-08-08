import React, { useState, useEffect } from "react";
import { PoemOrEBook, CategoryType } from "./types";
import { INITIAL_POEMS } from "./data/initialPoems";
import { Header } from "./components/Header";
import { HeroBanner } from "./components/HeroBanner";
import { LibraryGrid } from "./components/LibraryGrid";
import { EBookReader } from "./components/EBookReader";
import { PoemUploadModal } from "./components/PoemUploadModal";
import { AdminPortalModal } from "./components/AdminPortalModal";
import { AICreatorModal } from "./components/AICreatorModal";
import { Footer } from "./components/Footer";

export default function App() {
  const SAMPLE_IDS = ["cxn-kavya-yatra", "cxn-veer-ras", "cxn-ghazal-sangrah", "cxn-aasha-ki-kiran", "cxn-prem-sagar", "cxn-bhakti-darshan"];

  const [poems, setPoems] = useState<PoemOrEBook[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("cxn_era_poems");
      if (stored !== null) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            // Filter out default sample IDs so author starts with clean collection
            return parsed.filter((p: PoemOrEBook) => !SAMPLE_IDS.includes(p.id));
          }
        } catch (e) {
          // ignore
        }
      }
    }
    return INITIAL_POEMS;
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cxn_admin_authenticated") === "true";
    }
    return false;
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("kavya_saved_ids");
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>("All Collection");
  const [typeFilter, setTypeFilter] = useState<"all" | "ebooks" | "single" | "user">("all");
  const [activeTab, setActiveTab] = useState<"library" | "saved" | "uploads">("library");

  // Modals state
  const [readingPoem, setReadingPoem] = useState<PoemOrEBook | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiModalMode, setAiModalMode] = useState<"analyze" | "write" | "bio">("analyze");
  const [analyzeStanzaData, setAnalyzeStanzaData] = useState<{
    poemTitle: string;
    poetName: string;
    stanzaText: string;
  } | undefined>(undefined);

  // Sync poems to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem("cxn_era_poems", JSON.stringify(poems));
    } catch (e) {
      // If QuotaExceededError occurs (large PDF base64 data URLs), store lightweight version locally
      try {
        const lightweight = poems.map((p) => ({
          ...p,
          pdfUrl: p.pdfUrl && p.pdfUrl.length > 300000 ? undefined : p.pdfUrl,
        }));
        localStorage.setItem("cxn_era_poems", JSON.stringify(lightweight));
      } catch (err) {
        // ignore storage errors
      }
    }
  }, [poems]);

  // Load server poems on mount
  useEffect(() => {
    const fetchServerPoems = async () => {
      try {
        const res = await fetch("/api/poems");
        const data = await res.json();
        if (data.success && Array.isArray(data.poems) && data.poems.length > 0) {
          const filteredServerPoems = data.poems.filter((p: PoemOrEBook) => !SAMPLE_IDS.includes(p.id));
          if (filteredServerPoems.length > 0) {
            setPoems((prev) => {
              const combined = [...filteredServerPoems, ...prev];
              const uniqueMap = new Map();
              combined.forEach((p) => uniqueMap.set(p.id, p));
              return Array.from(uniqueMap.values());
            });
          }
        }
      } catch (err) {
        console.warn("Could not fetch server poems, using local collection", err);
      }
    };

    fetchServerPoems();
  }, []);

  // Sync saved IDs to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem("kavya_saved_ids", JSON.stringify(savedIds));
    } catch (err) {
      // ignore
    }
  }, [savedIds]);

  // Toggle Save / Bookmark
  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Save new user poem or ebook
  const handleSaveUserPoem = async (newPoem: PoemOrEBook) => {
    // Optimistically update local React state so it immediately appears in the UI
    setPoems((prev) => [newPoem, ...prev.filter((p) => p.id !== newPoem.id)]);

    // Save to server endpoint
    try {
      const res = await fetch("/api/poems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPoem),
      });
      const data = await res.json();
      if (data.success && data.poem) {
        setPoems((prev) => [data.poem, ...prev.filter((p) => p.id !== data.poem.id)]);
      }
    } catch (err) {
      console.error("Failed to post poem to server", err);
    }
  };

  // Delete user uploaded or sample poem
  const handleDeleteUserPoem = async (id: string) => {
    setPoems((prev) => prev.filter((p) => p.id !== id));
    setSavedIds((prev) => prev.filter((i) => i !== id));

    try {
      await fetch(`/api/poems/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete poem from server", err);
    }
  };

  // Clear all poems from collection
  const handleClearAllPoems = () => {
    if (window.confirm("क्या आप निश्चित रूप से संग्रह की सभी कविताओं और पुस्तकों को हटाना चाहते हैं? (Confirm Clear All)")) {
      setPoems([]);
      setSavedIds([]);
      localStorage.setItem("cxn_era_poems", JSON.stringify([]));
      localStorage.setItem("kavya_saved_ids", JSON.stringify([]));
    }
  };

  // Restore default sample collection
  const handleResetSampleCollection = () => {
    setPoems(INITIAL_POEMS);
    localStorage.setItem("cxn_era_poems", JSON.stringify(INITIAL_POEMS));
  };

  // Admin Logout / Lock
  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    localStorage.removeItem("cxn_admin_authenticated");
  };

  // Open Stanza Analysis directly
  const handleAnalyzeStanza = (poemTitle: string, poetName: string, stanzaText: string) => {
    setAnalyzeStanzaData({ poemTitle, poetName, stanzaText });
    setAiModalMode("analyze");
    setShowAIModal(true);
  };

  // Filter poems for the current view
  const displayedPoems = poems.filter((poem) => {
    if (activeTab === "saved" && !savedIds.includes(poem.id)) {
      return false;
    }

    if (activeTab === "uploads" && !poem.isUserUploaded) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = poem.title.toLowerCase().includes(q);
      const matchPoet = poem.poet.toLowerCase().includes(q);
      const matchDesc = poem.description.toLowerCase().includes(q);
      const matchTags = poem.tags.some((t) => t.toLowerCase().includes(q));
      const matchPublisher = (poem.publisher || "").toLowerCase().includes(q);
      const matchLines = poem.chapters.some((ch) =>
        ch.stanzas.some((st) => st.lines.some((l) => l.toLowerCase().includes(q)))
      );
      if (!matchTitle && !matchPoet && !matchDesc && !matchTags && !matchPublisher && !matchLines) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#221C18] flex flex-col font-sans selection:bg-[#221C18] selection:text-white">
      
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenUpload={() => setShowUploadModal(true)}
        onOpenAIAssistant={() => {
          setAnalyzeStanzaData(undefined);
          setAiModalMode("analyze");
          setShowAIModal(true);
        }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedIds.length}
        isAdmin={isAdmin}
        onLogoutAdmin={handleLogoutAdmin}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        
        {/* Hero Section */}
        {activeTab === "library" && !searchQuery && (
          <HeroBanner
            onOpenUpload={() => setShowUploadModal(true)}
            onOpenAIAssistant={() => {
              setAnalyzeStanzaData(undefined);
              setAiModalMode("write");
              setShowAIModal(true);
            }}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
            totalBooksCount={poems.length}
            isAdmin={isAdmin}
          />
        )}

        {/* Tab Title Bar */}
        {activeTab !== "library" && (
          <div className="mb-8 p-5 rounded-2xl bg-white border border-[#E2DAD0] flex items-center justify-between font-serif shadow-sm">
            <h2 className="text-xl font-bold font-['Noto_Serif_Devanagari'] text-[#1C1815]">
              {activeTab === "saved" ? "सहेजी गई कविताएँ एवं E-Books" : "अपलोड की गई पुस्तकें एवं कविताएँ"}
            </h2>
            <button
              onClick={() => setActiveTab("library")}
              className="text-xs text-white font-semibold bg-[#221C18] hover:bg-black px-4 py-2 rounded-full transition-all shadow-sm"
            >
              ← मुख्य संग्रह पर लौटें
            </button>
          </div>
        )}

        {/* Main Poems & E-Books Library Grid */}
        <LibraryGrid
          poems={displayedPoems}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onReadPoem={(poem) => setReadingPoem(poem)}
          onAnalyzePoem={(poem) => {
            const firstStanza = poem.chapters[0]?.stanzas[0]?.lines.join("\n") || "";
            handleAnalyzeStanza(poem.title, poem.poet, firstStanza);
          }}
          onDeleteUserPoem={handleDeleteUserPoem}
          onClearAllPoems={handleClearAllPoems}
          onResetSampleCollection={handleResetSampleCollection}
          onShowPoetBio={() => {
            setAiModalMode("bio");
            setShowAIModal(true);
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

      </main>

      {/* Footer */}
      <Footer />

      {/* Fullscreen Interactive E-Book Reader Modal */}
      {readingPoem && (
        <EBookReader
          poem={readingPoem}
          onClose={() => setReadingPoem(null)}
          onAnalyzeStanza={handleAnalyzeStanza}
        />
      )}

      {/* Dedicated CXN ERA Author & Admin Portal Modal */}
      {showUploadModal && (
        <AdminPortalModal
          onClose={() => setShowUploadModal(false)}
          onSavePoem={handleSaveUserPoem}
          onDeletePoem={handleDeleteUserPoem}
          onClearAllPoems={handleClearAllPoems}
          onResetSampleCollection={handleResetSampleCollection}
          poems={poems}
          isAdmin={isAdmin}
          setIsAdmin={setIsAdmin}
        />
      )}

      {/* Gemini AI Kavya Assistant Modal */}
      {showAIModal && (
        <AICreatorModal
          initialMode={aiModalMode}
          initialStanza={analyzeStanzaData}
          onClose={() => setShowAIModal(false)}
          onSaveGeneratedPoem={handleSaveUserPoem}
        />
      )}

    </div>
  );
}
