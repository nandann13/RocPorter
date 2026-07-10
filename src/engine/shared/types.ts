// ── Source Position ──

export interface SourceLocation {
  line: number;
  column: number;
}

export interface SourceRange {
  start: SourceLocation;
  end: SourceLocation;
}

// ── AST Nodes ──

export interface BaseNode {
  type: string;
  range: SourceRange;
  source: string;
}

export interface KernelDefinition extends BaseNode {
  nodeType: 'kernel_definition';
  name: string;
  parameters: Parameter[];
  launchConfig?: LaunchConfig;
  body: AstNode[];
}

export interface FunctionCall extends BaseNode {
  nodeType: 'function_call';
  name: string;
  arguments: string[];
}

export interface VariableDeclaration extends BaseNode {
  nodeType: 'variable_declaration';
  typeName: string;
  variableName: string;
  initializer?: string;
}

export interface IncludeDirective extends BaseNode {
  nodeType: 'include_directive';
  header: string;
  isSystem: boolean; // true for <header>, false for "header"
}

export interface MacroDefinition extends BaseNode {
  nodeType: 'macro_definition';
  macroName: string;
  parameters?: string[];
  body: string;
}

export interface MemoryAllocation extends BaseNode {
  nodeType: 'memory_allocation';
  api: string; // e.g. "cudaMalloc"
  pointer: string;
  size: string;
}

export interface MemoryCopy extends BaseNode {
  nodeType: 'memory_copy';
  api: string; // e.g. "cudaMemcpy"
  dst: string;
  src: string;
  count: string;
  kind?: string; // e.g. "cudaMemcpyDeviceToHost"
}

export interface SynchronizationCall extends BaseNode {
  nodeType: 'synchronization_call';
  api: string; // e.g. "cudaDeviceSynchronize", "__syncthreads"
}

export interface TypeReference extends BaseNode {
  nodeType: 'type_reference';
  typeName: string;
}

export interface Parameter {
  name: string;
  type: string;
  isPointer?: boolean;
  isConst?: boolean;
}

export interface LaunchConfig {
  gridDim: string;
  blockDim: string;
  sharedMem?: string;
  stream?: string;
}

export type AstNode =
  | KernelDefinition
  | FunctionCall
  | VariableDeclaration
  | IncludeDirective
  | MacroDefinition
  | MemoryAllocation
  | MemoryCopy
  | SynchronizationCall
  | TypeReference;

// ── Parser Types ──

export interface ParseResult {
  ast: AstNode[];
  errors: ParseError[];
  includes: ResolvedInclude[];
}

export interface ParseOptions {
  includePaths?: string[];
  cudaVersion?: string;
}

export interface ParseError {
  message: string;
  location?: SourceRange;
  code?: string;
}

export interface ResolvedInclude {
  original: string;
  resolvedPath?: string;
  isNvidiaHeader: boolean;
}

// ── Analysis Types ──

export interface AnalysisResult {
  languageFeatures: DetectedFeature[];
  nvidiaLibraries: DetectedLibrary[];
  compatibilityIssues: CompatibilityIssue[];
  kernelCount: number;
  totalLines: number;
}

export interface AnalyzeOptions {
  targetRocmVersion?: string;
  strictMode?: boolean;
}

export interface DetectedFeature {
  feature: string;
  locations: SourceRange[];
  confidence: 'high' | 'medium' | 'low';
}

export interface DetectedLibrary {
  library: string;
  rocmEquivalent?: string;
  locations: SourceRange[];
}

export interface CompatibilityIssue {
  severity: 'error' | 'warning' | 'info';
  category: string;
  message: string;
  suggestion?: string;
  location: SourceRange;
}

// ── Translation Types ──

export interface TranslationResult {
  hipSource: string;
  translationMap: TranslationEntry[];
  unresolvedSymbols: UnresolvedSymbol[];
  confidence: 'full' | 'partial' | 'manual_review_required';
}

export interface TranslateOptions {
  preserveComments?: boolean;
  indentSize?: number;
}

export interface TranslationEntry {
  original: string;
  originalRange: SourceRange;
  translated: string;
  translatedRange: SourceRange;
  mapping: 'direct' | 'adapted' | 'approximate' | 'manual_needed';
}

export interface UnresolvedSymbol {
  symbol: string;
  locations: SourceRange[];
  suggestion?: string;
}

// ── API Mapping Types ──

export interface ApiMapping {
  cudaApi: string;
  hipApi: string;
  mapping: 'direct' | 'adapted' | 'approximate' | 'manual_needed';
  confidence: 'full' | 'partial' | 'low';
  notes?: string;
  parameters?: ParameterMapping[];
}

export interface ParameterMapping {
  index: number;
  cudaName: string;
  hipName: string;
  transform?: string;
}

// ── Report Types ──

export interface MigrationReport {
  summary: MigrationSummary;
  sourceInfo: SourceInfo;
  analysis: AnalysisResult;
  translation: TranslationResult;
  issues: ReportIssue[];
  diff?: string;
}

export interface ReportOptions {
  format?: 'detailed' | 'summary';
  includeDiff?: boolean;
}

export interface MigrationSummary {
  totalSymbols: number;
  translated: number;
  unresolved: number;
  overallConfidence: 'full' | 'partial' | 'manual_review_required';
}

export interface SourceInfo {
  fileName: string;
  language: 'cuda' | 'cuda_header';
  totalLines: number;
  detectedLibraries: string[];
}

export interface ReportIssue {
  severity: 'error' | 'warning' | 'info';
  stage: 'parse' | 'analyze' | 'translate';
  message: string;
  location?: SourceRange;
  suggestion?: string;
}