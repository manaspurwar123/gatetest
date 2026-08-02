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

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.post("/api/extract", async (req, res) => {
  try {
    const { fileData, mimeType, isText, text } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
    }

    let contentsInput: any[] = [];
    const promptText = `You are an expert exam paper parser specializing in GATE, TCS NQT, placement, and competitive exams.
Extract ALL questions from the provided document or text with 100% precision.

Instructions for question fields:
1. "text": The complete question text. Preserve original line breaks and formatting. For math formulas, use standard LaTeX notation enclosed in $...$ or $$...$$ (e.g., $x^2$, $\\frac{a}{b}$, $\\Theta(n \\log n)$, $\\int_0^1 f(x)dx$). If the question contains code, format it in triple backticks \`\`\`.
2. "options": Array of 4 strings corresponding to options (A, B, C, D) for MCQ and MSQ. Strip prefixes like "(A)", "A.", "Option 1". Use $...$ for LaTeX in options. Provide empty array [] for NAT questions.
3. "correctAnswer": For MCQ, option index '0', '1', '2', or '3'. For MSQ, comma-separated option indices like '0,2'. For NAT, exact numeric value (e.g., '12.5') or range 'min:max' (e.g., '2.4:2.6').
4. "type": Must be "MCQ", "MSQ", or "NAT".
5. "positiveMarks": Number (e.g., 1 or 2).
6. "negativeMarks": Number. CRITICAL: For TCS / TCS NQT papers or placement papers, there is NO negative marking (set negativeMarks: 0). For GATE MCQ, set 0.33 for 1-mark and 0.66 for 2-mark (GATE MSQ and NAT have 0 negative marks).
7. "solution": Detailed solution explanation if provided in the text.`;

    if (isText && text) {
      contentsInput = [text, promptText];
    } else if (fileData) {
      // Use native PDF multimodal capabilities of Gemini 3.6 Flash
      // This directly reads PDF text, layout, mathematical formulas, and options with top precision
      contentsInput = [
        {
          inlineData: {
            data: fileData,
            mimeType: mimeType || "application/pdf",
          },
        },
        promptText,
      ];
    } else {
      return res.status(400).json({ error: "No document or text provided." });
    }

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
                  type: {
                    type: Type.STRING,
                    description: "Question type: 'MCQ', 'MSQ', or 'NAT'",
                  },
                  text: {
                    type: Type.STRING,
                    description: "The main question text, including equations and formatting.",
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Array of 4 options for MCQ/MSQ. Empty for NAT.",
                  },
                  correctAnswer: {
                    type: Type.STRING,
                    description: "Correct option index(es) like '0' or '0,1' for MSQ, or numeric answer/range for NAT.",
                  },
                  positiveMarks: {
                    type: Type.NUMBER,
                    description: "Positive marks for correct answer, usually 1 or 2.",
                  },
                  negativeMarks: {
                    type: Type.NUMBER,
                    description: "Negative marks for wrong answer. Usually 0.33 or 0.66 for MCQ. 0 for MSQ/NAT.",
                  },
                  solution: {
                    type: Type.STRING,
                    description: "Solution explanation, if available.",
                  },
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
    // Clean potential markdown wrapping
    if (rawText.startsWith("```json")) {
      rawText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (rawText.startsWith("```")) {
      rawText = rawText.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    const parsedData = JSON.parse(rawText);
    let questions = parsedData.questions || (Array.isArray(parsedData) ? parsedData : []);

    // Clean up text formatting and escaped string issues
    questions = questions.map((q: any) => ({
      ...q,
      text: typeof q.text === 'string' ? q.text.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : '',
      options: Array.isArray(q.options) ? q.options.map((opt: any) => typeof opt === 'string' ? opt.replace(/\\n/g, '\n').trim() : String(opt)) : [],
      solution: typeof q.solution === 'string' ? q.solution.replace(/\\n/g, '\n') : '',
      correctAnswer: typeof q.correctAnswer === 'string' ? q.correctAnswer.trim() : String(q.correctAnswer || '0')
    }));

    res.json({ questions });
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
