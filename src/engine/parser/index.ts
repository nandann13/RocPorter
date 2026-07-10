/**
 * Parser Module — CUDA source code parsing.
 *
 * Converts raw CUDA source code into a structured AST (Abstract Syntax Tree).
 */

import type { ParseResult, ParseOptions } from '../shared/types';
import { parseCuda } from './cuda-parser';

export type { ParseResult, ParseOptions };
export { parseCuda as parse };