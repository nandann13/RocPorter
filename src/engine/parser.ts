/**
 * CUDA Source Parser — line-by-line pattern extraction.
 *
 * Identifies CUDA constructs in source text for deterministic
 * replacement by the translator.  No AST is built; the parser
 * extracts enough context (line number, matched text, type of construct)
 * for the translator to apply safe, rule-based transformations.
 */

import type { KernelLaunchInfo } from './types';
import {
  CUDA_IDENTIFIER_RE,
} from './mappings';
import { CURAND_IDENTIFIER_RE } from './libraryMappings';

// ── Include Directive Extraction ──

export interface IncludeInfo {
  header: string;
  fullDirective: string;
  line: number;
}

/**
 * Extract include directives from a line of source code.
 * Returns null if the line is not a #include directive.
 */
export function extractInclude(line: string, lineNumber: number): IncludeInfo | null {
  const trimmed = line.trim();
  const match = trimmed.match(/^#\s*include\s+[<"]([^>"]+)[>"]/);
  if (!match) return null;
  return {
    header: match[1],
    fullDirective: match[0],
    line: lineNumber,
  };
}

// ── Kernel Launch Extraction ──

/**
 * Attempt to extract a complete kernel launch statement starting
 * at the given line index.  Returns null if no kernel launch is found.
 *
 * Handles single-line and multi-line launches:
 *   kernelName<<<grid, block, sharedMem, stream>>>(args...);
 */
export function extractKernelLaunch(
  lines: string[],
  startIdx: number,
): KernelLaunchInfo | null {
  const line = lines[startIdx];
  if (!line) return null;

  // Check if this line contains the start of a kernel launch
  const launchStartMatch = line.match(/\b(\w+(?:\s*<[^>]*>)?)\s*<<<</);
  if (!launchStartMatch) return null;

  const kernelName = launchStartMatch[1];

  // Collect text from the start line onward until we find the complete launch
  let combined = '';
  let endIdx = startIdx;
  for (let i = startIdx; i < lines.length; i++) {
    combined += (i > startIdx ? '\n' : '') + lines[i];
    endIdx = i;

    // Check if we have the full <<<...>>>(...); pattern
    if (/>\s*>\s*>\s*\(/.test(combined) || />>>\s*\(/.test(combined)) {
      break;
    }
  }

  // Now extract the config between <<< and >>>
  const configMatch = combined.match(/<<<\s*([^>]*(?:>[^>][^>]*)*)\s*>>>\s*\(([^)]*)\)\s*;?\s*$/);
  if (!configMatch) return null;

  const configStr = configMatch[1].trim();
  const argsStr = configMatch[2].trim();

  // Parse config: grid, block[, sharedMem][, stream]
  const configParts = splitConfigParams(configStr);

  if (configParts.length < 2) return null;

  const gridDim = configParts[0].trim();
  const blockDim = configParts[1].trim();
  const sharedMem = configParts.length > 2 ? configParts[2].trim() : null;
  const stream = configParts.length > 3 ? configParts[3].trim() : null;

  // Parse arguments
  const args = parseArguments(argsStr);

  return {
    kernelName,
    gridDim,
    blockDim,
    sharedMem,
    stream,
    args,
    startLine: startIdx,
    endLine: endIdx,
    fullMatch: combined,
  };
}

/**
 * Split the config parameters between <<< and >>>.
 * Respects nested parens so expressions like (grid.x * grid.y) work.
 */
function splitConfigParams(config: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';

  for (const ch of config) {
    if (ch === '(' || ch === '{' || ch === '[') {
      depth++;
      current += ch;
    } else if (ch === ')' || ch === '}' || ch === ']') {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }

  if (current.trim()) {
    parts.push(current);
  }

  return parts;
}

/**
 * Parse function call arguments, respecting nested parens.
 */
function parseArguments(argsStr: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = '';

  for (const ch of argsStr) {
    if (ch === '(' || ch === '{' || ch === '[') {
      depth++;
      current += ch;
    } else if (ch === ')' || ch === '}' || ch === ']') {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (current.trim()) {
    args.push(current.trim());
  }

  return args;
}

// ── Identifier Extraction ──

export interface IdentifierMatch {
  name: string;
  start: number;
  end: number;
}

/**
 * Find all CUDA-runtime identifiers (cuda-prefixed) in a line of source text.
 */
export function findCudaIdentifiers(line: string): IdentifierMatch[] {
  const matches: IdentifierMatch[] = [];
  let match: RegExpExecArray | null;

  CUDA_IDENTIFIER_RE.lastIndex = 0;
  while ((match = CUDA_IDENTIFIER_RE.exec(line)) !== null) {
    matches.push({
      name: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return matches;
}

/**
 * Find all library-specific identifiers (curand-prefixed, etc.) in a line.
 */
export function findLibraryIdentifiers(line: string): IdentifierMatch[] {
  const matches: IdentifierMatch[] = [];
  let match: RegExpExecArray | null;

  CURAND_IDENTIFIER_RE.lastIndex = 0;
  while ((match = CURAND_IDENTIFIER_RE.exec(line)) !== null) {
    matches.push({
      name: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return matches;
}

/**
 * Find all CUDA-related identifiers in a line (both runtime and library).
 * Returns deduplicated results sorted by position.
 */
export function findAllCudaIdentifiers(line: string): IdentifierMatch[] {
  const all = [
    ...findCudaIdentifiers(line),
    ...findLibraryIdentifiers(line),
  ];

  // Sort by start position, deduplicate overlapping matches
  all.sort((a, b) => a.start - b.start);

  const filtered: IdentifierMatch[] = [];
  for (const item of all) {
    if (filtered.length === 0 || item.start >= filtered[filtered.length - 1].end) {
      filtered.push(item);
    }
  }

  return filtered;
}

// ── Comment Handling ──

/**
 * Check if a given position in a line is inside a string literal
 * (single or double quoted).  Used to avoid replacing symbols inside strings.
 */
export function isInsideString(line: string, position: number): boolean {
  let inDouble = false;
  let inSingle = false;
  let escaped = false;

  for (let i = 0; i < position && i < line.length; i++) {
    const ch = line[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (ch === '\\') {
      escaped = true;
      continue;
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    }

    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    }
  }

  return inDouble || inSingle;
}

// ── Source Splitting ──

/**
 * Split source text into individual lines, preserving line numbers.
 */
export function splitSource(source: string): string[] {
  return source.split('\n');
}