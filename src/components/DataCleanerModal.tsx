import React, { useState } from 'react';
import { CleaningOptions, Dataset } from '../types';
import { cleanDataset, CleaningReport } from '../lib/dataCleaner';
import { profileDataset } from '../lib/dataProfiler';
import { Sparkles, Check, Download, RefreshCw, X, AlertTriangle } from 'lucide-react';
import Papa from 'papaparse';

interface DataCleanerModalProps {
  dataset: Dataset | null;
  isOpen: boolean;
  onClose: () => void;
  onApplyCleaning: (cleanedDataset: Dataset) => void;
}

export const DataCleanerModal: React.FC<DataCleanerModalProps> = ({
  dataset,
  isOpen,
  onClose,
  onApplyCleaning,
}) => {
  const [options, setOptions] = useState<CleaningOptions>({
    dropDuplicates: true,
    fillMissingNumeric: 'mean',
    fillMissingCategorical: 'unknown',
    trimWhitespace: true,
    parseDates: true,
  });

  const [lastReport, setLastReport] = useState<CleaningReport | null>(null);

  if (!isOpen || !dataset) return null;

  const handleRunCleaning = () => {
    const { cleanedRows, report } = cleanDataset(dataset.originalRows || dataset.rows, dataset.meta, options);
    const newMeta = profileDataset(cleanedRows);

    const updatedDataset: Dataset = {
      ...dataset,
      rows: cleanedRows,
      meta: newMeta,
    };

    setLastReport(report);
    onApplyCleaning(updatedDataset);
  };

  const handleExportCleanCSV = () => {
    const { cleanedRows } = cleanDataset(dataset.rows, dataset.meta, options);
    const csv = Papa.unparse(cleanedRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cleaned_${dataset.name}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-base">
                Automated Data Cleaner
              </h3>
              <p className="text-xs text-slate-500">Sanitize missing values, duplicates, and column formats</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          {/* Health Alert */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-medium text-slate-800 dark:text-slate-100">
                Current Data Quality Score: <span className="font-bold text-blue-600">{dataset.meta.qualityScore}/100</span>
              </p>
              <p>
                Found {dataset.meta.missingValueRows} rows with null values and {dataset.meta.duplicateRows} duplicate records in '{dataset.name}'.
              </p>
            </div>
          </div>

          {/* Options Grid */}
          <div className="space-y-4 text-xs">
            {/* Duplicates */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Remove Exact Duplicate Records</span>
                <p className="text-slate-500 text-[11px]">Deduplicate rows with identical field values across all columns</p>
              </div>
              <input
                type="checkbox"
                checked={options.dropDuplicates}
                onChange={(e) => setOptions({ ...options, dropDuplicates: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Missing Numeric */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <label className="font-semibold text-slate-800 dark:text-slate-200 block">
                Handle Missing Numeric Values
              </label>
              <select
                value={options.fillMissingNumeric}
                onChange={(e) => setOptions({ ...options, fillMissingNumeric: e.target.value as any })}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden"
              >
                <option value="mean">Impute with Column Mean (Average)</option>
                <option value="median">Impute with Column Median</option>
                <option value="zero">Fill with Constant Zero (0)</option>
                <option value="drop">Drop Rows with Missing Numeric Values</option>
                <option value="none">Leave Nulls Unchanged</option>
              </select>
            </div>

            {/* Missing Categorical */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <label className="font-semibold text-slate-800 dark:text-slate-200 block">
                Handle Missing Categorical Values
              </label>
              <select
                value={options.fillMissingCategorical}
                onChange={(e) => setOptions({ ...options, fillMissingCategorical: e.target.value as any })}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-hidden"
              >
                <option value="unknown">Fill with 'Unknown' string placeholder</option>
                <option value="mode">Impute with Most Frequent Mode</option>
                <option value="drop">Drop Rows with Missing Categorical Values</option>
                <option value="none">Leave Nulls Unchanged</option>
              </select>
            </div>

            {/* Formatting */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Trim Extra Spaces</span>
                <input
                  type="checkbox"
                  checked={options.trimWhitespace}
                  onChange={(e) => setOptions({ ...options, trimWhitespace: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Standardize Dates</span>
                <input
                  type="checkbox"
                  checked={options.parseDates}
                  onChange={(e) => setOptions({ ...options, parseDates: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Last Cleaning Report */}
          {lastReport && (
            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 text-xs text-green-800 dark:text-green-300 space-y-2">
              <p className="font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green-600" /> Cleaning Applied Successfully!
              </p>
              <ul className="list-disc pl-5 space-y-1 text-[11px]">
                {lastReport.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <button
            onClick={handleExportCleanCSV}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4" /> Download Clean CSV
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Close
            </button>
            <button
              onClick={handleRunCleaning}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium flex items-center gap-1.5 transition shadow-xs"
            >
              <RefreshCw className="w-4 h-4" /> Apply Cleaning to Active Dataset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
