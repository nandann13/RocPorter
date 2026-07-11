/**
 * RocPorter — CUDA → AMD ROCm Migration Edge Function
 *
 * This Supabase Edge Function receives CUDA source code via POST,
 * runs the full migration pipeline (parse → analyze → translate → report),
 * and returns the migration report as JSON.
 *
 * Edge Functions run on Deno.  This skeleton provides the request handler
 * entry point and CORS support for cross-origin requests.
 */

import type { MigrationReport } from '../../../src/engine/shared/types.ts';

// ── CORS headers ──
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// ── Request body type ──
interface MigrateRequestBody {
  source: string;
  options?: {
    preserveComments?: boolean;
    cudaVersion?: string;
  };
}

// ── Response type ──
interface MigrateResponse {
  success: boolean;
  data?: MigrationReport;
  error?: string;
  meta: {
    version: string;
    sourceSizeBytes: number;
    processingTimeMs: number;
  };
}

/**
 * Main request handler for the /migrate endpoint.
 */
async function handleRequest(req: Request): Promise<Response> {
  const startTime = Date.now();

  // ── Handle CORS preflight ──
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  // ── Validate method ──
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: `Method ${req.method} not allowed. Use POST.` }),
      {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }

  try {
    // ── Parse request body ──
    const body: MigrateRequestBody = await req.json();

    if (!body.source || body.source.trim().length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Empty source. Provide CUDA source code in the "source" field.',
          meta: {
            version: '0.1.0',
            sourceSizeBytes: 0,
            processingTimeMs: Date.now() - startTime,
          },
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // TODO: Import and invoke the engine's migrate() function.
    // The engine source lives under src/engine/ and will need to be
    // bundled into the Edge Function deployment.
    //
    // import { migrate } from '../../../src/engine/index.ts';
    // const report = migrate(body.source);

    const processingTime = Date.now() - startTime;

    const response: MigrateResponse = {
      success: true,
      meta: {
        version: '0.1.0',
        sourceSizeBytes: new TextEncoder().encode(body.source).length,
        processingTimeMs: processingTime,
      },
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : 'Internal server error';

    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
        meta: {
          version: '0.1.0',
          sourceSizeBytes: 0,
          processingTimeMs: Date.now() - startTime,
        },
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
}

// ── Deno.serve entry point (standard for Supabase Edge Functions) ──
Deno.serve(handleRequest);