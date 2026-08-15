import { AnalysisOperation, AnalysisResult, ChartConfig, DataRow, DatasetMeta } from '../types';

export function executeAnalysis(
  rows: DataRow[],
  meta: DatasetMeta,
  operation?: AnalysisOperation,
  chartRecommendation?: ChartConfig
): AnalysisResult {
  if (!rows || rows.length === 0) {
    return {
      explanation: 'No data available to perform analysis.',
      suggestedFollowUps: ['Upload a dataset to begin', 'Try a sample dataset'],
    };
  }

  // Fallback if no specific operation is supplied
  if (!operation || !operation.type) {
    return createSummaryAnalysis(rows, meta, chartRecommendation);
  }

  switch (operation.type) {
    case 'groupby':
      return executeGroupBy(rows, meta, operation, chartRecommendation);
    case 'aggregate':
      return executeAggregation(rows, meta, operation, chartRecommendation);
    case 'filter':
      return executeFilter(rows, meta, operation, chartRecommendation);
    case 'top_n':
      return executeTopN(rows, meta, operation, chartRecommendation);
    case 'trend':
      return executeTrend(rows, meta, operation, chartRecommendation);
    case 'correlation':
      return executeCorrelation(rows, meta);
    case 'outliers':
      return executeOutlierSearch(rows, meta, operation);
    case 'summary':
    default:
      return createSummaryAnalysis(rows, meta, chartRecommendation);
  }
}

function createSummaryAnalysis(
  rows: DataRow[],
  meta: DatasetMeta,
  chartRecommendation?: ChartConfig
): AnalysisResult {
  const numCols = meta.numericalCols;
  const catCols = meta.categoricalCols;

  const summaryMetrics = [
    { label: 'Total Records', value: meta.totalRows.toLocaleString() },
    { label: 'Total Columns', value: meta.totalCols },
    { label: 'Data Quality Score', value: `${meta.qualityScore}/100` },
  ];

  if (numCols.length > 0) {
    const firstNum = meta.columns.find((c) => c.name === numCols[0]);
    if (firstNum && firstNum.sum !== undefined) {
      summaryMetrics.push({
        label: `Total ${firstNum.name}`,
        value: firstNum.sum.toLocaleString(),
      });
      summaryMetrics.push({
        label: `Avg ${firstNum.name}`,
        value: (firstNum.mean || 0).toLocaleString(),
      });
    }
  }

  // Prepare default chart if categorical and numeric exist
  let chartConfig = chartRecommendation;
  if (!chartConfig && catCols.length > 0 && numCols.length > 0) {
    const catCol = catCols[0];
    const numCol = numCols[0];
    const groupedData = groupAndAggregate(rows, catCol, numCol, 'sum').slice(0, 8);
    chartConfig = {
      chartType: 'bar',
      title: `${numCol} by ${catCol}`,
      xKey: catCol,
      yKey: numCol,
      data: groupedData,
    };
  }

  return {
    explanation: `Analyzed dataset '${meta.totalRows}' rows and '${meta.totalCols}' columns. Found ${numCols.length} numerical fields and ${catCols.length} categorical fields.`,
    summaryMetrics,
    chartConfig,
    suggestedFollowUps: [
      `What is the total ${numCols[0] || 'revenue'}?`,
      `Show top 5 by ${catCols[0] || 'category'}`,
      'Find data anomalies and missing values',
    ],
  };
}

function groupAndAggregate(
  rows: DataRow[],
  groupCol: string,
  targetCol: string,
  aggFunc: 'sum' | 'mean' | 'median' | 'count' | 'min' | 'max' = 'sum'
): DataRow[] {
  const groups: Record<string, number[]> = {};

  rows.forEach((r) => {
    const key = String(r[groupCol] !== undefined && r[groupCol] !== null ? r[groupCol] : 'Unknown');
    const val = Number(r[targetCol]) || 0;
    if (!groups[key]) groups[key] = [];
    groups[key].push(val);
  });

  return Object.entries(groups).map(([key, vals]) => {
    let resultVal = 0;
    if (aggFunc === 'sum') {
      resultVal = vals.reduce((a, b) => a + b, 0);
    } else if (aggFunc === 'mean') {
      resultVal = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    } else if (aggFunc === 'count') {
      resultVal = vals.length;
    } else if (aggFunc === 'min') {
      resultVal = Math.min(...vals);
    } else if (aggFunc === 'max') {
      resultVal = Math.max(...vals);
    } else if (aggFunc === 'median') {
      const sorted = [...vals].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      resultVal = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    }

    return {
      [groupCol]: key,
      [targetCol]: Number(resultVal.toFixed(2)),
      Record_Count: vals.length,
    };
  });
}

