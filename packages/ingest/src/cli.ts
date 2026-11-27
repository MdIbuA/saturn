#!/usr/bin/env node

import { resolve } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { validateDatasetFile } from './validate.js';
import { parseXrfCsv, loadMetadata } from './xrf.js';
import { appendToStaging, moveToProcessed, readStaging, clearStaging } from './staging.js';
import { reviewDrafts } from './review.js';
import { RecordSchema, type Record } from '@saturn/core';

/**
 * CLI for SATURN ingest operations.
 * 
 * Commands:
 * - validate: Check data/records.jsonl for integrity
 * - ingest <file>: Extract records from PDF or CSV (not yet implemented)
 * - review: Review and approve staged drafts (not yet implemented)
 */

const command = process.argv[2];

function printUsage() {
  console.log(`
SATURN ingest CLI

Usage:
  pnpm validate:data     Validate data/records.jsonl
  pnpm ingest <file>     Extract records from a source file (PDF/CSV)
  pnpm review            Review and approve staged drafts

Commands:
  validate               Validate the records dataset
  ingest <file>          Ingest a source file (TODO)
  review                 Review staged drafts (TODO)
  `);
}

async function runValidate() {
  // Find workspace root (where data/ directory lives)
  // When run via pnpm, we need to go up to workspace root
  const workspaceRoot = process.env.INIT_CWD || process.cwd();
  const dataPath = resolve(workspaceRoot, 'data/records.jsonl');
  console.log(`Validating ${dataPath}...`);
  
  const errors = validateDatasetFile(dataPath);
  
  if (errors.length === 0) {
    console.log('✓ Dataset is valid');
    process.exit(0);
  } else {
    console.error(`✗ Found ${errors.length} error(s):\n`);
    errors.forEach(({ line, error }) => {
      if (line === 0) {
        console.error(`  ${error}`);
      } else {
        console.error(`  Line ${line}: ${error}`);
      }
    });
    process.exit(1);
  }
}

async function runIngest() {
  const filePath = process.argv[3];
  
  if (!filePath) {
    console.error('Usage: pnpm ingest <file.csv|file.pdf>');
    process.exit(1);
  }

  const workspaceRoot = process.env.INIT_CWD || process.cwd();
  const fullPath = resolve(workspaceRoot, filePath);
  const stagingPath = resolve(workspaceRoot, 'data/staging.jsonl');
  const processedDir = resolve(workspaceRoot, 'sources/processed');

  if (!existsSync(fullPath)) {
    console.error(`File not found: ${fullPath}`);
    process.exit(1);
  }

  const ext = fullPath.toLowerCase().endsWith('.csv') ? 'csv' : 
               fullPath.toLowerCase().endsWith('.pdf') ? 'pdf' : null;

  if (!ext) {
    console.error('Only .csv and .pdf files are supported');
    process.exit(1);
  }

  if (ext === 'csv') {
    await ingestCsv(fullPath, stagingPath, processedDir);
  } else {
    await ingestPdf(fullPath, stagingPath, processedDir);
  }
}

