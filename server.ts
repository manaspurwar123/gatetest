import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Middleware to parse large JSON payloads (base64 PDFs)
app.use(express.json({ limit: "50mb" }));

// Health check endpoint for Cloud Run / Container liveness probes
app.get(["/health", "/api/health"], (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Public config endpoint to tell frontend whether Gemini API is configured
app.get('/api/config', (_req, res) => {
  res.json({ geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

function normalizeText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function preprocessExtractedText(raw: string) {
  if (!raw) return "";
  const normalized = normalizeText(raw);
  const lines = normalized.split("\n").map((l) => l.trim());

  // Frequency map to detect repeating headers/footers
  const freq: Record<string, number> = {};
  for (const l of lines) {
    if (!l) continue;
    const key = l.length > 60 ? l.slice(0, 60) : l;
    freq[key] = (freq[key] || 0) + 1;
  }

  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (!line) continue;

    // Drop lines that are likely page numbers
    if (/^\d{1,4}$/.test(line)) continue;

    // Drop repeating header/footer lines seen across pages
    const key = line.length > 60 ? line.slice(0, 60) : line;
    if (freq[key] >= 3) continue;

    // Join hyphenated words at line breaks
    if (line.endsWith("-") && i + 1 < lines.length) {
      line = line.slice(0, -1) + lines[i + 1];
      i += 1;
    } else if (
      i + 1 < lines.length &&
      line.length < 80 &&
      /^[a-z\(\"']/.test(lines[i + 1])
    ) {
      // Probably a wrapped line; join with next line if next starts lowercase or punctuation
      line = line + " " + lines[i + 1];
      i += 1;
    }

    out.push(line);
  }

  // Re-normalize joined text
  return normalizeText(out.join("\n"));
}

function parseQuestionsFromText(text: string) {
  const cleaned = normalizeText(text);
  if (!cleaned) return [];

  const lines = cleaned.split("\n").map((line) => line.trim()).filter(Boolean);
  const questions: any[] = [];
  let current: any = null;

  const finalizeQuestion = () => {
    if (!current) return;

    const questionText = current.text.join(" ").trim();
    if (!questionText) {
      current = null;
      return;
    }

    const options = current.options.slice(0, 4);
    const answer = current.answer?.trim() || "";
    const type = options.length > 0 ? "MCQ" : "NAT";
    const correctAnswer = options.length > 0
      ? (answer ? String(["A", "B", "C", "D"].indexOf(answer.toUpperCase())) : "0")
      : answer || "0";

    questions.push({
      type,
      text: questionText,
      options,
      correctAnswer: correctAnswer !== "-1" ? correctAnswer : "0",
      positiveMarks: current.positiveMarks || 1,
      negativeMarks: current.negativeMarks || 0,
      solution: current.solution.join(" ").trim(),
    });
    current = null;
  };

  const isQuestionStart = (line: string) => {
    return /^(q(?:uestion)?\s*)?(\d+|[ivx]+)[\.):-]\s*/i.test(line) || /^(\d+)[\.)]\s+/i.test(line);
  };

  const isOptionLine = (line: string) => {
    return /^(\(?[A-Da-d]\)?|[1-4])[\.\):]\s+/.test(line) || /^option\s*[1-4]\s*[:\-]/i.test(line);
  };

  const isAnswerLine = (line: string) => {
    return /^(answer|correct\s*answer|ans)\s*[:\-]/i.test(line);
  };

  const isMarksLine = (line: string) => {
    return /^(marks?|positive\s*marks?|negative\s*marks?)\s*[:\-]/i.test(line);
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[-•*]\s*/, "").trim();
    if (!line) {
      finalizeQuestion();
      continue;
    }

    if (isQuestionStart(line)) {
      finalizeQuestion();
      current = {
        text: [line.replace(/^(q(?:uestion)?\s*)?(\d+|[ivx]+)[\.):-]\s*/i, "").replace(/^(\d+)[\.)]\s+/, "")],
        options: [],
        answer: "",
        positiveMarks: 1,
        negativeMarks: 0,
        solution: [],
      };
      continue;
    }

    if (!current) {
      current = {
        text: [line],
        options: [],
        answer: "",
        positiveMarks: 1,
        negativeMarks: 0,
        solution: [],
      };
      continue;
    }

    if (isOptionLine(line)) {
      const optionText = line.replace(/^(\(?[A-Da-d]\)?|[1-4])[\.\):]\s*/, "").trim();
      if (!optionText) continue;
      current.options.push(optionText);
      continue;
    }

    if (isAnswerLine(line)) {
      current.answer = line.replace(/^(answer|correct\s*answer|ans)\s*[:\-]\s*/i, "").trim();
      continue;
    }

    if (isMarksLine(line)) {
      const match = line.match(/([0-9.]+)(?:\s*[,/]\s*([0-9.]+))?/i);
      if (match) {
        current.positiveMarks = parseFloat(match[1]) || 1;
        if (match[2]) current.negativeMarks = parseFloat(match[2]) || 0;
      }
      continue;
    }

    current.text.push(line);
  }

  finalizeQuestion();
  return questions;
}

