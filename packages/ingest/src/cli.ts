#!/usr/bin/env node

import { resolve } from 'path';
import { validateDatasetFile } from './validate.js';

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
  console.error('ingest command not yet implemented');
  console.error('Task: core-ingest 6–7 (XRF and PDF extraction)');
  process.exit(1);
}

async function runReview() {
  console.error('review command not yet implemented');
  console.error('Task: core-ingest 8 (review and merge)');
  process.exit(1);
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