function executeGroupBy(
  rows: DataRow[],
  meta: DatasetMeta,
  op: AnalysisOperation,
  chartRec?: ChartConfig
): AnalysisResult {
  const groupCol = op.groupColumn || meta.categoricalCols[0] || meta.columns[0]?.name;
  const targetCol = op.targetColumn || meta.numericalCols[0] || meta.columns[1]?.name;
  const aggFunc = op.aggFunc || 'sum';

  const grouped = groupAndAggregate(rows, groupCol, targetCol, aggFunc);

  // Sort descending by target metric
  grouped.sort((a, b) => Number(b[targetCol]) - Number(a[targetCol]));

  const topCategory = grouped[0];
  const totalVal = grouped.reduce((acc, item) => acc + Number(item[targetCol]), 0);

  const calculatedValue = topCategory
    ? `'${topCategory[groupCol]}' generated highest ${aggFunc} ${targetCol} of ${Number(topCategory[targetCol]).toLocaleString()}`
    : 'No grouping results found.';

  const queryCode = `// Executed Pandas-equivalent grouping:
df.groupby('${groupCol}')['${targetCol}'].${aggFunc}().sort_values(ascending=False)`;

  const chartData = grouped.slice(0, 10);
  const chartConfig: ChartConfig = chartRec?.xKey ? { ...chartRec, data: chartData } : {
    chartType: chartData.length <= 5 ? 'pie' : 'bar',
    title: `${aggFunc.toUpperCase()} of ${targetCol} by ${groupCol}`,
    xKey: groupCol,
    yKey: targetCol,
    data: chartData,
  };

  return {
    calculatedValue,
    explanation: `Grouped data by '${groupCol}' and calculated the ${aggFunc} of '${targetCol}'. '${topCategory?.[groupCol]}' had the highest total at ${Number(topCategory?.[targetCol]).toLocaleString()} (${Math.round((Number(topCategory?.[targetCol]) / (totalVal || 1)) * 100)}% share).`,
    dataTable: grouped.slice(0, 15),
    chartConfig,
    queryCode,
    summaryMetrics: [
      { label: `Top ${groupCol}`, value: String(topCategory?.[groupCol] || '-') },
      { label: `Highest ${targetCol}`, value: Number(topCategory?.[targetCol] || 0).toLocaleString() },
      { label: 'Total Categories', value: grouped.length },
    ],
    suggestedFollowUps: [
      `What is the average ${targetCol} across all ${groupCol}?`,
      `Show me a line trend for ${targetCol}`,
      `Which ${groupCol} has the lowest performance?`,
    ],
  };
}

function executeAggregation(
  rows: DataRow[],
  meta: DatasetMeta,
  op: AnalysisOperation,
  chartRec?: ChartConfig
): AnalysisResult {
  const targetCol = op.targetColumn || meta.numericalCols[0] || meta.columns[0]?.name;
  const aggFunc = op.aggFunc || 'sum';

  const colMeta = meta.columns.find((c) => c.name === targetCol);
  const numVals = rows.map((r) => Number(r[targetCol])).filter((n) => !isNaN(n));

  let calcVal = 0;
  if (aggFunc === 'sum') calcVal = numVals.reduce((a, b) => a + b, 0);
  else if (aggFunc === 'mean') calcVal = numVals.reduce((a, b) => a + b, 0) / (numVals.length || 1);
  else if (aggFunc === 'min') calcVal = Math.min(...numVals);
  else if (aggFunc === 'max') calcVal = Math.max(...numVals);
  else if (aggFunc === 'count') calcVal = numVals.length;

  calcVal = Number(calcVal.toFixed(2));

  const queryCode = `// Executed calculation:
df['${targetCol}'].${aggFunc}() => ${calcVal.toLocaleString()}`;

  return {
    calculatedValue: `${aggFunc.toUpperCase()} of ${targetCol}: ${calcVal.toLocaleString()}`,
    explanation: `The calculated ${aggFunc} for column '${targetCol}' across ${rows.length.toLocaleString()} records is ${calcVal.toLocaleString()}.`,
    queryCode,
    summaryMetrics: [
      { label: `${aggFunc.toUpperCase()} (${targetCol})`, value: calcVal.toLocaleString() },
      { label: 'Average', value: (colMeta?.mean || 0).toLocaleString() },
      { label: 'Min / Max', value: `${colMeta?.min || 0} / ${colMeta?.max || 0}` },
    ],
    chartConfig: chartRec,
    suggestedFollowUps: [
      `Break down ${targetCol} by category`,
      `What is the median and standard deviation for ${targetCol}?`,
      `Are there any extreme outliers in ${targetCol}?`,
    ],
  };
}

