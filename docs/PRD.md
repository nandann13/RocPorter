# PRD — RocPorter

**Status:** Hackathon submission (AMD Developer Hackathon, ACT II)
**Owner:** Team RocPorter
**Last updated:** July 2026

## 1. Problem statement

While AMD hardware is highly capable, a major barrier to adoption is that
much of the GPU software ecosystem is built around NVIDIA CUDA. Migrating
these codebases to ROCm/HIP often requires significant engineering effort.
Every codebase that stays on CUDA is a customer with no reason to switch
off NVIDIA hardware, even when AMD silicon is competitive or cheaper.
RocPorter exists to lower that switching cost.

## 2. Goals

- Automatically apply every CUDA → HIP rename that can be done
  deterministically, with zero manual review needed.
- For anything that cannot be safely auto-translated, never fail silently
  — flag it clearly, explain why, and where possible point to the correct
  fix.
- Give a developer a single, traceable readiness score and effort estimate
  for a file, broken down into the specific factors driving it, so
  migration effort can be scoped before anyone commits engineering time.
- Ground the analyzer's warnings in real, documented compiler behavior
  rather than generic caution — and be specific about which findings are
  hard errors versus which are worth a second look.

## 3. Non-goals (for this version)

- Not attempting full semantic translation of arbitrary custom kernels —
  ambiguous library calls (cuBLAS, cuDNN) and hardware-shape-dependent
  constructs (tensor core WMMA, texture references, CUDA Graphs) are
  flagged for manual review, not guessed at.
- Not compiling or executing the translated output. RocPorter is a static
  analysis and deterministic translation tool; it does not verify that its
  output builds. This is stated explicitly in the product rather than
  implied.
- Not handling multi-file/whole-repo migration yet — input is a single
  pasted CUDA source file.
- Not persisting sessions, accounts, or migration history — this is a
  single-session, client-side tool today.

## 4. Users / personas

| Persona | What they need |
|---|---|
| AMD ROCm tooling / DevRel | A concrete answer to "porting is still slow" — the top objection when pitching ROCm to prospective customers |
| Engineer migrating a CUDA codebase | A fast first pass that handles the mechanical majority of a file and flags exactly what needs human attention, with line numbers |
| Engineering manager scoping a migration | A single readiness score and effort estimate to size the work before committing a sprint to it |

## 5. Functional requirements

1. **Input** — paste raw CUDA source into the left editor panel (Monaco).
2. **Translate** — on demand (not live-as-you-type), RocPorter:
   - Deterministically renames runtime APIs, streams, events, headers,
     and device-side cuRAND (`translator.ts`, `mappings.ts`,
     `libraryMappings.ts`).
   - Converts kernel launch syntax (`<<<...>>>`) to
     `hipLaunchKernelGGL(...)`.
   - Leaves ambiguous constructs (cuBLAS, cuDNN, CUDA Graphs, tensor core
     WMMA, texture references) untouched in the output but flags them in
     the report rather than guessing at a translation.
3. **Static analysis** — independently of translation, the source analyzer
   (`source-analyzer/patterns.ts`, `feature-detector.ts`) scans the same
   input for CUDA features and AMD compatibility risks: runtime API usage,
   kernel launches, shared/dynamic shared memory, atomics, cooperative
   groups, warp intrinsics, half precision, CUDA library usage, and
   unrecognized `cuda*` symbols (never silently passed through unflagged).
4. **Mask-width check** — a dedicated, hardware-behavior-grounded check
   (`mask-width-check.ts`) traces the declared type of any variable passed
   as the mask argument to `__shfl_*_sync`, `__any_sync`, `__all_sync`, or
   `__ballot_sync`. A 32-bit (`unsigned`) mask is flagged as a hard error
   — not a generic caution — with the specific fix (`uint64_t mask`),
   scoped correctly per-kernel so identically-named mask variables in
   different functions don't interfere with each other's detection.
5. **`__syncthreads()` is never flagged as a warp-level risk.** It is a
   block-wide barrier and behaves identically on HIP; conflating it with
   real warp intrinsics (as some naive tools do) produces a report that's
   harder to trust.
