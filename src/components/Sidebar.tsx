import React, { useRef } from 'react';
import { Dataset } from '../types';
import { profileDataset } from '../lib/dataProfiler';
import { getSampleDatasets } from '../data/sampleDatasets';
import {
  Upload,
  Database,
  Sparkles,
  Table as TableIcon,
  Trash2,
  BarChart2,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
} from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface SidebarProps {
  activeDataset: Dataset | null;
  onSelectDataset: (dataset: Dataset) => void;
  onOpenTableModal: () => void;
  onOpenCleanerModal: () => void;
  onClearChat: () => void;
  activeTab: 'chat' | 'insights';
  setActiveTab: (tab: 'chat' | 'insights') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeDataset,
  onSelectDataset,
  onOpenTableModal,
  onOpenCleanerModal,
  onClearChat,
  activeTab,
  setActiveTab,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sampleDatasets = getSampleDatasets();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.name.endsWith('.csv') ? 'csv' : 'xlsx';
    const fileSizeFormatted = `${(file.size / 1024).toFixed(1)} KB`;

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          const rawRows = (results.data as any[]) || [];
          const meta = profileDataset(rawRows);
          const newDataset: Dataset = {
            id: `uploaded_${Date.now()}`,
            name: file.name,
            fileType: 'csv',
            fileSizeFormatted,
            rows: rawRows,
            originalRows: rawRows,
            meta,
            uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          onSelectDataset(newDataset);
        },
      });
    } else {
      // Excel handling via SheetJS
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawRows = XLSX.utils.sheet_to_json(ws);
        const meta = profileDataset(rawRows as any[]);
        const newDataset: Dataset = {
          id: `uploaded_${Date.now()}`,
          name: file.name,
          fileType,
          fileSizeFormatted,
          rows: rawRows as any[],
          originalRows: rawRows as any[],
          meta,
          uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onSelectDataset(newDataset);
      };
      reader.readAsBinaryString(file);
    }
  };

  return (
    <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20">
            <BarChart2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-lg tracking-tight">AI Data Analyst</span>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl flex gap-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Chat Assistant
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'insights'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Data Profile
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Upload Dataset Zone */}
        <div className="space-y-2">
          <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Data Source</div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileUpload}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-center group"
          >
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2 group-hover:scale-110 group-hover:text-blue-600 transition-all" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
              Upload CSV or XLSX
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Drag & drop or click to browse</span>
          </div>
        </div>

        {/* Active Dataset Status Card */}
        {activeDataset && (
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-2">Active Dataset</div>
            <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-sm font-semibold text-blue-900 dark:text-blue-200 truncate">{activeDataset.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-blue-700 dark:text-blue-300">
                <div className="bg-white dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5 font-medium border border-blue-100 dark:border-blue-900/30 text-center">
                  {activeDataset.rows.length.toLocaleString()} Rows
                </div>
                <div className="bg-white dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5 font-medium border border-blue-100 dark:border-blue-900/30 text-center">
                  {activeDataset.meta.totalCols} Columns
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={onOpenTableModal}
                  className="py-1.5 px-2 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/50 transition flex items-center justify-center gap-1"
                >
                  <TableIcon className="w-3.5 h-3.5" /> Inspect Data
                </button>
                <button
                  onClick={onOpenCleanerModal}
                  className="py-1.5 px-2 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg text-[11px] font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 transition flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Data Cleaner
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Data Quality Section */}
        {activeDataset && (
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-2.5">Data Quality</div>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>{activeDataset.meta.qualityScore}% Health Quality Score</span>
              </li>
              {activeDataset.meta.missingValueRows > 0 ? (
                <li className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>{activeDataset.meta.missingValueRows} rows with missing values</span>
                </li>
              ) : (
                <li className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>No missing values detected</span>
                </li>
              )}
              {activeDataset.meta.duplicateRows > 0 ? (
                <li className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>{activeDataset.meta.duplicateRows} duplicate records</span>
                </li>
              ) : (
                <li className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>No duplicate rows found</span>
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Sample Datasets Preset Selector */}
        <div>
          <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-2.5">
            Presets & Sample Data
          </div>
          <div className="space-y-2">
            {sampleDatasets.map((sample) => {
              const isSelected = activeDataset?.id === sample.id;
              return (
                <div
                  key={sample.id}
                  onClick={() => onSelectDataset(sample)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 shadow-2xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <FileSpreadsheet className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{sample.name}</p>
                      <p className="text-[10px] text-slate-400">{sample.rows.length.toLocaleString()} rows</p>
                    </div>
                  </div>
                  {isSelected ? (
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  ) : (
                    <PlusCircle className="w-4 h-4 text-slate-400 hover:text-blue-600 transition" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Clear Chat */}
      <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
        <button
          onClick={onClearChat}
          className="w-full flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors py-2 font-medium"
        >
          <Trash2 className="w-4 h-4" /> Clear Chat History
        </button>
      </div>
    </aside>
  );
};
