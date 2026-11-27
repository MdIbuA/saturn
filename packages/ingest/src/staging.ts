import { readFileSync, writeFileSync, appendFileSync, renameSync, existsSync, mkdirSync } from 'fs';
import { dirname, basename, join } from 'path';
import type { DraftRecord } from '@saturn/core';

/**
 * Staging area management for draft records.
 * 
 * Requirements: core-ingest 5.4, 5.5
 */

/**
 * Append drafts to staging.jsonl
 */
export function appendToStaging(
  stagingPath: string,
  drafts: DraftRecord[]
): void {
  // Ensure directory exists
  const dir = dirname(stagingPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  // Append as JSONL
  const lines = drafts.map((draft) => JSON.stringify(draft)).join('\n');
  if (existsSync(stagingPath)) {
    appendFileSync(stagingPath, '\n' + lines, 'utf-8');
  } else {
    writeFileSync(stagingPath, lines, 'utf-8');
  }
}

/**
 * Read all drafts from staging.jsonl
 */
export function readStaging(stagingPath: string): DraftRecord[] {
  if (!existsSync(stagingPath)) {
    return [];
  }

  const content = readFileSync(stagingPath, 'utf-8');
  const lines = content.split('\n').filter((line) => line.trim() !== '');

  return lines.map((line, index) => {
    try {
      return JSON.parse(line) as DraftRecord;
    } catch (err) {
      throw new Error(`Invalid JSON on line ${index + 1}: ${err}`);
    }
  });
}

/**
 * Clear staging.jsonl after successful merge
 */
export function clearStaging(stagingPath: string): void {
  if (existsSync(stagingPath)) {
    writeFileSync(stagingPath, '', 'utf-8');
  }
}

/**
 * Move source file to processed/ directory
 */
export function moveToProcessed(
  sourcePath: string,
  processedDir: string
): string {
  if (!existsSync(processedDir)) {
    mkdirSync(processedDir, { recursive: true });
  }

  const fileName = basename(sourcePath);
  const targetPath = join(processedDir, fileName);

  renameSync(sourcePath, targetPath);
  return targetPath;
}

/**
 * Append rejected drafts to staging.rejects.jsonl
 */
export function appendToRejects(
  rejectsPath: string,
  source: string,
  reason: string,
  rawOutput?: unknown
): void {
  const dir = dirname(rejectsPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const reject = {
    source,
    reason,
    rawOutput,
    timestamp: new Date().toISOString(),
  };

  const line = JSON.stringify(reject);
  if (existsSync(rejectsPath)) {
    appendFileSync(rejectsPath, '\n' + line, 'utf-8');
  } else {
    writeFileSync(rejectsPath, line, 'utf-8');
  }
}
