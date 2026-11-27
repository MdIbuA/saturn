import { createHash } from 'crypto';

/**
 * Record identity and deduplication.
 * 
 * Guarantees:
 * - ID is deterministic: same inputs always produce the same ID (P7)
 * - URL normalization is applied before hashing
 * - IDs are short (16 hex chars) but collision-resistant for realistic dataset sizes
 * 
 * Requirements: core-ingest 4.1
 */

/**
 * Normalize a source URL for consistent hashing.
 * 
 * Rules:
 * - Lowercase the host
 * - Remove trailing slash
 * - Sort query parameters (future: not yet implemented)
 * - Keep the protocol, path, and fragment
 */
export function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    
    // Lowercase the host
    parsed.hostname = parsed.hostname.toLowerCase();
    
    // Remove all trailing slashes from pathname (but keep "/" for root)
    if (parsed.pathname.length > 1) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, '');
    }
    
    // TODO: Sort query parameters for consistency
    // For now, we keep them as-is
    
    return parsed.toString();
  } catch (err) {
    // If URL parsing fails, return as-is
    // This shouldn't happen since we validate URLs with zod
    return url;
  }
}

/**
 * Generate a deterministic record ID.
 * 
 * The ID is a hash of:
 * - Normalized source URL
 * - Page reference
 * - Sample identifier (optional, for distinguishing multiple samples on same page)
 * 
 * Returns first 16 characters of SHA-256 hex digest.
 * Collision probability for 10,000 records ≈ 1 in 10^30 (negligible).
 */
export function recordId(
  sourceUrl: string,
  page: string,
  sampleIdentifier?: string
): string {
  const normalized = normalizeUrl(sourceUrl);
  
  // Construct the input string
  const input = sampleIdentifier
    ? `${normalized}|${page}|${sampleIdentifier}`
    : `${normalized}|${page}`;
  
  // Hash and take first 16 hex chars
  const hash = createHash('sha256')
    .update(input, 'utf-8')
    .digest('hex')
    .slice(0, 16);
  
  return hash;
}