async function ingestCsv(csvPath: string, stagingPath: string, processedDir: string) {
  console.log(`\nIngesting XRF CSV: ${csvPath}`);
  
  // Check for .meta.json sidecar
  const metaPath = csvPath.replace(/\.csv$/i, '.meta.json');
  if (!existsSync(metaPath)) {
    console.error(`\n✗ Missing required metadata file: ${metaPath}`);
    console.error('\nCreate a .meta.json file with:');
    console.error('  {');
    console.error('    "title": "Study or instrument owner name",');
    console.error('    "owner": "Organization or person",');
    console.error('    "year": 2024,');
    console.error('    "country": "India",');
    console.error('    "state": "Bihar",');
    console.error('    "district": "Patna",');
    console.error('    "locationPrecision": "district",');
    console.error('    "productClass": "spice",');
    console.error('    "productSubtype": "turmeric"');
    console.error('  }');
    process.exit(1);
  }

  try {
    const metadata = loadMetadata(metaPath);
    const csvContent = readFileSync(csvPath, 'utf-8');
    const { drafts, errors } = parseXrfCsv(csvContent, metadata);

    if (errors.length > 0) {
      console.error(`\n⚠ Found ${errors.length} error(s):`);
      errors.slice(0, 10).forEach((err) => console.error(`  ${err}`));
      if (errors.length > 10) {
        console.error(`  ... and ${errors.length - 10} more`);
      }
    }

    if (drafts.length > 0) {
      appendToStaging(stagingPath, drafts);
      console.log(`\n✓ Wrote ${drafts.length} draft(s) to ${stagingPath}`);
      
      // Move source to processed
      const moved = moveToProcessed(csvPath, processedDir);
      console.log(`✓ Moved source to ${moved}`);
      
      console.log(`\nNext: Run 'pnpm review' to approve drafts`);
    } else {
      console.error('\n✗ No valid drafts extracted');
      process.exit(1);
    }
  } catch (err) {
    console.error(`\n✗ Failed to ingest CSV: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

async function ingestPdf(pdfPath: string, stagingPath: string, processedDir: string) {
  console.error('\nPDF extraction not yet implemented');
  console.error('Task: core-ingest 7 (PDF extraction with LLM)');
  process.exit(1);
}

async function runReview() {
  const workspaceRoot = process.env.INIT_CWD || process.cwd();
  const stagingPath = resolve(workspaceRoot, 'data/staging.jsonl');
  const recordsPath = resolve(workspaceRoot, 'data/records.jsonl');

  // Load staging drafts
  const drafts = readStaging(stagingPath);
  
  if (drafts.length === 0) {
    console.log('\n✓ No drafts in staging queue');
    process.exit(0);
  }

  // Load existing records
  let existingRecords: Record[] = [];
  if (existsSync(recordsPath)) {
    const content = readFileSync(recordsPath, 'utf-8');
    const lines = content.split('\n').filter((line) => line.trim() !== '');
    existingRecords = lines.map((line) => {
      const parsed = JSON.parse(line);
      const result = RecordSchema.safeParse(parsed);
      if (!result.success) {
        throw new Error(`Invalid record in ${recordsPath}: ${result.error.message}`);
      }
      return result.data;
    });
  }

  console.log(`Found ${drafts.length} draft(s) in staging`);
  console.log(`Found ${existingRecords.length} existing verified record(s)`);

  // Run interactive review
  const result = await reviewDrafts(drafts, existingRecords);

  console.log(`\n${'='.repeat(80)}`);
  console.log('Review Summary');
  console.log(`${'='.repeat(80)}`);
  console.log(`Approved:  ${result.approved}`);
  console.log(`Rejected:  ${result.rejected}`);
  console.log(`Skipped:   ${result.skipped}`);
  console.log(`Conflicts: ${result.conflicts.length}`);

  // Save approved records to records.jsonl
  if (result.approved > 0 && result.conflicts.length === 0) {
    const allRecords = [...existingRecords, ...result.newRecords];
    const lines = allRecords.map((r) => JSON.stringify(r)).join('\n');
    writeFileSync(recordsPath, lines, 'utf-8');
    console.log(`\n✓ Saved ${result.approved} new record(s) to ${recordsPath}`);
    
    // Clear staging if all were processed (no skips)
    if (result.skipped === 0) {
      clearStaging(stagingPath);
      console.log(`✓ Cleared staging queue`);
    } else {
      console.log(`⚠ ${result.skipped} draft(s) remain in staging`);
    }
  } else if (result.conflicts.length > 0) {
    console.error(`\n✗ Cannot save due to conflicts. Review conflicts and re-run.`);
    process.exit(1);
  }

  console.log(`\nDone. Run 'pnpm validate:data' to verify dataset integrity.`);
}

// Main
switch (command) {
  case 'validate':
    await runValidate();
    break;
  case 'ingest':
    await runIngest();
    break;
  case 'review':
    await runReview();
    break;
  default:
    printUsage();
    process.exit(command ? 1 : 0);
}
