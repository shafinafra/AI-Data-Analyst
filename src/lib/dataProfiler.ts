import { ColumnMeta, ColumnType, DataRow, DatasetMeta, QualityWarning, AutomatedInsight } from '../types';

export function profileDataset(rows: DataRow[]): DatasetMeta {
  if (!rows || rows.length === 0) {
    return {
      totalRows: 0,
      totalCols: 0,
      columns: [],
      missingValueRows: 0,
      duplicateRows: 0,
      numericalCols: [],
      categoricalCols: [],
      dateCols: [],
      qualityWarnings: [],
      sampleStats: {},
      qualityScore: 100,
    };
  }

  const totalRows = rows.length;
  const colNames = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const totalCols = colNames.length;

  const numericalCols: string[] = [];
  const categoricalCols: string[] = [];
  const dateCols: string[] = [];

  const columns: ColumnMeta[] = colNames.map((col) => {
    let missingCount = 0;
    const values: any[] = [];
    const uniqueSet = new Set<any>();

    let numericCount = 0;
    let dateCount = 0;
    let boolCount = 0;

    rows.forEach((row) => {
      const val = row[col];
      if (val === null || val === undefined || val === '' || String(val).trim().toLowerCase() === 'null' || String(val).trim().toLowerCase() === 'nan') {
        missingCount++;
      } else {
        values.push(val);
        uniqueSet.add(val);

        // Check numeric
        const numVal = Number(val);
        if (!isNaN(numVal) && typeof val !== 'boolean') {
          numericCount++;
        }

        // Check boolean
        if (typeof val === 'boolean' || val === 'true' || val === 'false') {
          boolCount++;
        }

        // Check date string format
        if (typeof val === 'string' && val.length >= 6 && !isNaN(Date.parse(val)) && isNaN(Number(val))) {
          dateCount++;
        }
      }
    });

    const validCount = values.length;
    let type: ColumnType = 'categorical';

    if (validCount > 0) {
      if (numericCount / validCount > 0.8) {
        type = 'numeric';
        numericalCols.push(col);
      } else if (dateCount / validCount > 0.7) {
        type = 'date';
        dateCols.push(col);
      } else if (boolCount / validCount > 0.8) {
        type = 'boolean';
        categoricalCols.push(col);
      } else {
        type = 'categorical';
        categoricalCols.push(col);
      }
    } else {
      categoricalCols.push(col);
    }

    const missingPercentage = Number(((missingCount / totalRows) * 100).toFixed(1));
    const sampleValues = Array.from(uniqueSet).slice(0, 5);

    const colMeta: ColumnMeta = {
      name: col,
      type,
      missingCount,
      missingPercentage,
      uniqueCount: uniqueSet.size,
      sampleValues,
    };

    if (type === 'numeric' && validCount > 0) {
      const numVals = values.map((v) => Number(v)).filter((n) => !isNaN(n));
      if (numVals.length > 0) {
        const sum = numVals.reduce((a, b) => a + b, 0);
        const min = Math.min(...numVals);
        const max = Math.max(...numVals);
        const mean = sum / numVals.length;

        const sorted = [...numVals].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

        const variance = numVals.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / numVals.length;
        const stdDev = Math.sqrt(variance);

        colMeta.min = Number(min.toFixed(2));
        colMeta.max = Number(max.toFixed(2));
        colMeta.mean = Number(mean.toFixed(2));
        colMeta.median = Number(median.toFixed(2));
        colMeta.sum = Number(sum.toFixed(2));
        colMeta.stdDev = Number(stdDev.toFixed(2));
      }
    }

    return colMeta;
  });

  // Calculate missing value rows
  let missingValueRows = 0;
  rows.forEach((row) => {
    const hasMissing = colNames.some((col) => {
      const v = row[col];
      return v === null || v === undefined || v === '' || String(v).trim().toLowerCase() === 'null';
    });
    if (hasMissing) missingValueRows++;
  });

  // Calculate duplicates
  const rowStrings = rows.map((r) => JSON.stringify(r));
  const duplicateRows = rowStrings.length - new Set(rowStrings).size;

  // Quality warnings
  const qualityWarnings: QualityWarning[] = [];

  if (missingValueRows > 0) {
    const pct = ((missingValueRows / totalRows) * 100).toFixed(1);
    qualityWarnings.push({
      id: 'missing_vals',
      type: 'missing',
      severity: Number(pct) > 15 ? 'warning' : 'info',
      title: 'Missing Values Detected',
      description: `${missingValueRows} rows (${pct}%) contain missing or empty cells across columns.`,
      affectedRowsCount: missingValueRows,
    });
  }

  if (duplicateRows > 0) {
    qualityWarnings.push({
      id: 'duplicates',
      type: 'duplicate',
      severity: duplicateRows > 10 ? 'warning' : 'info',
      title: 'Duplicate Records Detected',
      description: `Found ${duplicateRows} identical duplicate rows in the dataset.`,
      affectedRowsCount: duplicateRows,
    });
  }

  // Outlier detection for numeric columns (IQR method)
  const outlierCols: string[] = [];
  columns.forEach((col) => {
    if (col.type === 'numeric') {
      const numVals = rows.map((r) => Number(r[col.name])).filter((n) => !isNaN(n));
      if (numVals.length >= 10) {
        const sorted = [...numVals].sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)];
        const q3 = sorted[Math.floor(sorted.length * 0.75)];
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;

        const outliers = numVals.filter((v) => v < lowerBound || v > upperBound);
        if (outliers.length > 0) {
          outlierCols.push(col.name);
        }
      }
    }
  });

  if (outlierCols.length > 0) {
    qualityWarnings.push({
      id: 'outliers',
      type: 'outlier',
      severity: 'info',
      title: 'Potential Outliers Detected',
      description: `Statistical outliers found in column(s): ${outlierCols.join(', ')}.`,
      affectedColumns: outlierCols,
    });
  }

  // Calculate Quality Score (100 base)
  let score = 100;
  score -= (missingValueRows / totalRows) * 30;
  score -= (duplicateRows / totalRows) * 20;
  if (outlierCols.length > 0) score -= 5;
  const qualityScore = Math.max(10, Math.min(100, Math.round(score)));

  // Sample quick stats summary
  const sampleStats: Record<string, any> = {};
  columns.forEach((c) => {
    if (c.type === 'numeric') {
      sampleStats[c.name] = {
        sum: c.sum,
        mean: c.mean,
        median: c.median,
        min: c.min,
        max: c.max,
      };
    }
  });

  return {
    totalRows,
    totalCols,
    columns,
    missingValueRows,
    duplicateRows,
    numericalCols,
    categoricalCols,
    dateCols,
    qualityWarnings,
    sampleStats,
    qualityScore,
  };
}