function executeFilter(
  rows: DataRow[],
  meta: DatasetMeta,
  op: AnalysisOperation,
  chartRec?: ChartConfig
): AnalysisResult {
  const targetCol = op.targetColumn || meta.columns[0]?.name;
  const filterCond = op.filterCondition || '';

  // Simple string search filter
  const filteredRows = rows.filter((r) => {
    if (!filterCond) return true;
    return Object.values(r).some((v) =>
      String(v).toLowerCase().includes(filterCond.toLowerCase())
    );
  });

  return {
    calculatedValue: `Found ${filteredRows.length} matching rows`,
    explanation: `Filtered dataset for matching condition '${filterCond}'. Returned ${filteredRows.length.toLocaleString()} out of ${rows.length.toLocaleString()} records (${Math.round((filteredRows.length / rows.length) * 100)}% of dataset).`,
    dataTable: filteredRows.slice(0, 20),
    queryCode: `df[df.astype(str).apply(lambda x: x.str.contains('${filterCond}', case=False)).any(axis=1)]`,
    chartConfig: chartRec,
    suggestedFollowUps: [
      'Export filtered subset as CSV',
      'What is the total revenue of filtered records?',
      'Clear filter condition',
    ],
  };
}

function executeTopN(
  rows: DataRow[],
  meta: DatasetMeta,
  op: AnalysisOperation,
  chartRec?: ChartConfig
): AnalysisResult {
  const targetCol = op.targetColumn || meta.numericalCols[0] || meta.columns[0]?.name;
  const topN = op.topN || 5;
  const groupCol = op.groupColumn || meta.categoricalCols[0] || meta.columns[0]?.name;

  let sortedRows = [...rows];
  if (groupCol && targetCol) {
    sortedRows = groupAndAggregate(rows, groupCol, targetCol, 'sum');
  }

  sortedRows.sort((a, b) => Number(b[targetCol]) - Number(a[targetCol]));
  const topNRows = sortedRows.slice(0, topN);

  const queryCode = `df.sort_values(by='${targetCol}', ascending=False).head(${topN})`;

  const chartConfig: ChartConfig = chartRec || {
    chartType: 'bar',
    title: `Top ${topN} Leaders by ${targetCol}`,
    xKey: groupCol || targetCol,
    yKey: targetCol,
    data: topNRows,
  };

  return {
    calculatedValue: `Top ${topN} records identified`,
    explanation: `Retrieved top ${topN} performers ordered by '${targetCol}'. Top performer is '${topNRows[0]?.[groupCol] || topNRows[0]?.[targetCol]}' with value ${Number(topNRows[0]?.[targetCol] || 0).toLocaleString()}.`,
    dataTable: topNRows,
    chartConfig,
    queryCode,
    suggestedFollowUps: [
      `Show bottom ${topN} performers`,
      `Compare top 5 vs remaining dataset`,
      `Show line trend for top performer`,
    ],
  };
}

