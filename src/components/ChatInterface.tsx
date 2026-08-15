import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Dataset } from '../types';
import { DataVisualizer } from './DataVisualizer';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Calculator,
  Code2,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
  Download,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import Papa from 'papaparse';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  activeDataset: Dataset | null;
  isLoading: boolean;
}

const DEFAULT_SUGGESTED_QUESTIONS = [
  'Give me a summary of this dataset',
  'What is the total revenue?',
  'Which product or category sold the most?',
  'Show the sales trend over time',
  'Find missing values and data quality issues',
  'Compare regional performance',
];

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  activeDataset,
  isLoading,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleSuggestedClick = (question: string) => {
    if (isLoading) return;
    onSendMessage(question);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Top Header */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 sm:px-8 flex items-center justify-between shrink-0">
        <h1 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          AI Data Analyst
          <span className="text-slate-300 dark:text-slate-700 font-normal">/</span>
          <span className="text-slate-500 font-normal truncate max-w-[200px] sm:max-w-xs">
            {activeDataset ? activeDataset.name : 'No active dataset'}
          </span>
        </h1>
        <div className="flex items-center gap-3">
          {activeDataset && (
            <div className="hidden sm:flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {activeDataset.rows.length.toLocaleString()} rows • {activeDataset.meta.totalCols} cols
              </span>
            </div>
          )}
          <div className="px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/60 text-[11px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Gemini Engine
          </div>
        </div>
      </header>

      {/* Message Stream Feed */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Welcome to AI Data Analyst
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Ask any question about your uploaded CSV or Excel file in natural language. I will execute calculations and generate interactive charts.
              </p>
            </div>

            {/* Quick Prompts Box */}
            <div className="w-full space-y-2 pt-2">
              <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider text-left">
                Suggested Analysis Prompts
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {DEFAULT_SUGGESTED_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestedClick(q)}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all text-left shadow-xs hover:shadow-sm"
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-4 max-w-3xl ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                }`}
              >
                {msg.sender === 'user' ? 'YOU' : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Content Container */}
              <div className="space-y-3 flex-1 min-w-0">
                <div
                  className={`p-5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                {/* AI Analysis Result Output (Calculations, Charts, Tables, Query Code) */}
                {msg.sender === 'ai' && msg.analysisResult && (
                  <div className="space-y-3 pl-1">
                    {/* Calculated Exact Value Callout */}
                    {msg.analysisResult.calculatedValue && (
                      <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                          <Calculator className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-[10px] text-blue-600 dark:text-blue-400">
                            Calculated Exact Metric
                          </p>
                          <p className="font-bold text-base mt-0.5 text-slate-900 dark:text-slate-100">
                            {typeof msg.analysisResult.calculatedValue === 'object'
                              ? JSON.stringify(msg.analysisResult.calculatedValue)
                              : String(msg.analysisResult.calculatedValue)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Chart Component */}
                    {msg.analysisResult.chartConfig && (
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <DataVisualizer config={msg.analysisResult.chartConfig} />
                      </div>
                    )}

                    {/* Data Table Output */}
                    {msg.analysisResult.dataTable && msg.analysisResult.dataTable.length > 0 && (
                      <DataTableCard data={msg.analysisResult.dataTable} />
                    )}

                    {/* Query Code Inspector */}
                    {msg.analysisResult.queryCode && (
                      <QueryCodeInspector code={msg.analysisResult.queryCode} />
                    )}

                    {/* Follow-up Prompts */}
                    {msg.analysisResult.suggestedFollowUps && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {msg.analysisResult.suggestedFollowUps.map((prompt, i) => (
                          <button
                            key={i}
                            onClick={() => handleSuggestedClick(prompt)}
                            className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all cursor-pointer shadow-2xs"
                          >
                            + {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-4 max-w-3xl mr-auto">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-3 shadow-sm">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span className="font-medium text-slate-600 dark:text-slate-300">Executing data operations & reasoning...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Input Area */}
      <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Quick prompt suggestions pills above input */}
          {activeDataset && (
            <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => handleSuggestedClick('Summarize this dataset')}
                className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:border-blue-200 hover:text-blue-600 transition-all shadow-2xs whitespace-nowrap"
              >
                Summarize dataset
              </button>
              <button
                onClick={() => handleSuggestedClick('What are the main numeric averages?')}
                className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:border-blue-200 hover:text-blue-600 transition-all shadow-2xs whitespace-nowrap"
              >
                Numeric summary
              </button>
              <button
                onClick={() => handleSuggestedClick('Find data quality issues or missing values')}
                className="px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:border-blue-200 hover:text-blue-600 transition-all shadow-2xs whitespace-nowrap"
              >
                Data quality check
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                activeDataset
                  ? `Ask about your data (e.g. 'What are the top categories?', 'Show sales chart')...`
                  : 'Upload a CSV/Excel file or ask a question...'
              }
              disabled={isLoading}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 pl-6 pr-16 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all shadow-2xs"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="absolute right-3 bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-40 transition-colors shadow-sm cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Sub-component: Data Table Output
const DataTableCard: React.FC<{ data: any[] }> = ({ data }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!data || data.length === 0) return null;

  const cols = Object.keys(data[0]);

  const handleExportCSV = () => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'analysis_results.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="my-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <TableIcon className="w-3.5 h-3.5 text-blue-600" /> Result Dataset ({data.length} records)
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="text-[11px] text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
          >
            <Download className="w-3 h-3" /> CSV
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-0.5"
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className={`overflow-x-auto ${isExpanded ? 'max-h-96' : 'max-h-48'}`}>
        <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold sticky top-0">
            <tr>
              {cols.map((c) => (
                <th key={c} className="p-2.5 whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                {cols.map((c) => (
                  <td key={c} className="p-2.5 whitespace-nowrap">
                    {String(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Sub-component: Query Code Inspector
const QueryCodeInspector: React.FC<{ code: string }> = ({ code }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="my-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 overflow-hidden text-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-2.5 px-3 bg-slate-800/80 flex items-center justify-between text-slate-300 font-mono hover:bg-slate-800 transition"
      >
        <span className="flex items-center gap-1.5 text-[11px]">
          <Code2 className="w-3.5 h-3.5 text-blue-400" /> Analysis Execution Logic (Pandas / JS)
        </span>
        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {isOpen && (
        <pre className="p-3 text-[11px] font-mono leading-relaxed overflow-x-auto text-emerald-400 bg-slate-950">
          {code}
        </pre>
      )}
    </div>
  );
};
