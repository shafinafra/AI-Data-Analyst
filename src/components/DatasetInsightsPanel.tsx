import React from 'react';
import { Dataset } from '../types';
import { generateAutomatedInsights } from '../lib/dataProfiler';
import { ShieldCheck, AlertTriangle, Layers, TrendingUp, Info } from 'lucide-react';

interface DatasetInsightsPanelProps {
  dataset: Dataset | null;
  onOpenTableModal: () => void;
  onOpenCleanerModal: () => void;
}

export const DatasetInsightsPanel: React.FC<DatasetInsightsPanelProps> = ({
  dataset,
  onOpenTableModal,
  onOpenCleanerModal,
}) => {
  if (!dataset) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
        No dataset uploaded. Select or upload a CSV/Excel file to see automated insights.
      </div>
    );
  }

  const meta = dataset.meta;
  const insights = generateAutomatedInsights(meta, dataset.rows);

  return (
    <div className="space-y-6">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Rows</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">{meta.totalRows.toLocaleString()}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Columns</p>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">{meta.totalCols}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Quality Score</p>
          <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">{meta.qualityScore}/100</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Null Records</p>
          <p className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">{meta.missingValueRows}</p>
        </div>
      </div>

      {/* Automated Key Insights List */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-600" /> Automated Key Insights
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{insight.title}</span>
                {insight.metric && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                    {insight.metric}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{insight.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data Health Warnings */}
      {meta.qualityWarnings.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2">
          <h4 className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Data Quality Warnings
          </h4>
          <div className="space-y-1.5">
            {meta.qualityWarnings.map((w) => (
              <div key={w.id} className="text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <span className="text-amber-500 font-bold">•</span>
                <span>
                  <strong>{w.title}:</strong> {w.description}
                </span>
              </div>
            ))}
          </div>
          <button
            onClick={onOpenCleanerModal}
            className="mt-2 text-xs text-amber-700 dark:text-amber-300 font-medium underline hover:text-amber-900 transition"
          >
            Launch Data Cleaner to fix these warnings →
          </button>
        </div>
      )}

      {/* Columns Schema Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" /> Columns Schema & Profiling
          </h4>
          <button
            onClick={onOpenTableModal}
            className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
          >
            Inspect full table data →
          </button>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 font-semibold border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="p-3">Column Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Nulls %</th>
                <th className="p-3">Unique</th>
                <th className="p-3">Summary Metrics (Min / Mean / Max)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {meta.columns.map((col) => (
                <tr key={col.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                  <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{col.name}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase ${
                        col.type === 'numeric'
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                          : col.type === 'date'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                      }`}
                    >
                      {col.type}
                    </span>
                  </td>
                  <td className="p-3">
                    {col.missingCount > 0 ? (
                      <span className="text-amber-600 font-medium">{col.missingPercentage}% ({col.missingCount})</span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">0%</span>
                    )}
                  </td>
                  <td className="p-3">{col.uniqueCount}</td>
                  <td className="p-3 text-slate-500">
                    {col.type === 'numeric' ? (
                      <span>
                        Min: {col.min} | Avg: <strong>{col.mean}</strong> | Max: {col.max}
                      </span>
                    ) : (
                      <span>Samples: {col.sampleValues.join(', ')}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