function executeTrend(
  rows: DataRow[],
  meta: DatasetMeta,
  op: AnalysisOperation,
  chartRec?: ChartConfig
): AnalysisResult {
  const dateCol = meta.dateCols[0] || meta.columns[0]?.name;
  const targetCol = op.targetColumn || meta.numericalCols[0] || meta.columns[1]?.name;

  const trendData = groupAndAggregate(rows, dateCol, targetCol, 'sum');
  trendData.sort((a, b) => new Date(a[dateCol]).getTime() - new Date(b[dateCol]).getTime());

  const chartConfig: ChartConfig = chartRec || {
    chartType: 'line',
    title: `Trend of ${targetCol} Over Time (${dateCol})`,
    xKey: dateCol,
    yKey: targetCol,
    data: trendData,
  };

  return {
    calculatedValue: `Generated timeline trend across ${trendData.length} periods`,
    explanation: `Calculated historical trend of '${targetCol}' grouped by '${dateCol}'. Peaks and troughs are charted over time.`,
    dataTable: trendData.slice(0, 15),
    chartConfig,
    queryCode: `df.groupby('${dateCol}')['${targetCol}'].sum().plot(kind='line')`,
    suggestedFollowUps: [
      'Which month had peak revenue?',
      'Is there seasonality in the trend?',
      'Show month-over-month growth rate',
    ],
  };
}

function executeCorrelation(rows: DataRow[], meta: DatasetMeta): AnalysisResult {
  const numCols = meta.numericalCols;

  if (numCols.length < 2) {
    return {
      explanation: 'Correlation analysis requires at least 2 numerical columns in the dataset.',
      suggestedFollowUps: ['Show dataset summary stats'],
    };
  }

  // Calculate Pearson correlation matrix for top numerical columns
  const colsToCompare = numCols.slice(0, 4);
  const matrix: DataRow[] = [];

  colsToCompare.forEach((colA) => {
    const rowObj: DataRow = { Metric: colA };
    colsToCompare.forEach((colB) => {
      const valsA = rows.map((r) => Number(r[colA])).filter((n) => !isNaN(n));
      const valsB = rows.map((r) => Number(r[colB])).filter((n) => !isNaN(n));
      const rVal = calculatePearsonR(valsA, valsB);
      rowObj[colB] = Number(rVal.toFixed(2));
    });
    matrix.push(rowObj);
  });

  return {
    calculatedValue: 'Pearson Correlation Matrix calculated',
    explanation: `Computed Pearson correlation coefficients between numerical metrics (${colsToCompare.join(', ')}). Values close to +1 indicate strong positive linear relationship.`,
    dataTable: matrix,
    queryCode: `df[${JSON.stringify(colsToCompare)}].corr()`,
    suggestedFollowUps: [
      `Show scatter plot between ${colsToCompare[0]} and ${colsToCompare[1]}`,
      'Explain highest positive correlation',
    ],
  };
}

function calculatePearsonR(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n === 0) return 0;

  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

function executeOutlierSearch(rows: DataRow[], meta: DatasetMeta, op: AnalysisOperation): AnalysisResult {
  const targetCol = op.targetColumn || meta.numericalCols[0];

  if (!targetCol) {
    return {
      explanation: 'No numerical column found for outlier detection.',
    };
  }

  const vals = rows.map((r) => Number(r[targetCol])).filter((n) => !isNaN(n));
  const sorted = [...vals].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  const outlierRows = rows.filter((r) => {
    const v = Number(r[targetCol]);
    return v < lowerBound || v > upperBound;
  });

  return {
    calculatedValue: `Identified ${outlierRows.length} statistical outliers in '${targetCol}'`,
    explanation: `Detected ${outlierRows.length} outlier values in column '${targetCol}' using IQR criterion (1.5x IQR boundary: < ${lowerBound.toFixed(2)} or > ${upperBound.toFixed(2)}).`,
    dataTable: outlierRows.slice(0, 15),
    queryCode: `q1 = df['${targetCol}'].quantile(0.25)\nq3 = df['${targetCol}'].quantile(0.75)\niqr = q3 - q1\noutliers = df[(df['${targetCol}'] < q1 - 1.5*iqr) | (df['${targetCol}'] > q3 + 1.5*iqr)]`,
    suggestedFollowUps: [
      'Should I clean or filter these outliers?',
      `Show distribution histogram for ${targetCol}`,
    ],
  };
}