async function extractPdfText(fileData: string, mimeType: string) {
  if (!fileData) return "";
  try {
    // Try to require the package (handles CommonJS vs ESM shapes)
    let pdfParse: any;
    try {
      pdfParse = require('pdf-parse');
    } catch (reqErr) {
      const pdfModule = await import("pdf-parse");
      pdfParse = (pdfModule as any).default || pdfModule;
    }

    const buffer = Buffer.from(fileData, "base64");
    const result = await pdfParse(buffer, { max: 0 });
    if (result && typeof result.text === 'string') return result.text;
    if (typeof result === 'string') return result;
    return "";
  } catch (error) {
    console.warn("Local PDF parse failed, falling back to empty text", error && error.stack ? error.stack : error);
    return "";
  }
}

app.post("/api/extract", async (req, res) => {
  try {
    const { fileData, mimeType, isText, text } = req.body;

    let questions: any[] = [];
    let rawExtractedText = "";
    let extractedText = "";

    if (isText && text) {
      rawExtractedText = String(text || "");
      extractedText = preprocessExtractedText(rawExtractedText);
      questions = parseQuestionsFromText(extractedText);
    } else if (fileData) {
      rawExtractedText = await extractPdfText(fileData, mimeType || "application/pdf");
      extractedText = preprocessExtractedText(rawExtractedText);
      questions = parseQuestionsFromText(extractedText);
    } else {
      return res.status(400).json({ error: "No document or text provided." });
    }

    if (questions.length === 0 && process.env.GEMINI_API_KEY) {
      try {
        const promptText = `You are an expert exam paper parser specializing in GATE, TCS NQT, placement, and competitive exams.
Extract ALL questions from the provided document or text with 100% precision.`;

        const contentsInput = isText && text
          ? [text, promptText]
          : [{ inlineData: { data: fileData, mimeType: mimeType || "application/pdf" } }, promptText];

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: contentsInput,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING },
                      text: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING },
                      positiveMarks: { type: Type.NUMBER },
                      negativeMarks: { type: Type.NUMBER },
                      solution: { type: Type.STRING },
                    },
                    required: ["type", "text", "correctAnswer", "positiveMarks", "negativeMarks"],
                  },
                },
              },
              required: ["questions"],
            },
          },
        });

        let rawText = response.text || "";
        if (rawText.startsWith("```json")) {
          rawText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
        } else if (rawText.startsWith("```")) {
          rawText = rawText.replace(/^```\s*/, "").replace(/\s*```$/, "");
        }

        const parsedData = JSON.parse(rawText);
        questions = parsedData.questions || (Array.isArray(parsedData) ? parsedData : []);
      } catch (aiError: any) {
        console.warn("Gemini fallback failed", aiError);
      }
    }

    questions = questions.map((q: any) => ({
      ...q,
      text: typeof q.text === 'string' ? q.text.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : '',
      options: Array.isArray(q.options) ? q.options.map((opt: any) => typeof opt === 'string' ? opt.replace(/\\n/g, '\n').trim() : String(opt)) : [],
      solution: typeof q.solution === 'string' ? q.solution.replace(/\\n/g, '\n') : '',
      correctAnswer: typeof q.correctAnswer === 'string' ? q.correctAnswer.trim() : String(q.correctAnswer || '0')
    }));

    // Include both raw and preprocessed extractedText to help debug when parsing fails.
    res.json({ questions, extractedText, rawExtractedText });
  } catch (error: any) {
    console.error("Extraction error:", error);
    res.status(500).json({ error: error.message || "Failed to extract questions." });
  }
});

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

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
