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
 * Uses a simple hash for browser compatibility.
 * Good enough for avoiding collisions in realistic datasets.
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
  
  // Simple but deterministic hash
  return simpleHash(input);
}

/**
 * Simple hash function for record IDs.
 * Deterministic and good enough for avoiding collisions.
 */
function simpleHash(str: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  
  const hash = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  return hash.slice(0, 16).padStart(16, '0');
}
