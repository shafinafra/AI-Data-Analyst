import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini API client on the server
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is missing.");
    }
    genAIClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Chat & Data Query Route
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, datasetMeta, activeDatasetName } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGenAI();

    const systemInstruction = `
You are an expert Senior AI Data Analyst.
Your role is to understand user queries about tabular datasets, reason about the data schema, and determine the exact data analysis operation required.

Active Dataset Name: ${activeDatasetName || "Uploaded Dataset"}
Dataset Schema Summary:
- Total Rows: ${datasetMeta?.totalRows || 0}
- Total Columns: ${datasetMeta?.totalCols || 0}
- Column Details: ${JSON.stringify(datasetMeta?.columns || [])}
- Numerical Columns: ${JSON.stringify(datasetMeta?.numericalCols || [])}
- Categorical Columns: ${JSON.stringify(datasetMeta?.categoricalCols || [])}
- Date Columns: ${JSON.stringify(datasetMeta?.dateCols || [])}
- Summary Statistics / Sample Metrics: ${JSON.stringify(datasetMeta?.sampleStats || {})}

GUIDELINES:
1. Always be precise, objective, and data-driven.
2. Formulate a structured analysis response containing:
   - "explanation": Clear, natural language answer and contextual breakdown.
   - "operation": A structured data analysis command to execute on the dataset (e.g. aggregate, groupby, filter, trend, correlation, outliers, summary).
   - "chartRecommendation": Recommended visualization if relevant (chartType: 'bar'|'line'|'pie'|'scatter'|'histogram'|'box', xKey, yKey, title, groupByKey).
   - "suggestedFollowUps": 3 relevant follow-up questions specific to this dataset.
3. If the user asks for a chart or visual, ALWAYS recommend a chartType ('bar', 'line', 'pie', 'scatter', or 'histogram') with appropriate column keys.
4. If context ("it", "they", "that category") is used, rely on the recent chat history provided.
5. Every numerical claim must be backed up by the dataset schema or calculated results.
`;

    // Construct conversation payload
    const formattedHistory = (history || []).map((h: { sender: string; text: string }) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.text }],
    }));

    const contents = [
      ...formattedHistory,
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "Comprehensive natural language response and analytical findings.",
            },
            operation: {
              type: Type.OBJECT,
              description: "Structured operation command for execution engine.",
              properties: {
                type: {
                  type: Type.STRING,
                  description: "Operation type: 'summary' | 'groupby' | 'aggregate' | 'filter' | 'trend' | 'correlation' | 'outliers' | 'top_n'",
                },
                targetColumn: { type: Type.STRING, description: "Target column name" },
                groupColumn: { type: Type.STRING, description: "Grouping column name if applicable" },
                aggFunc: {
                  type: Type.STRING,
                  description: "Aggregation function: 'sum' | 'mean' | 'median' | 'count' | 'min' | 'max'",
                },
                filterCondition: { type: Type.STRING, description: "Filter string description or code" },
                topN: { type: Type.NUMBER, description: "Number of top records to return" },
                sortBy: { type: Type.STRING, description: "'asc' or 'desc'" },
              },
            },
            chartRecommendation: {
              type: Type.OBJECT,
              description: "Visualization configuration",
              properties: {
                chartType: { type: Type.STRING, description: "'bar' | 'line' | 'pie' | 'scatter' | 'histogram' | 'box'" },
                xKey: { type: Type.STRING, description: "Key for X-axis" },
                yKey: { type: Type.STRING, description: "Key for Y-axis" },
                groupByKey: { type: Type.STRING, description: "Key for grouping or color series" },
                title: { type: Type.STRING, description: "Title of the chart" },
              },
            },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 follow-up questions",
            },
          },
          required: ["explanation"],
        },
      },
    });

    const rawText = response.text || "{}";
    let parsedResult;
    try {
      parsedResult = JSON.parse(rawText);
    } catch {
      parsedResult = { explanation: rawText };
    }

    return res.json({ success: true, result: parsedResult });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({
      success: false,
      error: error?.message || "Failed to process chat message.",
    });
  }
});

async function startServer() {
  // Setup Vite in dev, serve static in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
