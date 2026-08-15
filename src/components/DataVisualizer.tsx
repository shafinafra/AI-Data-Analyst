import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ChartConfig } from '../types';
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, AreaChart as AreaIcon, Download, Maximize2, Minimize2 } from 'lucide-react';

interface DataVisualizerProps {
  config: ChartConfig;
}

const COLOR_PALETTE = [
  '#2563eb', // Blue
  '#0d9488', // Teal
  '#7c3aed', // Purple
  '#e11d48', // Rose
  '#d97706', // Amber
  '#059669', // Emerald
  '#4f46e5', // Indigo
  '#c026d3', // Fuchsia
];

export const DataVisualizer: React.FC<DataVisualizerProps> = ({ config }) => {
  const [currentChartType, setCurrentChartType] = useState<ChartConfig['chartType']>(config.chartType || 'bar');
  const [isExpanded, setIsExpanded] = useState(false);

  const data = config.data || [];
  const xKey = config.xKey;
  const yKey = config.yKey;

  if (!data || data.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
        No chart data available for parameters ({xKey}, {yKey}).
      </div>
    );
  }

  const handleDownload = () => {
    const svgElem = document.querySelector('.recharts-wrapper svg');
    if (svgElem) {
      const svgData = new XMLSerializer().serializeToString(svgElem);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = svgUrl;
      downloadLink.download = `${config.title || 'chart'}.svg`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  return (
    <div className={`my-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-all duration-300 ${isExpanded ? 'fixed inset-4 z-50 p-6 flex flex-col justify-between shadow-2xl' : 'p-4'}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            {config.title || 'Data Visualization'}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            X: <span className="font-mono text-slate-700 dark:text-slate-300">{xKey}</span> • Y: <span className="font-mono text-slate-700 dark:text-slate-300">{yKey}</span>
          </p>
        </div>

        {/* Chart Selector Controls */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            onClick={() => setCurrentChartType('bar')}
            className={`p-1.5 rounded text-xs transition ${currentChartType === 'bar' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
            title="Bar Chart"
          >
            <BarChart3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setCurrentChartType('line')}
            className={`p-1.5 rounded text-xs transition ${currentChartType === 'line' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
            title="Line Chart"
          >
            <LineIcon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setCurrentChartType('pie')}
            className={`p-1.5 rounded text-xs transition ${currentChartType === 'pie' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
            title="Pie Chart"
          >
            <PieIcon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setCurrentChartType('area')}
            className={`p-1.5 rounded text-xs transition ${currentChartType === 'area' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
            title="Area Chart"
          >
            <AreaIcon className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={handleDownload}
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Export SVG"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className={`w-full ${isExpanded ? 'h-[80%]' : 'h-64'}`}>
        <ResponsiveContainer width="100%" height="100%">
          {currentChartType === 'bar' ? (
            <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey={yKey} fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : currentChartType === 'line' ? (
            <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              <Line type="monotone" dataKey={yKey} stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb' }} activeDot={{ r: 6 }} />
            </LineChart>
          ) : currentChartType === 'area' ? (
            <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey={yKey} stroke="#2563eb" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
            </AreaChart>
          ) : currentChartType === 'pie' ? (
            <PieChart>
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              <Legend formatter={(val) => <span className="text-xs text-slate-600 dark:text-slate-300">{val}</span>} />
              <Pie
                data={data}
                dataKey={yKey}
                nameKey={xKey}
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={35}
                paddingAngle={4}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey={xKey} name={xKey} tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis dataKey={yKey} name={yKey} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              <Scatter name={config.title} data={data} fill="#2563eb" />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