export function generateAutomatedInsights(meta: DatasetMeta, rows: DataRow[]): AutomatedInsight[] {
  const insights: AutomatedInsight[] = [];

  if (!rows || rows.length === 0) return insights;

  // Insight 1: Record Overview
  insights.push({
    id: 'insight_overview',
    type: 'stat',
    title: 'Dataset Volume & Dimensions',
    description: `Analyzed ${meta.totalRows.toLocaleString()} total records across ${meta.totalCols} attributes (${meta.numericalCols.length} numerical, ${meta.categoricalCols.length} categorical).`,
    metric: `${meta.totalRows.toLocaleString()} Rows`,
  });

  // Insight 2: Highest numerical sum or average
  const numericMetas = meta.columns.filter((c) => c.type === 'numeric' && c.sum !== undefined);
  if (numericMetas.length > 0) {
    const topSumCol = [...numericMetas].sort((a, b) => (b.sum || 0) - (a.sum || 0))[0];
    if (topSumCol) {
      insights.push({
        id: 'insight_numeric_sum',
        type: 'highlight',
        title: `Primary Metric: ${topSumCol.name}`,
        description: `Total sum for ${topSumCol.name} is ${topSumCol.sum?.toLocaleString()} with an average of ${topSumCol.mean?.toLocaleString()} per record (Range: ${topSumCol.min} to ${topSumCol.max}).`,
        metric: topSumCol.sum?.toLocaleString(),
      });
    }
  }

  // Insight 3: Top Performing Category
  const catMetas = meta.columns.filter((c) => c.type === 'categorical' && c.uniqueCount > 1 && c.uniqueCount <= 30);
  if (catMetas.length > 0 && numericMetas.length > 0) {
    const catCol = catMetas[0].name;
    const numCol = numericMetas[0].name;

    const groupSums: Record<string, number> = {};
    rows.forEach((r) => {
      const key = String(r[catCol] || 'Unknown');
      const val = Number(r[numCol]) || 0;
      groupSums[key] = (groupSums[key] || 0) + val;
    });

    const sortedGroups = Object.entries(groupSums).sort((a, b) => b[1] - a[1]);
    if (sortedGroups.length > 0) {
      const topCat = sortedGroups[0];
      insights.push({
        id: 'insight_top_category',
        type: 'highlight',
        title: `Top Performer: ${topCat[0]}`,
        description: `In category '${catCol}', '${topCat[0]}' leads with total ${numCol} of ${topCat[1].toLocaleString()} (${Math.round((topCat[1] / (numericMetas[0].sum || 1)) * 100)}% of total).`,
        metric: topCat[0],
      });
    }
  }

  // Insight 4: Data Quality Health
  if (meta.qualityScore < 85) {
    insights.push({
      id: 'insight_quality',
      type: 'anomaly',
      title: 'Data Health Attention Required',
      description: `Quality score is ${meta.qualityScore}/100 due to ${meta.missingValueRows} rows with nulls and ${meta.duplicateRows} duplicate records. Consider using the Data Cleaner tool.`,
      metric: `${meta.qualityScore}/100`,
    });
  } else {
    insights.push({
      id: 'insight_quality_good',
      type: 'stat',
      title: 'High Quality Dataset',
      description: `Dataset health score is a strong ${meta.qualityScore}/100 with clean structuring and ready for statistical modeling.`,
      metric: `${meta.qualityScore}/100`,
    });
  }

  return insights;
}
