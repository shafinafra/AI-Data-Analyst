import { CleaningOptions, DataRow, DatasetMeta } from '../types';

export interface CleaningReport {
  duplicatesRemoved: number;
  missingValuesFilled: number;
  rowsDropped: number;
  whitespaceTrimmed: number;
  details: string[];
}

export function cleanDataset(
  rows: DataRow[],
  meta: DatasetMeta,
  options: CleaningOptions
): { cleanedRows: DataRow[]; report: CleaningReport } {
  let currentRows: DataRow[] = JSON.parse(JSON.stringify(rows));
  const details: string[] = [];
  let duplicatesRemoved = 0;
  let missingValuesFilled = 0;
  let rowsDropped = 0;
  let whitespaceTrimmed = 0;

  // 1. Remove Duplicates
  if (options.dropDuplicates) {
    const originalCount = currentRows.length;
    const seen = new Set<string>();
    currentRows = currentRows.filter((row) => {
      const serialized = JSON.stringify(row);
      if (seen.has(serialized)) {
        return false;
      }
      seen.add(serialized);
      return true;
    });
    duplicatesRemoved = originalCount - currentRows.length;
    if (duplicatesRemoved > 0) {
      details.push(`Removed ${duplicatesRemoved} identical duplicate rows.`);
    }
  }

  // 2. Trim Whitespace
  if (options.trimWhitespace) {
    currentRows = currentRows.map((row) => {
      const cleanRow: DataRow = {};
      Object.keys(row).forEach((key) => {
        let val = row[key];
        if (typeof val === 'string') {
          const trimmed = val.trim();
          if (trimmed !== val) {
            whitespaceTrimmed++;
          }
          val = trimmed;
        }
        cleanRow[key.trim()] = val;
      });
      return cleanRow;
    });
    if (whitespaceTrimmed > 0) {
      details.push(`Trimmed leading/trailing whitespace across ${whitespaceTrimmed} fields.`);
    }
  }

  // 3. Handle Missing Numeric Values
  if (options.fillMissingNumeric !== 'none') {
    const numericCols = meta.columns.filter((c) => c.type === 'numeric');

    numericCols.forEach((col) => {
      const colName = col.name;

      if (options.fillMissingNumeric === 'drop') {
        const initialLen = currentRows.length;
        currentRows = currentRows.filter((r) => {
          const v = r[colName];
          return v !== null && v !== undefined && v !== '' && !isNaN(Number(v));
        });
        const dropped = initialLen - currentRows.length;
        rowsDropped += dropped;
        if (dropped > 0) {
          details.push(`Dropped ${dropped} rows with missing numeric values in '${colName}'.`);
        }
      } else {
        let fillValue = 0;
        if (options.fillMissingNumeric === 'mean' && col.mean !== undefined) {
          fillValue = col.mean;
        } else if (options.fillMissingNumeric === 'median' && col.median !== undefined) {
          fillValue = col.median;
        }

        currentRows.forEach((r) => {
          const v = r[colName];
          if (v === null || v === undefined || v === '' || isNaN(Number(v))) {
            r[colName] = fillValue;
            missingValuesFilled++;
          } else {
            r[colName] = Number(v);
          }
        });
      }
    });

    if (missingValuesFilled > 0 && options.fillMissingNumeric !== 'drop') {
      details.push(`Imputed missing numeric values with column ${options.fillMissingNumeric}.`);
    }
  }

  // 4. Handle Missing Categorical Values
  if (options.fillMissingCategorical !== 'none') {
    const catCols = meta.columns.filter((c) => c.type === 'categorical');

    catCols.forEach((col) => {
      const colName = col.name;

      if (options.fillMissingCategorical === 'drop') {
        const initialLen = currentRows.length;
        currentRows = currentRows.filter((r) => {
          const v = r[colName];
          return v !== null && v !== undefined && String(v).trim() !== '';
        });
        const dropped = initialLen - currentRows.length;
        rowsDropped += dropped;
        if (dropped > 0) {
          details.push(`Dropped ${dropped} rows with missing values in '${colName}'.`);
        }
      } else {
        let fillValue = 'Unknown';
        if (options.fillMissingCategorical === 'mode' && col.sampleValues && col.sampleValues.length > 0) {
          fillValue = String(col.sampleValues[0]);
        }

        currentRows.forEach((r) => {
          const v = r[colName];
          if (v === null || v === undefined || String(v).trim() === '') {
            r[colName] = fillValue;
            missingValuesFilled++;
          }
        });
      }
    });
  }

  // 5. Parse Dates if requested
  if (options.parseDates) {
    const dateCols = meta.columns.filter((c) => c.type === 'date').map((c) => c.name);
    if (dateCols.length > 0) {
      currentRows.forEach((r) => {
        dateCols.forEach((col) => {
          if (r[col]) {
            const parsed = new Date(r[col]);
            if (!isNaN(parsed.getTime())) {
              r[col] = parsed.toISOString().split('T')[0]; // Standard YYYY-MM-DD
            }
          }
        });
      });
      details.push(`Standardized date formatting to YYYY-MM-DD for column(s): ${dateCols.join(', ')}.`);
    }
  }

  if (details.length === 0) {
    details.push('Dataset was already clean! No modifications were required.');
  }

  return {
    cleanedRows: currentRows,
    report: {
      duplicatesRemoved,
      missingValuesFilled,
      rowsDropped,
      whitespaceTrimmed,
      details,
    },
  };
}
