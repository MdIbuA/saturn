import * as readline from 'readline';
import { stdin as input, stdout as output } from 'process';
import { mergeRecords, recordId, type DraftRecord, type Record } from '@saturn/core';

/**
 * Interactive review workflow for staged drafts.
 * 
 * Requirements: core-ingest 7.1, 7.2, 7.3
 */

export type ReviewResult = {
  approved: number;
  edited: number;
  rejected: number;
  skipped: number;
  newRecords: Record[];
  conflicts: Array<{ id: string; reason: string }>;
};

/**
 * Review drafts interactively in the terminal.
 * 
 * For each draft, shows:
 * - Product info
 * - Value and unit
 * - Source and page
 * - Evidence snippet
 * 
 * Actions:
 * - a: approve (mark as verified and add to dataset)
 * - e: edit (not implemented yet - skip for now)
 * - r: reject (don't add)
 * - s: skip (leave in staging)
 * - q: quit review
 */
export async function reviewDrafts(
  drafts: DraftRecord[],
  existingRecords: Record[]
): Promise<ReviewResult> {
  const result: ReviewResult = {
    approved: 0,
    edited: 0,
    rejected: 0,
    skipped: 0,
    newRecords: [],
    conflicts: [],
  };

  if (drafts.length === 0) {
    console.log('\nNo drafts to review');
    return result;
  }

  console.log(`\n${'='.repeat(80)}`);
  console.log(`SATURN Review Queue — ${drafts.length} draft(s) awaiting review`);
  console.log(`${'='.repeat(80)}\n`);

  const rl = readline.createInterface({ input, output });

  for (let i = 0; i < drafts.length; i++) {
    const draft = drafts[i];
    if (!draft) continue;

    // Show draft details
    console.log(`\n${'-'.repeat(80)}`);
    console.log(`Draft ${i + 1} of ${drafts.length}`);
    console.log(`${'-'.repeat(80)}`);
    console.log(`Product:    ${draft.productClass} → ${draft.productSubtype}`);
    console.log(`Value:      ${formatValue(draft)} ${draft.reportedUnit}`);
    console.log(`Method:     ${draft.method}`);
    console.log(`Location:   ${draft.location.district}, ${draft.location.state}`);
    console.log(`Source:     ${draft.source.title} (${draft.source.year})`);
    console.log(`Page:       ${draft.source.page}`);
    console.log(`Evidence:   "${draft.evidenceSnippet}"`);
    console.log(`Extracted:  ${draft.extractedBy}`);
    
    if (draft.belowDetectionLimit) {
      console.log(`⚠ Below detection limit (${draft.detectionLimit || '?'} ${draft.reportedUnit})`);
    }

    // Get user action
    const action = await promptAction(rl);

    switch (action) {
      case 'a': // Approve
        result.approved++;
        result.newRecords.push(draftToRecord(draft));
        console.log('✓ Approved');
        break;

      case 'e': // Edit
        console.log('⚠ Edit not yet implemented — skipping');
        result.skipped++;
        break;

      case 'r': // Reject
        result.rejected++;
        console.log('✗ Rejected');
        break;

      case 's': // Skip
        result.skipped++;
        console.log('→ Skipped (left in staging)');
        break;

      case 'q': // Quit
        console.log('\nQuitting review');
        result.skipped += drafts.length - i;
        rl.close();
        return result;
    }
  }

  rl.close();

  // Merge approved records with existing
  if (result.newRecords.length > 0) {
    const mergeResult = mergeRecords(existingRecords, result.newRecords as unknown as DraftRecord[], 'verified');
    
    result.conflicts = mergeResult.conflicts.map((c) => ({
      id: c.id,
      reason: c.reason,
    }));

    if (result.conflicts.length > 0) {
      console.log(`\n⚠ ${result.conflicts.length} conflict(s) detected:`);
      result.conflicts.forEach((c) => {
        console.log(`  ${c.id}: ${c.reason}`);
      });
    }
  }

  return result;
}

function formatValue(draft: DraftRecord): string {
  if (draft.belowDetectionLimit) {
    return `< ${draft.reportedValue}`;
  }
  if (typeof draft.reportedValue === 'number') {
    return draft.reportedValue.toString();
  }
  return `${draft.reportedValue.min}–${draft.reportedValue.max}`;
}

function promptAction(rl: readline.Interface): Promise<string> {
  return new Promise((resolve) => {
    rl.question('\nAction? [a]pprove / [e]dit / [r]eject / [s]kip / [q]uit: ', (answer) => {
      const action = answer.trim().toLowerCase();
      if (['a', 'e', 'r', 's', 'q'].includes(action)) {
        resolve(action);
      } else {
        console.log('Invalid action. Please choose a, e, r, s, or q.');
        resolve(promptAction(rl));
      }
    });
  });
}

function draftToRecord(draft: DraftRecord): Record {
  const id = recordId(
    draft.source.url,
    draft.source.page,
    draft.sampleIdentifier
  );

  return {
    ...draft,
    id,
    verification: 'verified',
  };
}
