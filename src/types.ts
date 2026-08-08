export type CategoryType = 
  | "All Collection"
  | "E-Books & Books"
  | "Prem & Love"
  | "Veer Ras & Patriotism"
  | "Bhakti & Spiritual"
  | "Ghazal & Shayari"
  | "Modern Poetry"
  | "Kids Poems";

export type ReaderThemeId = "parchment" | "white" | "sepia" | "night" | "emerald";

export interface ReaderThemeConfig {
  id: ReaderThemeId;
  name: string;
  hindiName: string;
  bgClass: string;
  cardBgClass: string;
  textClass: string;
  accentClass: string;
  borderClass: string;
  paperTextureBg?: string;
}

export type FontFamilyId = "notoSerif" | "yatraOne" | "rozhaOne" | "tiroHindi" | "hind" | "poppins" | "amita";

export interface Stanza {
  id: string;
  lines: string[];
  note?: string;
  isBookmarked?: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  stanzas: Stanza[];
  audioUrl?: string;
}

export interface PoemOrEBook {
  id: string;
  title: string;
  poet: string;
  poetBioBrief?: string;
  category: CategoryType;
  isEBook: boolean; // true = Multi-chapter E-Book, false = Single Poem
  coverBg: string; // Gradient or solid color hex
  publisher?: string; // e.g. "CXN Publication by Dushyant Chauhan"
  coverPattern?: "lotus" | "scroll" | "mandala" | "minimal" | "vintage";
  description: string;
  chapters: Chapter[];
  tags: string[];
  publishedDate: string;
  readCount?: number;
  likesCount?: number;
  isUserUploaded?: boolean;
  coverImage?: string;
  pdfUrl?: string;
  pdfFileName?: string;
}

export interface AIAnalysisResult {
  bhavarth: string;
  vyakhya: string;
  shabdarth: { word: string; meaning: string }[];
  alankarAndRas: string;
  inspirationalQuote: string;
}

export interface AIPoemGenResult {
  title: string;
  poetName: string;
  category: string;
  stanzas: string[];
  summary: string;
  rhymesSuggestion?: string[];
}

export interface PoetBio {
  name: string;
  era: string;
  born: string;
  famousWorks: string[];
  biography: string;
  styleAndThemes: string;
  awards?: string;
}
