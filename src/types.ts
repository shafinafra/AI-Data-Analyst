export type ColumnType = 'numeric' | 'categorical' | 'date' | 'boolean';

export interface ColumnMeta {
  name: string;
  type: ColumnType;
  missingCount: number;
  missingPercentage: number;
  uniqueCount: number;
  sampleValues: any[];
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  sum?: number;
  stdDev?: number;
}

export interface QualityWarning {
  id: string;
  type: 'missing' | 'duplicate' | 'outlier' | 'type_mismatch';
  severity: 'warning' | 'error' | 'info';
  title: string;
  description: string;
  affectedColumns?: string[];
  affectedRowsCount?: number;
}

export interface DatasetMeta {
  totalRows: number;
  totalCols: number;
  columns: ColumnMeta[];
  missingValueRows: number;
  duplicateRows: number;
  numericalCols: string[];
  categoricalCols: string[];
  dateCols: string[];
  qualityWarnings: QualityWarning[];
  sampleStats: Record<string, any>;
  qualityScore: number; // 0-100
}

export type DataRow = Record<string, any>;

export interface Dataset {
  id: string;
  name: string;
  fileType: 'csv' | 'xlsx' | 'xls';
  fileSizeFormatted: string;
  rows: DataRow[];
  originalRows: DataRow[];
  meta: DatasetMeta;
  uploadedAt: string;
}

export interface ChartConfig {
  chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'histogram' | 'area';
  title: string;
  xKey: string;
  yKey: string;
  groupByKey?: string;
  data?: any[];
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export interface AnalysisOperation {
  type: 'summary' | 'groupby' | 'aggregate' | 'filter' | 'trend' | 'correlation' | 'outliers' | 'top_n';
  targetColumn?: string;
  groupColumn?: string;
  aggFunc?: 'sum' | 'mean' | 'median' | 'count' | 'min' | 'max';
  filterCondition?: string;
  topN?: number;
  sortBy?: 'asc' | 'desc';
}

export interface AnalysisResult {
  calculatedValue?: string | number | Record<string, any>;
  explanation: string;
  dataTable?: DataRow[];
  chartConfig?: ChartConfig;
  queryCode?: string;
  warningMessage?: string;
  suggestedFollowUps?: string[];
  summaryMetrics?: { label: string; value: string | number; change?: string }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  timestamp: string;
  text: string;
  datasetId?: string;
  analysisResult?: AnalysisResult;
  suggestedQuestions?: string[];
  isLoading?: boolean;
}

export interface CleaningOptions {
  dropDuplicates: boolean;
  fillMissingNumeric: 'mean' | 'median' | 'zero' | 'drop' | 'none';
  fillMissingCategorical: 'mode' | 'unknown' | 'drop' | 'none';
  trimWhitespace: boolean;
  parseDates: boolean;
}

export interface AutomatedInsight {
  id: string;
  type: 'highlight' | 'anomaly' | 'trend' | 'stat';
  title: string;
  description: string;
  metric?: string;
  iconName?: string;
}
