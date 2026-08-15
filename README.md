# AI Data Analyst 📊🤖

An intelligent, interactive AI-powered data analysis platform that lets users upload CSV and Excel datasets, ask questions in natural language, perform statistical computations, generate dynamic interactive visualizations, profile dataset health, and clean dirty data automatically.

---

## ✨ Features

- **💬 Conversational Data QA**: Ask natural language questions (e.g., *"What is the average revenue by region?"*, *"Compare monthly sales trends"*). The AI reasons through schemas, plans operations, and delivers clear explanations.
- **⚡ Hybrid Execution Engine**: Combines server-side Gemini AI for intent parsing with deterministic, exact client-side JavaScript/Pandas-equivalent execution for numerical precision and speed.
- **📈 Interactive Visualizations**: Automatically generates relevant charts (Bar, Line, Area, Pie) powered by Recharts with hover tooltips and responsive layouts.
- **🔍 Comprehensive Data Profiling**: Inspect quality health scores (0–100), missing value percentages, duplicate record detection, column data types, and min/mean/max distribution statistics.
- **🧹 Automated Data Cleaner**: 
  - Deduplicate identical records
  - Impute missing numeric values (mean, median, zero, or drop)
  - Handle missing categorical values (mode imputation, placeholder, or drop)
  - Trim whitespace and parse/standardize date formats
  - Export sanitized data directly to CSV
- **📁 File Upload & Preset Samples**: Supports `.csv`, `.xlsx`, and `.xls` files with instant drag-and-drop loading, alongside built-in realistic business sample datasets.
- **💻 Query Logic Inspector**: Inspect the generated calculation and filtering logic for full transparency and reproducibility.
- **📥 CSV Export**: Export calculation results, filtered tables, and cleaned datasets with a single click.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion
- **Visualizations & Icons**: Recharts, Lucide React
- **Data Parsing & Manipulation**: PapaParse (CSV), SheetJS/XLSX (Excel)
- **Backend / API**: Express 4, Node.js, `tsx`, `esbuild`
- **AI Engine**: `@google/genai` (Google Gen AI SDK with Gemini models)

---

## 📂 Project Structure

```
├── .env.example              # Environment variables template
├── metadata.json             # Applet configuration & metadata
├── package.json              # Project dependencies and scripts
├── server.ts                 # Express backend server with Gemini AI API route
├── src/
│   ├── App.tsx               # Main application controller & modal orchestration
│   ├── main.tsx              # React entry point
│   ├── index.css             # Tailwind CSS global styles
│   ├── types.ts              # TypeScript interfaces & data models
│   ├── components/
│   │   ├── ChatInterface.tsx         # Chat feed, question prompts & metric displays
│   │   ├── DataCleanerModal.tsx      # Interactive data cleaning & sanitization tool
│   │   ├── DataPreviewModal.tsx      # Tabular data grid inspector with search & pagination
│   │   ├── DataVisualizer.tsx        # Recharts visualization renderer (Bar, Line, Area, Pie)
│   │   ├── DatasetInsightsPanel.tsx  # Quality overview, warnings, and schema breakdown
│   │   └── Sidebar.tsx               # File uploader, active dataset badge, and sample selector
│   ├── data/
│   │   └── sampleDatasets.ts         # Pre-loaded mock business datasets
│   └── lib/
│       ├── analysisEngine.ts         # Deterministic aggregation, grouping & math engine
│       ├── dataCleaner.ts            # Sanitization and missing-value imputation algorithms
│       └── dataProfiler.ts           # Schema detection, data health scoring & stats generator
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js**: v18+ (v20+ recommended)
- **npm** or **pnpm** / **yarn**

### 2. Installation

Clone the repository and install the dependencies:

```bash
npm install
```

### 3. Environment Configuration

Copy `.env.example` to `.env` and provide your Gemini API key:

```bash
cp .env.example .env
```

Set the following variable in `.env`:

```env
GEMINI_API_KEY="your-gemini-api-key"
```

> **Note**: In Google AI Studio Build, `GEMINI_API_KEY` is securely injected into the backend container at runtime.

### 4. Running the Application

Start the development server with Hot Module Replacement and live backend execution:

```bash
npm run dev
```

The app will be accessible at `http://localhost:3000`.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express backend + Vite frontend in development mode on port 3000 |
| `npm run build` | Compiles the React frontend to `dist/` and bundles `server.ts` into `dist/server.cjs` |
| `npm run start` | Runs the production CommonJS server (`node dist/server.cjs`) |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes compiled build artifacts and cached output files |

---

## 🔒 Security & Privacy

- All API keys (including `GEMINI_API_KEY`) remain strictly on the backend server (`server.ts`) and are never exposed to the client browser.
- Raw tabular datasets are processed locally in-browser; only structural metadata (schema, column names, summary types) is passed to the AI model for intent parsing.