6. **Migration Report** (`migrationEngine.ts`, `reportGenerator.ts`,
   rendered by `MigrationReport.tsx`) — for every translated file:
   - **ROCm Readiness** score with a traceable breakdown of the specific
     factors driving it (not an unexplained percentage).
   - **Migration Difficulty** rating (e.g. hard/medium/easy).
   - **Engineering Effort** estimate (hours/days/weeks).
   - **Detected Patterns** — every match found, with counts and severity
     (info / warning / error).
   - **AMD Compatibility Checks** — grouped findings (warp intrinsics,
     shared memory, atomics, cooperative groups, etc.) with explanations.
   - **Migration Roadmap** — a prioritized, ordered list of manual steps
     remaining.
7. **Download** — save the translated HIP source. The filename is derived
   from the first `__global__` kernel name found in the pasted source
   (e.g. `vectorAdd` → `vectorAdd.hip.cpp`), falling back to a generic name
   if no kernel name can be found — the closest available equivalent to
   preserving an original filename, since the tool has no file upload step
   to capture one from.

## 6. Success metrics

- **Automatic vs. manual-review vs. unknown split** on a representative
  CUDA file (shown as a segmented bar in the Migration Summary) — the
  headline metric for both judges and real users deciding whether the
  tool is worth running.
- **Trust** — can a developer tell, at a glance, which findings are
  deterministic and safe versus which need their judgment? This is a
  qualitative bar the report design is built around, not just a number.
- **Specificity of AMD Compatibility Checks** — findings should name the
  exact construct and, where applicable, the exact fix (as with the
  mask-width check), not generic "review this" language.

## 7. Technical architecture

CUDA source is analyzed and translated in two independent paths that read
the same input and merge into one report:

```
src/
  App.tsx                    # Top-level state, orchestrates translate/download
  components/
    EditorPanel.tsx             # Split CUDA input / HIP output editor (Monaco)
    MigrationReport.tsx         # Renders the structured report
    NavBar.tsx                  # Translate / Clear / Download controls
  engine/
    source-analyzer/            # Static analysis path (active)
      patterns.ts                 # Pattern-based detection rules
      feature-detector.ts          # Line-by-line + whole-source analysis
      mask-width-check.ts          # 32-bit vs 64-bit warp-sync mask check
    translator.ts               # Deterministic CUDA -> HIP rewriting (active)
    mappings.ts                 # Direct CUDA -> HIP API renames
    libraryMappings.ts          # Library-level mappings (cuRAND, headers)
    migrationEngine.ts          # Readiness score, difficulty, effort, roadmap
    reportGenerator.ts          # Assembles the final structured report
    parser/ analyzer/ translator/ reporter/   # AST-based scaffolding, not wired in
supabase/functions/migrate/   # Edge function backend, not currently called by the frontend
```

Stack: React + TypeScript + Vite, Tailwind CSS, Monaco Editor. Translation
and analysis run entirely client-side; no backend call is made during
normal use.

## 8. Open risks / known gaps

- **No compile or runtime verification.** The mask-width check and similar
  rules are grounded in documented ROCm compiler behavior, but RocPorter
  does not itself compile the output to confirm a given file builds. This
  is disclosed explicitly rather than implied.
- **Single-file input only.** Real migrations span whole repositories;
  aggregating a project-level readiness score is the natural next step.
- **Two unused code paths exist in the repo:** an AST-based
  parser/analyzer/translator/reporter module (fully stubbed, never wired
  in) and a Supabase edge function (not called by the frontend). Both are
  documented in the README rather than silently left unexplained, but
  neither is resolved (wired in, or removed) yet.
- **Rule coverage is the main lever for the readiness score.** More
  hardware-verified rules (beyond the mask-width check) directly improve
  both accuracy and the credibility of "automatic" vs. "manual review"
  splits.

## 9. Roadmap (next steps)

- [ ] Accept multi-file / whole-repo input; aggregate a project-level
      readiness score instead of per-file
- [ ] Add an optional real `hipcc` compile-verification step where a ROCm
      toolchain is available, surfacing actual compiler output alongside
      the static report
- [ ] Expand hardware-verified rule coverage (tensor core WMMA, texture
      references, CUDA Graphs) using the same process that produced the
      mask-width check: find a real failure mode, ground the rule in it
- [ ] Add per-suggestion confidence scoring for any LLM-assisted fallback
      suggestions
- [ ] Resolve the two currently-unused code paths (AST scaffolding,
      Supabase function) — wire in or remove
