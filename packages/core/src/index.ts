/**
 * @saturn/core - Pure domain logic for SATURN lead test records
 * 
 * This package contains only pure functions and zod schemas.
 * No I/O, no network, no disk access.
 * Everything here is property-tested.
 */

// Result type for error handling
export * from './result.js';

// Zod schemas and types
export * from './schema.js';

// Unit conversion
export * from './units.js';

// Risk band calculation
export * from './risk.js';

// Record identity and deduplication
export * from './identity.js';
export * from './merge.js';

// Aggregation and filtering
export * from './aggregation.js';
