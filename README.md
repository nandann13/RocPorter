# RocPorter

**AMD Developer Hackathon — ACT II**

A CUDA-to-HIP porting tool that goes beyond mechanical renaming: it
statically analyzes CUDA source for AMD-hardware compatibility risks and
produces a structured migration report alongside the translated output.

## The problem

While AMD hardware is highly capable, a major barrier to adoption is that
much of the GPU software ecosystem is built around NVIDIA CUDA. Migrating
these codebases to ROCm/HIP often requires significant engineering effort.
RocPorter helps reduce that migration effort through deterministic
translation and static migration analysis.

## Demo

<!-- TODO: add a screenshot at docs/demo.png and it will render below. -->

<p align="center">
  <img src="./docs/demo.png" alt="RocPorter demo screenshot" width="800" />
</p>

**Workflow:**

```
Paste CUDA Code
      ↓
   Translate
      ↓
Review Migration Report
      ↓
Download HIP Source
```

1. Paste CUDA source into the left editor panel.
2. Click **Translate**.
3. Review the Migration Report — ROCm Readiness, Migration Difficulty,
   Engineering Effort, AMD Compatibility Checks, and the Migration Roadmap.
4. Click **Download** to save the translated HIP source.

## What it does

- **Translate** — RocPorter deterministically renames everything it can
  safely rename (runtime APIs, streams, events, headers, device-side
  cuRAND, kernel launch syntax → `hipLaunchKernelGGL`), and leaves anything
  genuinely ambiguous (cuBLAS, cuDNN, CUDA Graphs, tensor cores, texture
  references) clearly flagged instead of guessing.
- **Migration Report** — ROCm Readiness score, Migration Difficulty rating,
  Engineering Effort estimate, a full list of detected patterns with line
  numbers, AMD Compatibility Checks, and a prioritized Migration Roadmap.
- **Download** — save the translated HIP source directly from the browser.

## Architecture

<p align="center">
  <img src="./docs/architecture.svg" alt="RocPorter architecture diagram" width="850" />
</p>

CUDA source is analyzed and translated in two independent paths that both
read the same input, then merge into a single report:

- **Source Analyzer** (`src/engine/source-analyzer/`) — pattern-based
  static detection of CUDA features and AMD compatibility risks, including
  the mask-width check described below.
- **Translator** (`src/engine/translator.ts`, `mappings.ts`,
  `libraryMappings.ts`) — deterministic, rule-based CUDA → HIP source
  rewriting.
- **Migration Engine** (`src/engine/migrationEngine.ts`) — turns the
  analyzer's findings into a ROCm Readiness score, a Migration Difficulty
  rating, an Engineering Effort estimate, and a Migration Roadmap.
- **Report Generator** (`src/engine/reportGenerator.ts`) — assembles the
  above into the structured report the UI renders.

*Note: the codebase also contains an AST-based `parser/` / `analyzer/` /
`translator/` / `reporter/` module under `src/engine/`. This is scaffolding
for a future, more precise translation pass and is not currently wired into
the app — the pipeline described above is what actually runs.*

## What makes this different from a simple find-and-replace

- **Correctly distinguishes `__syncthreads()` (a block-wide barrier, safe
  on HIP) from real warp-level intrinsics** (`__shfl_*_sync`, `__any_sync`,
  `__ballot_sync`, etc.) — tools that flag both identically produce reports
  that are harder to trust.
- **Mask-width detection for warp-sync intrinsics.** CUDA code commonly
  declares the mask argument to warp-sync intrinsics as a 32-bit `unsigned`
  (matching NVIDIA's 32-thread warp). On AMD (64-thread wavefronts) this is
  not just a performance nuance — the analyzer includes checks based on
  documented ROCm compiler behavior and established HIP migration rules,
  which specify that these intrinsics require a 64-bit mask type. RocPorter
  (`src/engine/source-analyzer/mask-width-check.ts`) traces the declared
  type of the mask variable through each kernel and flags a 32-bit mask as
  a hard error — not a generic "verify warp size" caution — with the exact
  fix (`uint64_t mask`).
- **No silent pass-through.** Any unrecognized `cuda*` symbol (e.g.
  `cudaGraph_t`, which has no automatic HIP equivalent) is always flagged,
  never left untranslated and unmentioned in the output.
- **Traceable confidence reporting.** ROCm Readiness and related scores are
  broken down into the specific factors driving them, not shown as
  unexplained percentages.

## Project structure

```
rocporter-main/
├── LICENSE
├── README.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vite-env.d.ts
├── docs/
│   └── architecture.svg        # Architecture diagram used above
├── public/
│   └── nativelyai.svg          # Favicon, referenced from index.html
├── src/
│   ├── App.tsx                   # Top-level app state and orchestration
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Global styles
│   ├── components/
│   │   ├── EditorPanel.tsx         # Split CUDA input / HIP output editor
│   │   ├── MigrationReport.tsx     # Renders the structured migration report
│   │   └── NavBar.tsx              # Translate / Clear / Download controls
│   └── engine/
│       ├── source-analyzer/        # Static CUDA feature + risk detection (active pipeline)
│       │   ├── patterns.ts           # Pattern-based detection rules
│       │   ├── feature-detector.ts    # Line-by-line + whole-source analysis
│       │   └── mask-width-check.ts    # 32-bit vs 64-bit warp-sync mask check
│       ├── translator.ts           # Deterministic CUDA -> HIP source rewriting (active pipeline)
│       ├── mappings.ts             # Direct CUDA -> HIP API renames
│       ├── libraryMappings.ts      # Library-level mappings (cuRAND, headers, etc.)
│       ├── migrationEngine.ts      # Readiness score, difficulty, effort, roadmap
│       ├── reportGenerator.ts      # Assembles the final structured report
│       └── parser/ analyzer/ translator/ reporter/   # AST-based scaffolding, not yet wired in
└── supabase/
    └── functions/migrate/        # Edge function backend (not currently called by the frontend)
```

## Running locally

```bash
npm install
npm run dev
```

## What we deliberately did not build (and why)

This tool performs static analysis and deterministic translation — it does
not compile the output itself. We chose to be explicit about that rather
than imply automated compile verification we hadn't built.

## Next steps

- **Multi-file / whole-repo input.** RocPorter currently takes a single
  pasted CUDA file. Real migrations span whole codebases — the natural
  next step is accepting a repo or zip, resolving includes across files,
  and aggregating a project-level ROCm Readiness score instead of a
  per-file one.
- **Live compile verification.** Extend the static mask-width check (and
  similar rules) into an optional real `hipcc` compile step where a ROCm
  toolchain is available, surfacing actual compiler output alongside the
  static report.
- **Expand rule coverage.** Apply the same approach used for the
  mask-width check — grounding a static rule in documented compiler
  behavior — to constructs currently only flagged generically (tensor core
  WMMA, texture references, CUDA Graphs).
- **Per-suggestion confidence scoring** for anything routed to an
  LLM-assisted fallback, so users can triage AI-suggested equivalents by
  how confident the tool is, not treat them all the same.
- **Wire up (or remove) the AST-based engine scaffolding** under
  `parser/`, `analyzer/`, `translator/`, `reporter/` — currently unused.
- **Resolve the orphaned Supabase edge function** under
  `supabase/functions/migrate/` — it is not called by the frontend today;
  either wire it in as a server-side translation path or remove it.

## License

MIT — see [LICENSE](./LICENSE).

## Team

Team RocPorter — AMD Developer Hackathon, ACT II, July 2026.
