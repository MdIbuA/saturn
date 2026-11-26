import { readFileSync } from 'fs';
import { RecordSchema, type Record } from '@saturn/core';

/**
 * Validation result for a single line.
 */
export type ValidationError = {
  line: number;
  error: string;
};

/**
 * Validate a dataset from JSON Lines format.
 * 
 * Checks:
 * - Every line parses as valid JSON
 * - Every record matches RecordSchema
 * - All record IDs are unique
 * - Provenance is complete (enforced by schema)
 * - Vendor naming rule (enforced by schema)
 * 
 * Returns array of errors with line numbers, or empty array if valid.
 */
export function validateDataset(lines: string[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const seenIds = new Set<string>();

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    
    // Skip empty lines
    if (line.trim() === '') {
      return;
    }

    // Parse JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch (err) {
      errors.push({
        line: lineNumber,
        error: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
      });
      return;
    }

    // Validate against schema
    const result = RecordSchema.safeParse(parsed);
    if (!result.success) {
      const zodErrors = result.error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join('; ');
      errors.push({
        line: lineNumber,
        error: `Schema validation failed: ${zodErrors}`,
      });
      return;
    }

    const record = result.data;

    // Check for duplicate IDs
    if (seenIds.has(record.id)) {
      errors.push({
        line: lineNumber,
        error: `Duplicate record ID: ${record.id}`,
      });
    } else {
      seenIds.add(record.id);
    }
  });

  return errors;
}

/**
 * Validate a dataset file (JSON Lines).
 * Returns validation errors or empty array if valid.
 */
export function validateDatasetFile(filePath: string): ValidationError[] {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    return validateDataset(lines);
  } catch (err) {
    return [{
      line: 0,
      error: `Failed to read file: ${err instanceof Error ? err.message : String(err)}`,
    }];
  }
}
