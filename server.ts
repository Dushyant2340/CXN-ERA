import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// Server-side storage file path
const DATA_DIR = path.join(process.cwd(), "data");
const USER_POEMS_FILE = path.join(DATA_DIR, "uploaded_poems.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read server saved poems
function getSavedPoems() {
  if (fs.existsSync(USER_POEMS_FILE)) {
    try {
      const data = fs.readFileSync(USER_POEMS_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to read user poems file", e);
      return [];
    }
  }
  return [];
}

// Helper to save server poems
function savePoems(poems: any[]) {
  try {
    fs.writeFileSync(USER_POEMS_FILE, JSON.stringify(poems, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save user poems file", e);
  }
}

// Gemini AI Helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// --- API ENDPOINTS ---

// 1. Get user uploaded server poems
app.get("/api/poems", (req, res) => {
  const poems = getSavedPoems();
  res.json({ success: true, poems });
});

// 2. Save new uploaded poem or ebook
app.post("/api/poems", (req, res) => {
  try {
    const newPoem = req.body;
    if (!newPoem || !newPoem.title) {
      return res.status(400).json({ error: "Title and content are required" });
    }
    const existing = getSavedPoems();
    const updated = [newPoem, ...existing.filter((p: any) => p.id !== newPoem.id)];
    savePoems(updated);
    res.json({ success: true, poem: newPoem });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save poem" });
  }
});

// 3. Delete poem
app.delete("/api/poems/:id", (req, res) => {
  try {
    const { id } = req.params;
    const existing = getSavedPoems();
    const updated = existing.filter((p: any) => p.id !== id);
    savePoems(updated);
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete poem" });
  }
});

// 4. Gemini AI Poem Stanza Analysis (भावार्थ / व्याख्या)
app.post("/api/gemini/analyze-poem", async (req, res) => {
  try {
    const { title, poet, stanza } = req.body;
    if (!stanza) {
      return res.status(400).json({ error: "Stanza content is required" });
    }

    const ai = getGeminiClient();
    const prompt = `आप एक प्रकांड हिंदी साहित्य विशेषज्ञ, आचार्य और समालोचक हैं। 
निम्न काव्य पंक्तियों/पद का विस्तृत, सरल और मर्मस्पर्शी भावार्थ तथा व्याख्या प्रदान करें:

कविता का शीर्षक: ${title || "अज्ञात"}
कवि का नाम: ${poet || "अज्ञात"}
काव्य पंक्तियाँ:
"${stanza}"

कृपया उत्तर को स्वच्छ JSON प्रारूप में दें जिसमें निम्नलिखित कुंजियाँ (keys) हों:
1. "bhavarth": "सरल और भावपूर्ण हिंदी में पंक्तियों का मुख्य भाव/अर्थ",
2. "vyakhya": "विस्तृत व्याख्या (context and message)",
3. "shabdarth": [{"word": "कठिन शब्द", "meaning": "उसका सरल अर्थ"}],
4. "alankarAndRas": "काव्य सौंदर्य, रस, छंद और अलंकार (यदि लागू हो)",
5. "inspirationalQuote": "इस काव्य खंड से मिलने वाली प्रेरणादायी सीख (1-2 वाक्य)"

केवल शुद्ध JSON ऑब्जेक्ट वापस दें।`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    res.json({ success: true, analysis: result });
  } catch (err: any) {
    console.error("Gemini Analysis Error:", err);
    res.status(500).json({ error: err.message || "व्याख्या प्राप्त करने में त्रुटि हुई।" });
  }
});

// 5. Gemini AI Poem Creation Assistant (कविता रचना व तुकबंदी)
app.post("/api/gemini/generate-poem", async (req, res) => {
  try {
    const { theme, style, mood, linesToContinue, rhymingWords } = req.body;

    const ai = getGeminiClient();
    const prompt = `आप एक महान हिंदी कवि हैं। उपयोगकर्ता की इच्छा के अनुसार एक सुंदर हिंदी कविता की रचना करें।

विषय (Theme): ${theme || "प्रकृति और जीवन"}
काव्य शैली/रस (Mood): ${mood || "शांत और प्रेरणादायक"}
अतिरिक्त निर्देश / शुरूआती पंक्तियाँ: ${linesToContinue || "खुद से रचना करें"}
तुकबंदी/शब्द (Rhymes): ${rhymingWords || "स्वभाविक तुक"}

कृपया परिणाम को निम्न JSON प्रारूप में लौटाएं:
{
  "title": "कविता का सुंदर शीर्षक",
  "poetName": "आपका काव्यात्मक उपनाम (या उपयोगकर्ता द्वारा)",
  "category": "विषय की श्रेणी",
  "stanzas": [
    "पहला पद (4-6 पंक्तियाँ)",
    "दूसरा पद (4-6 पंक्तियाँ)",
    "तीसरा पद (4-6 पंक्तियाँ)"
  ],
  "summary": "कविता का संक्षेप में मूल संदेश",
  "rhymesSuggestion": ["तुकबंदी शब्द 1", "तुकबंदी शब्द 2"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    res.json({ success: true, poem: result });
  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    res.status(500).json({ error: err.message || "कविता बनाने में त्रुटि हुई।" });
  }
});

// 6. Gemini Poet Bio Generator (कवि परिचय)
app.post("/api/gemini/poet-bio", async (req, res) => {
  try {
    const { poetName } = req.body;
    if (!poetName) {
      return res.status(400).json({ error: "Poet name is required" });
    }

    const ai = getGeminiClient();
    const prompt = `हिंदी साहित्य के महान कवि '${poetName}' का संक्षिप्त एवं आदरयुक्त जीवन परिचय (Biography) और साहित्यिक योगदान हिंदी में लिखें।

JSON प्रारूप:
{
  "name": "${poetName}",
  "era": "काव्य काल (उदा. छायावाद, प्रगतिवाद, भक्ति काल आदि)",
  "born": "जन्म काल/स्थान",
  "famousWorks": ["प्रमुख रचना 1", "प्रमुख रचना 2", "प्रमुख रचना 3"],
  "biography": "संक्षिप्त एवं प्रेरणादायक जीवनी (3-4 पैराग्राफ)",
  "styleAndThemes": "काव्य शैली एवं मुख्य विषय",
  "awards": "पुरस्कार या सम्मान (यदि ज्ञात हो)"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    res.json({ success: true, bio: result });
  } catch (err: any) {
    console.error("Gemini Poet Bio Error:", err);
    res.status(500).json({ error: err.message || "कवि परिचय प्राप्त करने में त्रुटि हुई।" });
  }
});

// Serve Vite application
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
