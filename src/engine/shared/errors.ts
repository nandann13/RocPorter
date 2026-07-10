// ── Error Types ──

/**
 * Base error type for all engine errors.
 * Fatal errors should be thrown; non-fatal errors are collected
 * in ParseResult.errors or ReportIssue arrays.
 */
export class EngineError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

/**
 * Error codes categorising the type of failure.
 */
export type ErrorCode =
  | 'EMPTY_INPUT'
  | 'BINARY_INPUT'
  | 'PARSE_FAILURE'
  | 'UNSUPPORTED_LANGUAGE'
  | 'INTERNAL_ERROR';

/**
 * Thrown when the input source is empty.
 */
export class EmptyInputError extends EngineError {
  constructor() {
    super('Input source is empty', 'EMPTY_INPUT');
    this.name = 'EmptyInputError';
  }
}

/**
 * Thrown when the input source appears to be binary (not text).
 */
export class BinaryInputError extends EngineError {
  constructor() {
    super('Binary input is not supported', 'BINARY_INPUT');
    this.name = 'BinaryInputError';
  }
}

/**
 * Thrown when an unrecoverable internal error occurs.
 */
export class InternalError extends EngineError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'INTERNAL_ERROR', details);
    this.name = 'InternalError';
  }
}

/**
 * Check if input is likely binary (contains null bytes or
 * a high ratio of non-printable characters).
 */
export function isBinaryInput(source: string): boolean {
  if (source.includes('\0')) return true;

  let nonPrintable = 0;
  const threshold = 0.1; // 10% non-printable chars → binary

  for (let i = 0; i < Math.min(source.length, 1024); i++) {
    const code = source.charCodeAt(i);
    if (code < 8 || (code > 13 && code < 32) || code > 127) {
      nonPrintable++;
    }
  }

  return nonPrintable / Math.min(source.length, 1024) > threshold;
}