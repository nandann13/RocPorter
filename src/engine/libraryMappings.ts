/**
 * Library-specific CUDA → HIP symbol and header mappings.
 *
 * Each map covers a specific NVIDIA library ecosystem that has a
 * deterministic ROCm / HIP equivalent.
 */

// ── CURAND (cuRAND) → hipRAND ──

export const CURAND_MAP: Record<string, string> = {
  // Headers
  'curand_kernel.h': 'hiprand/hiprand_kernel.h',
  'curand.h': 'hiprand/hiprand.h',
  'curand_discrete.h': 'hiprand/hiprand_discrete.h',
  'curand_normal.h': 'hiprand/hiprand_normal.h',
  'curand_precalc.h': 'hiprand/hiprand_precalc.h',
  'curand_uniform.h': 'hiprand/hiprand_uniform.h',
  'curand_lognormal.h': 'hiprand/hiprand_lognormal.h',
  'curand_poisson.h': 'hiprand/hiprand_poisson.h',

  // Types
  curandState: 'hiprandState',
  curandState_t: 'hiprandState_t',
  curandStatePhilox4_32_10_t: 'hiprandStatePhilox4_32_10_t',
  curandStateMRG32k3a_t: 'hiprandStateMRG32k3a_t',
  curandStateScrambledSobol64_t: 'hiprandStateScrambledSobol64_t',
  curandStateSobol32_t: 'hiprandStateSobol32_t',
  curandStateSobol64_t: 'hiprandStateSobol64_t',
  curandStateScrambledSobol32_t: 'hiprandStateScrambledSobol32_t',
  curand_discrete_distribution_t: 'hiprandDiscreteDistribution_t',
  curandDiscreteDistribution_t: 'hiprandDiscreteDistribution_t',
  curandDirectionVectorSet: 'hiprandDirectionVectorSet',
  curandDirectionVectors32_t: 'hiprandDirectionVectors32_t',

  // Host / device functions
  curand_init: 'hiprand_init',
  curand_uniform: 'hiprand_uniform',
  curand_normal: 'hiprand_normal',
  curand_normal2: 'hiprand_normal2',
  curand_log_normal: 'hiprand_log_normal',
  curand_log_normal2: 'hiprand_log_normal2',
  curand_poisson: 'hiprand_poisson',
  curand_discrete: 'hiprand_discrete',
  curand_uniform4: 'hiprand_uniform4',
  curand_uniform2_double: 'hiprand_uniform2_double',
  curand_uniform_double: 'hiprand_uniform_double',
  curand_normal_double: 'hiprand_normal_double',
  curand_normal2_double: 'hiprand_normal2_double',
  curand_log_normal_double: 'hiprand_log_normal_double',
  curand_log_normal2_double: 'hiprand_log_normal2_double',
  curand_poisson4: 'hiprand_poisson4',

  // Generator types
  curandGenerator_t: 'hiprandGenerator_t',
  curandGenerator_t_st: 'hiprandGenerator_t_st',
  curandCreateGenerator: 'hiprandCreateGenerator',
  curandCreateGeneratorHost: 'hiprandCreateGeneratorHost',
  curandDestroyGenerator: 'hiprandDestroyGenerator',
  curandGenerateUniform: 'hiprandGenerateUniform',
  curandGenerateUniformDouble: 'hiprandGenerateUniformDouble',
  curandGenerateNormal: 'hiprandGenerateNormal',
  curandGenerateNormalDouble: 'hiprandGenerateNormalDouble',
  curandGenerateLogNormal: 'hiprandGenerateLogNormal',
  curandGenerateLogNormalDouble: 'hiprandGenerateLogNormalDouble',
  curandGeneratePoisson: 'hiprandGeneratePoisson',
  curandGenerateSeeds: 'hiprandGenerateSeeds',
  curandSetStream: 'hiprandSetStream',
  curandSetSeed: 'hiprandSetSeed',
  curandGetVersion: 'hiprandGetVersion',
  curandStatus_t: 'hiprandStatus_t',
  CURAND_STATUS_SUCCESS: 'HIPRAND_STATUS_SUCCESS',
  CURAND_STATUS_VERSION_MISMATCH: 'HIPRAND_STATUS_VERSION_MISMATCH',
  CURAND_STATUS_NOT_INITIALIZED: 'HIPRAND_STATUS_NOT_INITIALIZED',
  CURAND_STATUS_ALLOCATION_FAILED: 'HIPRAND_STATUS_ALLOCATION_FAILED',
  CURAND_STATUS_TYPE_ERROR: 'HIPRAND_STATUS_TYPE_ERROR',
  CURAND_STATUS_OUT_OF_RANGE: 'HIPRAND_STATUS_OUT_OF_RANGE',
  CURAND_STATUS_LENGTH_NOT_MULTIPLE: 'HIPRAND_STATUS_LENGTH_NOT_MULTIPLE',
  CURAND_STATUS_DOUBLE_PRECISION_REQUIRED: 'HIPRAND_STATUS_DOUBLE_PRECISION_REQUIRED',
  CURAND_STATUS_LAUNCH_FAILURE: 'HIPRAND_STATUS_LAUNCH_FAILURE',
  CURAND_STATUS_PREEXISTING_FAILURE: 'HIPRAND_STATUS_PREEXISTING_FAILURE',
  CURAND_STATUS_INITIALIZATION_FAILED: 'HIPRAND_STATUS_INITIALIZATION_FAILED',
  CURAND_STATUS_ARCH_MISMATCH: 'HIPRAND_STATUS_ARCH_MISMATCH',
  CURAND_STATUS_INTERNAL_ERROR: 'HIPRAND_STATUS_INTERNAL_ERROR',
};

// ── CUBLAS → hipBLAS ──

export const CUBLAS_MAP: Record<string, string> = {
  // Headers
  'cublas_v2.h': 'hipblas/hipblas.h',
  'cublas_api.h': 'hipblas/hipblas.h',
  'cublas.h': 'hipblas/hipblas.h',

  // Types
  cublasHandle_t: 'hipblasHandle_t',
  cublasStatus_t: 'hipblasStatus_t',
  cublasStatus: 'hipblasStatus_t',
  cublasOperation_t: 'hipblasOperation_t',
  cublasFillMode_t: 'hipblasFillMode_t',
  cublasDiagType_t: 'hipblasDiagType_t',
  cublasSideMode_t: 'hipblasSideMode_t',
  cublasPointerMode_t: 'hipblasPointerMode_t',
  cublasAtomicsMode_t: 'hipblasAtomicsMode_t',
  cublasGemmAlgo_t: 'hipblasGemmAlgo_t',
  cublasMath_t: 'hipblasMath_t',

  // Status values
  CUBLAS_STATUS_SUCCESS: 'HIPBLAS_STATUS_SUCCESS',
  CUBLAS_STATUS_NOT_INITIALIZED: 'HIPBLAS_STATUS_NOT_INITIALIZED',
  CUBLAS_STATUS_ALLOC_FAILED: 'HIPBLAS_STATUS_ALLOC_FAILED',
  CUBLAS_STATUS_INVALID_VALUE: 'HIPBLAS_STATUS_INVALID_VALUE',
  CUBLAS_STATUS_ARCH_MISMATCH: 'HIPBLAS_STATUS_ARCH_MISMATCH',
  CUBLAS_STATUS_MAPPING_ERROR: 'HIPBLAS_STATUS_MAPPING_ERROR',
  CUBLAS_STATUS_EXECUTION_FAILED: 'HIPBLAS_STATUS_EXECUTION_FAILED',
  CUBLAS_STATUS_INTERNAL_ERROR: 'HIPBLAS_STATUS_INTERNAL_ERROR',
  CUBLAS_STATUS_NOT_SUPPORTED: 'HIPBLAS_STATUS_NOT_SUPPORTED',
  CUBLAS_STATUS_LICENSE_ERROR: 'HIPBLAS_STATUS_LICENSE_ERROR',

  // Operations — Level 1
  cublasCreate: 'hipblasCreate',
  cublasDestroy: 'hipblasDestroy',
  cublasSetStream: 'hipblasSetStream',
  cublasGetStream: 'hipblasGetStream',
  cublasSetPointerMode: 'hipblasSetPointerMode',
  cublasGetPointerMode: 'hipblasGetPointerMode',
  cublasSetVector: 'hipblasSetVector',
  cublasGetVector: 'hipblasGetVector',
  cublasSetMatrix: 'hipblasSetMatrix',
  cublasGetMatrix: 'hipblasGetMatrix',
  cublasSetVectorAsync: 'hipblasSetVectorAsync',
  cublasGetVectorAsync: 'hipblasGetVectorAsync',
  cublasSetMatrixAsync: 'hipblasSetMatrixAsync',
  cublasGetMatrixAsync: 'hipblasGetMatrixAsync',

  cublasIsamax: 'hipblasIsamax',
  cublasIdamax: 'hipblasIdamax',
  cublasIsamin: 'hipblasIsamin',
  cublasIdamin: 'hipblasIdamin',
  cublasSasum: 'hipblasSasum',
  cublasDasum: 'hipblasDasum',
  cublasSaxpy: 'hipblasSaxpy',
  cublasDaxpy: 'hipblasDaxpy',
  cublasScopy: 'hipblasScopy',
  cublasDcopy: 'hipblasDcopy',
  cublasSdot: 'hipblasSdot',
  cublasDdot: 'hipblasDdot',
  cublasSnrm2: 'hipblasSnrm2',
  cublasDnrm2: 'hipblasDnrm2',
  cublasSscal: 'hipblasSscal',
  cublasDscal: 'hipblasDscal',
  cublasSswap: 'hipblasSswap',
  cublasDswap: 'hipblasDswap',
  cublasSrot: 'hipblasSrot',
  cublasDrot: 'hipblasDrot',
  cublasSrotg: 'hipblasSrotg',
  cublasDrotg: 'hipblasDrotg',
  cublasSrotm: 'hipblasSrotm',
  cublasDrotm: 'hipblasDrotm',
  cublasSrotmg: 'hipblasSrotmg',
  cublasDrotmg: 'hipblasDrotmg',

  // Operations — Level 2
  cublasSgemv: 'hipblasSgemv',
  cublasDgemv: 'hipblasDgemv',
  cublasCgemv: 'hipblasCgemv',
  cublasZgemv: 'hipblasZgemv',
  cublasSger: 'hipblasSger',
  cublasDger: 'hipblasDger',
  cublasCgeru: 'hipblasCgeru',
  cublasCgerc: 'hipblasCgerc',
  cublasZgeru: 'hipblasZgeru',
  cublasZgerc: 'hipblasZgerc',
  cublasSsyr: 'hipblasSsyr',
  cublasDsyr: 'hipblasDsyr',
  cublasCsyr: 'hipblasCsyr',
  cublasZsyr: 'hipblasZsyr',
  cublasSspr: 'hipblasSspr',
  cublasDspr: 'hipblasDspr',
  cublasSsyr2: 'hipblasSsyr2',
  cublasDsyr2: 'hipblasDsyr2',
  cublasSspr2: 'hipblasSspr2',
  cublasDspr2: 'hipblasDspr2',
  cublasStbmv: 'hipblasStbmv',
  cublasDtbmv: 'hipblasDtbmv',
  cublasStbsv: 'hipblasStbsv',
  cublasDtbsv: 'hipblasDtbsv',
  cublasStpmv: 'hipblasStpmv',
  cublasDtpmv: 'hipblasDtpmv',
  cublasStpsv: 'hipblasStpsv',
  cublasDtpsv: 'hipblasDtpsv',
  cublasStrsv: 'hipblasStrsv',
  cublasDtrsv: 'hipblasDtrsv',
  cublasStrmv: 'hipblasStrmv',
  cublasDtrmv: 'hipblasDtrmv',
  cublasChemv: 'hipblasChemv',
  cublasZhemv: 'hipblasZhemv',
  cublasChbmv: 'hipblasChbmv',
  cublasZhbmv: 'hipblasZhbmv',
  cublasChpmv: 'hipblasChpmv',
  cublasZhpmv: 'hipblasZhpmv',
  cublasCgeru: 'hipblasCgeru',
  cublasCgerc: 'hipblasCgerc',
  cublasZgeru: 'hipblasZgeru',
  cublasZgerc: 'hipblasZgerc',
  cublasCher: 'hipblasCher',
  cublasZher: 'hipblasZher',
  cublasChpr: 'hipblasChpr',
  cublasZhpr: 'hipblasZhpr',
  cublasCher2: 'hipblasCher2',
  cublasZher2: 'hipblasZher2',
  cublasChpr2: 'hipblasChpr2',
  cublasZhpr2: 'hipblasZhpr2',
  cublasCtrsv: 'hipblasCtrsv',
  cublasZtrsv: 'hipblasZtrsv',
  cublasCtrmv: 'hipblasCtrmv',
  cublasZtrmv: 'hipblasZtrmv',
  cublasCtbmv: 'hipblasCtbmv',
  cublasZtbmv: 'hipblasZtbmv',
  cublasCtbsv: 'hipblasCtbsv',
  cublasZtbsv: 'hipblasZtbsv',
  cublasCtpmv: 'hipblasCtpmv',
  cublasZtpmv: 'hipblasZtpmv',
  cublasCtpsv: 'hipblasCtpsv',
  cublasZtpsv: 'hipblasZtpsv',

  // Operations — Level 3
  cublasSgemm: 'hipblasSgemm',
  cublasDgemm: 'hipblasDgemm',
  cublasCgemm: 'hipblasCgemm',
  cublasZgemm: 'hipblasZgemm',
  cublasHgemm: 'hipblasHgemm',
  cublasSgemmStridedBatched: 'hipblasSgemmStridedBatched',
  cublasDgemmStridedBatched: 'hipblasDgemmStridedBatched',
  cublasCgemmStridedBatched: 'hipblasCgemmStridedBatched',
  cublasZgemmStridedBatched: 'hipblasZgemmStridedBatched',
  cublasHgemmStridedBatched: 'hipblasHgemmStridedBatched',
  cublasSgemmBatched: 'hipblasSgemmBatched',
  cublasDgemmBatched: 'hipblasDgemmBatched',
  cublasCgemmBatched: 'hipblasCgemmBatched',
  cublasZgemmBatched: 'hipblasZgemmBatched',
  cublasStrsm: 'hipblasStrsm',
  cublasDtrsm: 'hipblasDtrsm',
  cublasCtrsm: 'hipblasCtrsm',
  cublasZtrsm: 'hipblasZtrsm',
  cublasStrsmBatched: 'hipblasStrsmBatched',
  cublasDtrsmBatched: 'hipblasDtrsmBatched',
  cublasCtrsmBatched: 'hipblasCtrsmBatched',
  cublasZtrsmBatched: 'hipblasZtrsmBatched',
  cublasSsyrk: 'hipblasSsyrk',
  cublasDsyrk: 'hipblasDsyrk',
  cublasCsyrk: 'hipblasCsyrk',
  cublasZsyrk: 'hipblasZsyrk',
  cublasSsyr2k: 'hipblasSsyr2k',
  cublasDsyr2k: 'hipblasDsyr2k',
  cublasCsyr2k: 'hipblasCsyr2k',
  cublasZsyr2k: 'hipblasZsyr2k',
  cublasSsyrkx: 'hipblasSsyrkx',
  cublasDsyrkx: 'hipblasDsyrkx',
  cublasCsyrkx: 'hipblasCsyrkx',
  cublasZsyrkx: 'hipblasZsyrkx',
  cublasCherk: 'hipblasCherk',
  cublasZherk: 'hipblasZherk',
  cublasCher2k: 'hipblasCher2k',
  cublasZher2k: 'hipblasZher2k',
  cublasCherkx: 'hipblasCherkx',
  cublasZherkx: 'hipblasZherkx',
  cublasSgeam: 'hipblasSgeam',
  cublasDgeam: 'hipblasDgeam',
  cublasCgeam: 'hipblasCgeam',
  cublasZgeam: 'hipblasZgeam',
  cublasSdgmm: 'hipblasSdgmm',
  cublasCdgmm: 'hipblasCdgmm',
  cublasZdgomm: 'hipblasZdgomm',
  cublasSgetrfBatched: 'hipblasSgetrfBatched',
  cublasDgetrfBatched: 'hipblasDgetrfBatched',
  cublasCgetrfBatched: 'hipblasCgetrfBatched',
  cublasZgetrfBatched: 'hipblasZgetrfBatched',
  cublasSgetriBatched: 'hipblasSgetriBatched',
  cublasDgetriBatched: 'hipblasDgetriBatched',
  cublasCgetriBatched: 'hipblasCgetriBatched',
  cublasZgetriBatched: 'hipblasZgetriBatched',
  cublasSmatinvBatched: 'hipblasSmatinvBatched',
  cublasDmatinvBatched: 'hipblasDmatinvBatched',
  cublasCmatinvBatched: 'hipblasCmatinvBatched',
  cublasZmatinvBatched: 'hipblasZmatinvBatched',

  // BLAS Extensions (cublasXt, cublasLt)
  cublasLtCreate: 'hipblasLtCreate',
  cublasLtDestroy: 'hipblasLtDestroy',
  cublasLtMatmul: 'hipblasLtMatmul',
  cublasLtMatmulDesc_t: 'hipblasLtMatmulDesc_t',
  cublasLtMatrixLayout_t: 'hipblasLtMatrixLayout_t',
  cublasLtMatrixLayoutCreate: 'hipblasLtMatrixLayoutCreate',
  cublasLtMatrixLayoutDestroy: 'hipblasLtMatrixLayoutDestroy',
  cublasLtMatmulPreference_t: 'hipblasLtMatmulPreference_t',
  cublasLtMatmulPreferenceCreate: 'hipblasLtMatmulPreferenceCreate',
  cublasLtMatmulPreferenceDestroy: 'hipblasLtMatmulPreferenceDestroy',
  cublasLtGetVersion: 'hipblasLtGetVersion',
};

// ── CUFFT → hipFFT ──

export const CUFFT_MAP: Record<string, string> = {
  // Headers
  'cufft.h': 'hipfft/hipfft.h',
  'cufftXt.h': 'hipfft/hipfftXt.h',

  // Types
  cufftHandle: 'hipfftHandle',
  cufftResult: 'hipfftResult',
  cufftResult_t: 'hipfftResult_t',
  cufftType: 'hipfftType',
  cufftType_t: 'hipfftType_t',
  cufftCompatibility: 'hipfftCompatibility',
  cufftBoxShape_t: 'hipfftBoxShape_t',

  // Result constants
  CUFFT_SUCCESS: 'HIPFFT_SUCCESS',
  CUFFT_INVALID_PLAN: 'HIPFFT_INVALID_PLAN',
  CUFFT_ALLOC_FAILED: 'HIPFFT_ALLOC_FAILED',
  CUFFT_INVALID_TYPE: 'HIPFFT_INVALID_TYPE',
  CUFFT_INVALID_VALUE: 'HIPFFT_INVALID_VALUE',
  CUFFT_INTERNAL_ERROR: 'HIPFFT_INTERNAL_ERROR',
  CUFFT_EXEC_FAILED: 'HIPFFT_EXEC_FAILED',
  CUFFT_SETUP_FAILED: 'HIPFFT_SETUP_FAILED',
  CUFFT_INVALID_SIZE: 'HIPFFT_INVALID_SIZE',
  CUFFT_UNALIGNED_DATA: 'HIPFFT_UNALIGNED_DATA',
  CUFFT_INCOMPLETE_PARAMETER_LIST: 'HIPFFT_INCOMPLETE_PARAMETER_LIST',
  CUFFT_INVALID_DEVICE: 'HIPFFT_INVALID_DEVICE',
  CUFFT_PARSE_ERROR: 'HIPFFT_PARSE_ERROR',
  CUFFT_NO_WORKSPACE: 'HIPFFT_NO_WORKSPACE',
  CUFFT_NOT_IMPLEMENTED: 'HIPFFT_NOT_IMPLEMENTED',
  CUFFT_LICENSE_ERROR: 'HIPFFT_LICENSE_ERROR',
  CUFFT_NOT_SUPPORTED: 'HIPFFT_NOT_SUPPORTED',

  // Type constants
  CUFFT_R2C: 'HIPFFT_R2C',
  CUFFT_C2R: 'HIPFFT_C2R',
  CUFFT_C2C: 'HIPFFT_C2C',
  CUFFT_D2Z: 'HIPFFT_D2Z',
  CUFFT_Z2D: 'HIPFFT_Z2D',
  CUFFT_Z2Z: 'HIPFFT_Z2Z',

  // Functions
  cufftPlan1d: 'hipfftPlan1d',
  cufftPlan2d: 'hipfftPlan2d',
  cufftPlan3d: 'hipfftPlan3d',
  cufftPlanMany: 'hipfftPlanMany',
  cufftMakePlan1d: 'hipfftMakePlan1d',
  cufftMakePlan2d: 'hipfftMakePlan2d',
  cufftMakePlan3d: 'hipfftMakePlan3d',
  cufftMakePlanMany: 'hipfftMakePlanMany',
  cufftMakePlanMany64: 'hipfftMakePlanMany64',
  cufftGetSizeMany64: 'hipfftGetSizeMany64',
  cufftEstimate1d: 'hipfftEstimate1d',
  cufftEstimate2d: 'hipfftEstimate2d',
  cufftEstimate3d: 'hipfftEstimate3d',
  cufftEstimateMany: 'hipfftEstimateMany',
  cufftCreate: 'hipfftCreate',
  cufftDestroy: 'hipfftDestroy',
  cufftGetVersion: 'hipfftGetVersion',
  cufftGetProperty: 'hipfftGetProperty',
  cufftSetStream: 'hipfftSetStream',
  cufftSetWorkArea: 'hipfftSetWorkArea',
  cufftSetAutoAllocation: 'hipfftSetAutoAllocation',
  cufftExecC2C: 'hipfftExecC2C',
  cufftExecR2C: 'hipfftExecR2C',
  cufftExecC2R: 'hipfftExecC2R',
  cufftExecZ2Z: 'hipfftExecZ2Z',
  cufftExecD2Z: 'hipfftExecD2Z',
  cufftExecZ2D: 'hipfftExecZ2D',
  cufftXtSetGPUs: 'hipfftXtSetGPUs',
  cufftXtMalloc: 'hipfftXtMalloc',
  cufftXtFree: 'hipfftXtFree',
  cufftXtSetWorkArea: 'hipfftXtSetWorkArea',
  cufftXtExecDescriptorC2C: 'hipfftXtExecDescriptorC2C',
  cufftXtExecDescriptorR2C: 'hipfftXtExecDescriptorR2C',
  cufftXtExecDescriptorC2R: 'hipfftXtExecDescriptorC2R',
  cufftXtExecDescriptorZ2Z: 'hipfftXtExecDescriptorZ2Z',
  cufftXtExecDescriptorD2Z: 'hipfftXtExecDescriptorD2Z',
  cufftXtExecDescriptorZ2D: 'hipfftXtExecDescriptorZ2D',
  cufftXtSetCallback: 'hipfftXtSetCallback',
  cufftXtClearCallback: 'hipfftXtClearCallback',
  cufftXtSetDistLayout: 'hipfftXtSetDistLayout',
};

// ── CUSPARSE → hipSPARSE ──

export const CUSPARSE_MAP: Record<string, string> = {
  // Headers
  'cusparse.h': 'hipsparse/hipsparse.h',

  // Types
  cusparseHandle_t: 'hipsparseHandle_t',
  cusparseStatus_t: 'hipsparseStatus_t',
  cusparsePointerMode_t: 'hipsparsePointerMode_t',
  cusparseAction_t: 'hipsparseAction_t',
  cusparseMatrixType_t: 'hipsparseMatrixType_t',
  cusparseFillMode_t: 'hipsparseFillMode_t',
  cusparseDiagType_t: 'hipsparseDiagType_t',
  cusparseIndexBase_t: 'hipsparseIndexBase_t',
  cusparseOperation_t: 'hipsparseOperation_t',
  cusparseDirection_t: 'hipsparseDirection_t',
  cusparseSolvePolicy_t: 'hipsparseSolvePolicy_t',
  cusparseColorInfo_t: 'hipsparseColorInfo_t',
  cusparseMatDescr_t: 'hipsparseMatDescr_t',
  cusparseSpMatDescr_t: 'hipsparseSpMatDescr_t',
  cusparseDnMatDescr_t: 'hipsparseDnMatDescr_t',
  cusparseDnVecDescr_t: 'hipsparseDnVecDescr_t',
  cusparseSpVecDescr_t: 'hipsparseSpVecDescr_t',
  cusparseSpSVDescr_t: 'hipsparseSpSVDescr_t',
  cusparseSpSMDescr_t: 'hipsparseSpSMDescr_t',
  cusparseIndexType_t: 'hipsparseIndexType_t',
  cusparseOrder_t: 'hipsparseOrder_t',

  // Status values
  CUSPARSE_STATUS_SUCCESS: 'HIPSPARSE_STATUS_SUCCESS',
  CUSPARSE_STATUS_NOT_INITIALIZED: 'HIPSPARSE_STATUS_NOT_INITIALIZED',
  CUSPARSE_STATUS_ALLOC_FAILED: 'HIPSPARSE_STATUS_ALLOC_FAILED',
  CUSPARSE_STATUS_INVALID_VALUE: 'HIPSPARSE_STATUS_INVALID_VALUE',
  CUSPARSE_STATUS_ARCH_MISMATCH: 'HIPSPARSE_STATUS_ARCH_MISMATCH',
  CUSPARSE_STATUS_MAPPING_ERROR: 'HIPSPARSE_STATUS_MAPPING_ERROR',
  CUSPARSE_STATUS_EXECUTION_FAILED: 'HIPSPARSE_STATUS_EXECUTION_FAILED',
  CUSPARSE_STATUS_INTERNAL_ERROR: 'HIPSPARSE_STATUS_INTERNAL_ERROR',
  CUSPARSE_STATUS_MATRIX_TYPE_NOT_SUPPORTED: 'HIPSPARSE_STATUS_MATRIX_TYPE_NOT_SUPPORTED',
  CUSPARSE_STATUS_ZERO_PIVOT: 'HIPSPARSE_STATUS_ZERO_PIVOT',

  // Functions
  cusparseCreate: 'hipsparseCreate',
  cusparseDestroy: 'hipsparseDestroy',
  cusparseSetStream: 'hipsparseSetStream',
  cusparseGetStream: 'hipsparseGetStream',
  cusparseSetPointerMode: 'hipsparseSetPointerMode',
  cusparseGetPointerMode: 'hipsparseGetPointerMode',
  cusparseGetVersion: 'hipsparseGetVersion',

  // Level 1
  cusparseSaxpyi: 'hipsparseSaxpyi',
  cusparseDaxpyi: 'hipsparseDaxpyi',
  cusparseCaxpyi: 'hipsparseCaxpyi',
  cusparseZaxpyi: 'hipsparseZaxpyi',
  cusparseSdoti: 'hipsparseSdoti',
  cusparseDdoti: 'hipsparseDdoti',
  cusparseCdoti: 'hipsparseCdoti',
  cusparseZdoti: 'hipsparseZdoti',
  cusparseSgthr: 'hipsparseSgthr',
  cusparseDgthr: 'hipsparseDgthr',
  cusparseCgthr: 'hipsparseCgthr',
  cusparseZgthr: 'hipsparseZgthr',
  cusparseSgthrz: 'hipsparseSgthrz',
  cusparseDgthrz: 'hipsparseDgthrz',
  cusparseCgthrz: 'hipsparseCgthrz',
  cusparseZgthrz: 'hipsparseZgthrz',
  cusparseSroti: 'hipsparseSroti',
  cusparseDroti: 'hipsparseDroti',
  cusparseSscal: 'hipsparseSscal',
  cusparseDscal: 'hipsparseDscal',

  // Level 2
  cusparseScsrmv: 'hipsparseScsrmv',
  cusparseDcsrmv: 'hipsparseDcsrmv',
  cusparseCcsrmv: 'hipsparseCcsrmv',
  cusparseZcsrmv: 'hipsparseZcsrmv',
  cusparseSbsrmv: 'hipsparseSbsrmv',
  cusparseDbsrmv: 'hipsparseDbsrmv',
  cusparseScsrsv: 'hipsparseScsrsv',
  cusparseDcsrsv: 'hipsparseDcsrsv',
  cusparseCcsrsv: 'hipsparseCcsrsv',
  cusparseZcsrsv: 'hipsparseZcsrsv',
  cusparseSgemvi: 'hipsparseSgemvi',
  cusparseDgemvi: 'hipsparseDgemvi',
  cusparseCgemvi: 'hipsparseCgemvi',
  cusparseZgemvi: 'hipsparseZgemvi',

  // Level 3
  cusparseScsrmm: 'hipsparseScsrmm',
  cusparseDcsrmm: 'hipsparseDcsrmm',
  cusparseCcsrmm: 'hipsparseCcsrmm',
  cusparseZcsrmm: 'hipsparseZcsrmm',
  cusparseScsrmm2: 'hipsparseScsrmm2',
  cusparseDcsrmm2: 'hipsparseDcsrmm2',
  cusparseCcsrmm2: 'hipsparseCcsrmm2',
  cusparseZcsrmm2: 'hipsparseZcsrmm2',
  cusparseSgemmi: 'hipsparseSgemmi',
  cusparseDgemmi: 'hipsparseDgemmi',

  // Generic API
  cusparseSpMV: 'hipsparseSpMV',
  cusparseSpMV_bufferSize: 'hipsparseSpMV_bufferSize',
  cusparseSpMM: 'hipsparseSpMM',
  cusparseSpMM_bufferSize: 'hipsparseSpMM_bufferSize',
  cusparseSpSV: 'hipsparseSpSV',
  cusparseSpSV_bufferSize: 'hipsparseSpSV_bufferSize',
  cusparseSpSM: 'hipsparseSpSM',
  cusparseSpSM_bufferSize: 'hipsparseSpSM_bufferSize',
  cusparseSDDMM: 'hipsparseSDDMM',
  cusparseSDDMM_bufferSize: 'hipsparseSDDMM_bufferSize',
  cusparseSpGEMM: 'hipsparseSpGEMM',
  cusparseSpGEMM_workEstimation: 'hipsparseSpGEMM_workEstimation',
  cusparseSpGEMM_compute: 'hipsparseSpGEMM_compute',
  cusparseSpGEMM_copy: 'hipsparseSpGEMM_copy',

  // Preconditioners
  cusparseScsric0: 'hipsparseScsric0',
  cusparseDcsric0: 'hipsparseDcsric0',
  cusparseCcsric0: 'hipsparseCcsric0',
  cusparseZcsric0: 'hipsparseZcsric0',
  cusparseScsrilu0: 'hipsparseScsrilu0',
  cusparseDcsrilu0: 'hipsparseDcsrilu0',
  cusparseCcsrilu0: 'hipsparseCcsrilu0',
  cusparseZcsrilu0: 'hipsparseZcsrilu0',

  // Conversion
  cusparseScsr2csc: 'hipsparseScsr2csc',
  cusparseDcsr2csc: 'hipsparseDcsr2csc',
  cusparseCcsr2csc: 'hipsparseCcsr2csc',
  cusparseZcsr2csc: 'hipsparseZcsr2csc',
  cusparseScsr2dense: 'hipsparseScsr2dense',
  cusparseDcsr2dense: 'hipsparseDcsr2dense',
  cusparseCcsr2dense: 'hipsparseCcsr2dense',
  cusparseZcsr2dense: 'hipsparseZcsr2dense',
  cusparseSdense2csr: 'hipsparseSdense2csr',
  cusparseDdense2csr: 'hipsparseDdense2csr',
  cusparseCdense2csr: 'hipsparseCdense2csr',
  cusparseZdense2csr: 'hipsparseZdense2csr',
  cusparseSnnz: 'hipsparseSnnz',
  cusparseDnnz: 'hipsparseDnnz',
  cusparseCnnz: 'hipsparseCnnz',
  cusparseZnnz: 'hipsparseZnnz',

  // Create / destroy descriptor
  cusparseCreateMatDescr: 'hipsparseCreateMatDescr',
  cusparseDestroyMatDescr: 'hipsparseDestroyMatDescr',
  cusparseSetMatType: 'hipsparseSetMatType',
  cusparseGetMatType: 'hipsparseGetMatType',
  cusparseSetMatFillMode: 'hipsparseSetMatFillMode',
  cusparseGetMatFillMode: 'hipsparseGetMatFillMode',
  cusparseSetMatDiagType: 'hipsparseSetMatDiagType',
  cusparseGetMatDiagType: 'hipsparseGetMatDiagType',
  cusparseSetMatIndexBase: 'hipsparseSetMatIndexBase',
  cusparseGetMatIndexBase: 'hipsparseGetMatIndexBase',
};

// ── CUSOLVER → hipSOLVER ──

export const CUSOLVER_MAP: Record<string, string> = {
  // Headers
  'cusolverDn.h': 'hipsolver/hipsolver.h',
  'cusolverSp.h': 'hipsolver/hipsolver.h',
  'cusolverRf.h': 'hipsolver/hipsolver.h',

  // Types
  cusolverDnHandle_t: 'hipsolverDnHandle_t',
  cusolverSpHandle_t: 'hipsolverSpHandle_t',
  cusolverRfHandle_t: 'hipsolverRfHandle_t',
  cusolverStatus_t: 'hipsolverStatus_t',

  // Status values
  CUSOLVER_STATUS_SUCCESS: 'HIPSOLVER_STATUS_SUCCESS',
  CUSOLVER_STATUS_NOT_INITIALIZED: 'HIPSOLVER_STATUS_NOT_INITIALIZED',
  CUSOLVER_STATUS_ALLOC_FAILED: 'HIPSOLVER_STATUS_ALLOC_FAILED',
  CUSOLVER_STATUS_INVALID_VALUE: 'HIPSOLVER_STATUS_INVALID_VALUE',
  CUSOLVER_STATUS_ARCH_MISMATCH: 'HIPSOLVER_STATUS_ARCH_MISMATCH',
  CUSOLVER_STATUS_MAPPING_ERROR: 'HIPSOLVER_STATUS_MAPPING_ERROR',
  CUSOLVER_STATUS_EXECUTION_FAILED: 'HIPSOLVER_STATUS_EXECUTION_FAILED',
  CUSOLVER_STATUS_INTERNAL_ERROR: 'HIPSOLVER_STATUS_INTERNAL_ERROR',
  CUSOLVER_STATUS_MATRIX_TYPE_NOT_SUPPORTED: 'HIPSOLVER_STATUS_MATRIX_TYPE_NOT_SUPPORTED',
  CUSOLVER_STATUS_NOT_SUPPORTED: 'HIPSOLVER_STATUS_NOT_SUPPORTED',
  CUSOLVER_STATUS_ZERO_PIVOT: 'HIPSOLVER_STATUS_ZERO_PIVOT',
  CUSOLVER_STATUS_INVALID_LICENSE: 'HIPSOLVER_STATUS_INVALID_LICENSE',

  // Functions — dense
  cusolverDnCreate: 'hipsolverDnCreate',
  cusolverDnDestroy: 'hipsolverDnDestroy',
  cusolverDnSetStream: 'hipsolverDnSetStream',
  cusolverDnGetStream: 'hipsolverDnGetStream',
  cusolverDnSpotrf_bufferSize: 'hipsolverDnSpotrf_bufferSize',
  cusolverDnDpotrf_bufferSize: 'hipsolverDnDpotrf_bufferSize',
  cusolverDnCpotrf_bufferSize: 'hipsolverDnCpotrf_bufferSize',
  cusolverDnZpotrf_bufferSize: 'hipsolverDnZpotrf_bufferSize',
  cusolverDnSpotrf: 'hipsolverDnSpotrf',
  cusolverDnDpotrf: 'hipsolverDnDpotrf',
  cusolverDnCpotrf: 'hipsolverDnCpotrf',
  cusolverDnZpotrf: 'hipsolverDnZpotrf',
  cusolverDnSpotrs: 'hipsolverDnSpotrs',
  cusolverDnDpotrs: 'hipsolverDnDpotrs',
  cusolverDnCpotrs: 'hipsolverDnCpotrs',
  cusolverDnZpotrs: 'hipsolverDnZpotrs',
  cusolverDnSgeqrf: 'hipsolverDnSgeqrf',
  cusolverDnDgeqrf: 'hipsolverDnDgeqrf',
  cusolverDnCgeqrf: 'hipsolverDnCgeqrf',
  cusolverDnZgeqrf: 'hipsolverDnZgeqrf',
  cusolverDnSorgqr: 'hipsolverDnSorgqr',
  cusolverDnDorgqr: 'hipsolverDnDorgqr',
  cusolverDnSormqr: 'hipsolverDnSormqr',
  cusolverDnDormqr: 'hipsolverDnDormqr',
  cusolverDnCungqr: 'hipsolverDnCungqr',
  cusolverDnZungqr: 'hipsolverDnZungqr',
  cusolverDnCunmqr: 'hipsolverDnCunmqr',
  cusolverDnZunmqr: 'hipsolverDnZunmqr',
  cusolverDnSsyevd: 'hipsolverDnSsyevd',
  cusolverDnDsyevd: 'hipsolverDnDsyevd',
  cusolverDnCheevd: 'hipsolverDnCheevd',
  cusolverDnZheevd: 'hipsolverDnZheevd',
  cusolverDnSsyevdx: 'hipsolverDnSsyevdx',
  cusolverDnDsyevdx: 'hipsolverDnDsyevdx',
  cusolverDnCheevdx: 'hipsolverDnCheevdx',
  cusolverDnZheevdx: 'hipsolverDnZheevdx',
  cusolverDnSgesvd: 'hipsolverDnSgesvd',
  cusolverDnDgesvd: 'hipsolverDnDgesvd',
  cusolverDnCgesvd: 'hipsolverDnCgesvd',
  cusolverDnZgesvd: 'hipsolverDnZgesvd',
  cusolverDnSgesvdj: 'hipsolverDnSgesvdj',
  cusolverDnDgesvdj: 'hipsolverDnDgesvdj',
  cusolverDnCgesvdj: 'hipsolverDnCgesvdj',
  cusolverDnZgesvdj: 'hipsolverDnZgesvdj',
  cusolverDnSgetrf: 'hipsolverDnSgetrf',
  cusolverDnDgetrf: 'hipsolverDnDgetrf',
  cusolverDnCgetrf: 'hipsolverDnCgetrf',
  cusolverDnZgetrf: 'hipsolverDnZgetrf',
  cusolverDnSgetrs: 'hipsolverDnSgetrs',
  cusolverDnDgetrs: 'hipsolverDnDgetrs',
  cusolverDnCgetrs: 'hipsolverDnCgetrs',
  cusolverDnZgetrs: 'hipsolverDnZgetrs',
  cusolverDnSsytrf: 'hipsolverDnSsytrf',
  cusolverDnDsytrf: 'hipsolverDnDsytrf',
  cusolverDnCsytrf: 'hipsolverDnCsytrf',
  cusolverDnZsytrf: 'hipsolverDnZsytrf',

  // Functions — sparse
  cusolverSpCreate: 'hipsolverSpCreate',
  cusolverSpDestroy: 'hipsolverSpDestroy',
  cusolverSpSetStream: 'hipsolverSpSetStream',
  cusolverSpScsrlsvqr: 'hipsolverSpScsrlsvqr',
  cusolverSpDcsrlsvqr: 'hipsolverSpDcsrlsvqr',
  cusolverSpCcsrlsvqr: 'hipsolverSpCcsrlsvqr',
  cusolverSpZcsrlsvqr: 'hipsolverSpZcsrlsvqr',
  cusolverSpScsrlsvchol: 'hipsolverSpScsrlsvchol',
  cusolverSpDcsrlsvchol: 'hipsolverSpDcsrlsvchol',
  cusolverSpCcsrlsvchol: 'hipsolverSpCcsrlsvchol',
  cusolverSpZcsrlsvchol: 'hipsolverSpZcsrlsvchol',
  cusolverSpScsreigvsi: 'hipsolverSpScsreigvsi',
  cusolverSpDcsreigvsi: 'hipsolverSpDcsreigvsi',
};

// ── CUDNN → MIOpen ──

export const CUDNN_MAP: Record<string, string> = {
  // Headers
  'cudnn.h': 'miopen/miopen.h',
  'cudnn_v8.h': 'miopen/miopen.h',
  'cudnn_ops_infer.h': 'miopen/miopen.h',
  'cudnn_ops_train.h': 'miopen/miopen.h',
  'cudnn_adv_infer.h': 'miopen/miopen.h',
  'cudnn_adv_train.h': 'miopen/miopen.h',
  'cudnn_cnn_infer.h': 'miopen/miopen.h',
  'cudnn_cnn_train.h': 'miopen/miopen.h',

  // Types
  cudnnHandle_t: 'miopenHandle_t',
  cudnnStatus_t: 'miopenStatus_t',
  cudnnTensorDescriptor_t: 'miopenTensorDescriptor_t',
  cudnnFilterDescriptor_t: 'miopenTensorDescriptor_t',
  cudnnConvolutionDescriptor_t: 'miopenConvolutionDescriptor_t',
  cudnnPoolingDescriptor_t: 'miopenPoolingDescriptor_t',
  cudnnActivationDescriptor_t: 'miopenActivationDescriptor_t',
  cudnnLRNDescriptor_t: 'miopenLRNDescriptor_t',
  cudnnBatchNormMode_t: 'miopenBatchNormMode_t',
  cudnnRNNDescriptor_t: 'miopenRNNDescriptor_t',
  cudnnDataType_t: 'miopenDataType_t',
  cudnnTensorFormat_t: 'miopenTensorFormat_t',
  cudnnConvolutionMode_t: 'miopenConvolutionMode_t',
  cudnnActivationMode_t: 'miopenActivationMode_t',
  cudnnPoolingMode_t: 'miopenPoolingMode_t',
  cudnnNanPropagation_t: 'miopenNanPropagation_t',
  cudnnReduceTensorOp_t: 'miopenReduceTensorOp_t',
  cudnnReduceTensorDescriptor_t: 'miopenReduceTensorDescriptor_t',
  cudnnOpTensorDescriptor_t: 'miopenOpTensorDescriptor_t',
  cudnnFusedOpsConstParamPack_t: 'miopenFusedOpsConstParamPack_t',
  cudnnFusedOpsVariantParamPack_t: 'miopenFusedOpsVariantParamPack_t',
  cudnnFusedOpsPlan_t: 'miopenFusedOpsPlan_t',
  cudnnAlgorithm_t: 'miopenAlgorithm_t',
  cudnnConvolutionFwdAlgo_t: 'miopenConvolutionFwdAlgo_t',
  cudnnConvolutionBwdDataAlgo_t: 'miopenConvolutionBwdDataAlgo_t',
  cudnnConvolutionBwdFilterAlgo_t: 'miopenConvolutionBwdFilterAlgo_t',

  // Status values
  CUDNN_STATUS_SUCCESS: 'MIOPEN_STATUS_SUCCESS',
  CUDNN_STATUS_NOT_INITIALIZED: 'MIOPEN_STATUS_NOT_INITIALIZED',
  CUDNN_STATUS_ALLOC_FAILED: 'MIOPEN_STATUS_ALLOC_FAILED',
  CUDNN_STATUS_BAD_PARAM: 'MIOPEN_STATUS_BAD_PARAM',
  CUDNN_STATUS_INTERNAL_ERROR: 'MIOPEN_STATUS_INTERNAL_ERROR',
  CUDNN_STATUS_INVALID_VALUE: 'MIOPEN_STATUS_INVALID_VALUE',
  CUDNN_STATUS_ARCH_MISMATCH: 'MIOPEN_STATUS_ARCH_MISMATCH',
  CUDNN_STATUS_MAPPING_ERROR: 'MIOPEN_STATUS_MAPPING_ERROR',
  CUDNN_STATUS_EXECUTION_FAILED: 'MIOPEN_STATUS_EXECUTION_FAILED',
  CUDNN_STATUS_NOT_SUPPORTED: 'MIOPEN_STATUS_NOT_SUPPORTED',
  CUDNN_STATUS_LICENSE_ERROR: 'MIOPEN_STATUS_LICENSE_ERROR',
  CUDNN_STATUS_RUNTIME_PREREQUISITE_MISSING: 'MIOPEN_STATUS_RUNTIME_PREREQUISITE_MISSING',
  CUDNN_STATUS_RUNTIME_IN_PROGRESS: 'MIOPEN_STATUS_RUNTIME_IN_PROGRESS',
  CUDNN_STATUS_RUNTIME_FP_OVERFLOW: 'MIOPEN_STATUS_RUNTIME_FP_OVERFLOW',

  // Functions — setup & teardown
  cudnnCreate: 'miopenCreate',
  cudnnDestroy: 'miopenDestroy',
  cudnnSetStream: 'miopenSetStream',
  cudnnGetStream: 'miopenGetStream',
  cudnnGetVersion: 'miopenGetVersion',
  cudnnGetCudartVersion: 'miopenGetCudartVersion',

  // Tensor ops
  cudnnCreateTensorDescriptor: 'miopenCreateTensorDescriptor',
  cudnnDestroyTensorDescriptor: 'miopenDestroyTensorDescriptor',
  cudnnSetTensor4dDescriptor: 'miopenSetTensorDescriptor',
  cudnnSetTensorNdDescriptor: 'miopenSetTensorDescriptor',
  cudnnGetTensorNdDescriptor: 'miopenGetTensorDescriptor',
  cudnnSetTensor4dDescriptorEx: 'miopenSetTensorDescriptor',
  cudnnGetTensor4dDescriptor: 'miopenGetTensorDescriptor',
  cudnnTransformTensor: 'miopenTransformTensor',
  cudnnAddTensor: 'miopenAddTensor',
  cudnnOpTensor: 'miopenOpTensor',

  // Filter ops
  cudnnCreateFilterDescriptor: 'miopenCreateTensorDescriptor',
  cudnnDestroyFilterDescriptor: 'miopenDestroyTensorDescriptor',
  cudnnSetFilter4dDescriptor: 'miopenSetTensorDescriptor',
  cudnnSetFilterNdDescriptor: 'miopenSetTensorDescriptor',
  cudnnGetFilterNdDescriptor: 'miopenGetTensorDescriptor',

  // Convolution
  cudnnCreateConvolutionDescriptor: 'miopenCreateConvolutionDescriptor',
  cudnnDestroyConvolutionDescriptor: 'miopenDestroyConvolutionDescriptor',
  cudnnSetConvolution2dDescriptor: 'miopenSetConvolutionDescriptor',
  cudnnSetConvolutionNdDescriptor: 'miopenSetConvolutionDescriptor',
  cudnnGetConvolution2dForwardOutputDim: 'miopenGetConvolutionForwardOutputDim',
  cudnnGetConvolutionForwardAlgorithm: 'miopenGetConvolutionForwardAlgorithm',
  cudnnGetConvolutionForwardAlgorithm_v7: 'miopenGetConvolutionForwardAlgorithm',
  cudnnGetConvolutionBackwardDataAlgorithm: 'miopenGetConvolutionBackwardDataAlgorithm',
  cudnnGetConvolutionBackwardFilterAlgorithm: 'miopenGetConvolutionBackwardFilterAlgorithm',
  cudnnFindConvolutionForwardAlgorithm: 'miopenFindConvolutionForwardAlgorithm',
  cudnnFindConvolutionBackwardDataAlgorithm: 'miopenFindConvolutionBackwardDataAlgorithm',
  cudnnFindConvolutionBackwardFilterAlgorithm: 'miopenFindConvolutionBackwardFilterAlgorithm',
  cudnnConvolutionForward: 'miopenConvolutionForward',
  cudnnConvolutionBackwardData: 'miopenConvolutionBackwardData',
  cudnnConvolutionBackwardFilter: 'miopenConvolutionBackwardFilter',
  cudnnConvolutionBiasActivationForward: 'miopenConvolutionBiasActivationForward',

  // Activation
  cudnnCreateActivationDescriptor: 'miopenCreateActivationDescriptor',
  cudnnDestroyActivationDescriptor: 'miopenDestroyActivationDescriptor',
  cudnnSetActivationDescriptor: 'miopenSetActivationDescriptor',
  cudnnGetActivationDescriptor: 'miopenGetActivationDescriptor',
  cudnnActivationForward: 'miopenActivationForward',
  cudnnActivationBackward: 'miopenActivationBackward',

  // Pooling
  cudnnCreatePoolingDescriptor: 'miopenCreatePoolingDescriptor',
  cudnnDestroyPoolingDescriptor: 'miopenDestroyPoolingDescriptor',
  cudnnSetPooling2dDescriptor: 'miopenSetPoolingDescriptor',
  cudnnSetPoolingNdDescriptor: 'miopenSetPoolingDescriptor',
  cudnnGetPooling2dForwardOutputDim: 'miopenGetPoolingForwardOutputDim',
  cudnnPoolingForward: 'miopenPoolingForward',
  cudnnPoolingBackward: 'miopenPoolingBackward',

  // LRN
  cudnnCreateLRNDescriptor: 'miopenCreateLRNDescriptor',
  cudnnDestroyLRNDescriptor: 'miopenDestroyLRNDescriptor',
  cudnnSetLRNDescriptor: 'miopenSetLRNDescriptor',
  cudnnLRNCrossChannelForward: 'miopenLRNForward',
  cudnnLRNCrossChannelBackward: 'miopenLRNBackward',

  // Batch norm
  cudnnBatchNormalizationForwardTraining: 'miopenBatchNormalizationForwardTraining',
  cudnnBatchNormalizationForwardInference: 'miopenBatchNormalizationForwardInference',
  cudnnBatchNormalizationBackward: 'miopenBatchNormalizationBackward',

  // Softmax
  cudnnSoftmaxForward: 'miopenSoftmaxForward',
  cudnnSoftmaxBackward: 'miopenSoftmaxBackward',

  // Reduction
  cudnnReduceTensor: 'miopenReduceTensor',
  cudnnCreateReduceTensorDescriptor: 'miopenCreateReduceTensorDescriptor',
  cudnnDestroyReduceTensorDescriptor: 'miopenDestroyReduceTensorDescriptor',
  cudnnSetReduceTensorDescriptor: 'miopenSetReduceTensorDescriptor',

  // RNN
  cudnnCreateRNNDescriptor: 'miopenCreateRNNDescriptor',
  cudnnDestroyRNNDescriptor: 'miopenDestroyRNNDescriptor',
  cudnnSetRNNDescriptor_v6: 'miopenSetRNNDescriptor',
  cudnnGetRNNWorkspaceSize: 'miopenGetRNNWorkspaceSize',
  cudnnGetRNNTrainingReserveSize: 'miopenGetRNNTrainingReserveSize',
  cudnnRNNForwardTraining: 'miopenRNNForward',
  cudnnRNNForwardInference: 'miopenRNNForwardInference',
  cudnnRNNBackwardData: 'miopenRNNBackwardData',
  cudnnRNNBackwardWeights: 'miopenRNNBackwardWeights',
  cudnnSetRNNBiasMode: 'miopenSetRNNBiasMode',

  // Dropout
  cudnnCreateDropoutDescriptor: 'miopenCreateDropoutDescriptor',
  cudnnDestroyDropoutDescriptor: 'miopenDestroyDropoutDescriptor',
  cudnnSetDropoutDescriptor: 'miopenSetDropoutDescriptor',
  cudnnDropoutForward: 'miopenDropoutForward',
  cudnnDropoutBackward: 'miopenDropoutBackward',

  // Data type constants
  CUDNN_DATA_FLOAT: 'MIOPEN_DATA_FLOAT',
  CUDNN_DATA_DOUBLE: 'MIOPEN_DATA_DOUBLE',
  CUDNN_DATA_HALF: 'MIOPEN_DATA_HALF',
  CUDNN_DATA_INT8: 'MIOPEN_DATA_INT8',
  CUDNN_DATA_INT32: 'MIOPEN_DATA_INT32',
  CUDNN_DATA_INT64: 'MIOPEN_DATA_INT64',
  CUDNN_DATA_UINT8: 'MIOPEN_DATA_UINT8',

  // Tensor format constants
  CUDNN_TENSOR_NCHW: 'MIOPEN_TENSOR_NCHW',
  CUDNN_TENSOR_NHWC: 'MIOPEN_TENSOR_NHWC',

  // Convolution mode constants
  CUDNN_CONVOLUTION: 'MIOPEN_CONVOLUTION',
  CUDNN_CROSS_CORRELATION: 'MIOPEN_CROSS_CORRELATION',

  // Activation constants
  CUDNN_ACTIVATION_SIGMOID: 'MIOPEN_ACTIVATION_SIGMOID',
  CUDNN_ACTIVATION_RELU: 'MIOPEN_ACTIVATION_RELU',
  CUDNN_ACTIVATION_TANH: 'MIOPEN_ACTIVATION_TANH',
  CUDNN_ACTIVATION_CLIPPED_RELU: 'MIOPEN_ACTIVATION_CLIPPED_RELU',
  CUDNN_ACTIVATION_ELU: 'MIOPEN_ACTIVATION_ELU',
  CUDNN_ACTIVATION_IDENTITY: 'MIOPEN_ACTIVATION_IDENTITY',

  // Pooling constants
  CUDNN_POOLING_MAX: 'MIOPEN_POOLING_MAX',
  CUDNN_POOLING_AVERAGE_COUNT_INCLUDE_PADDING: 'MIOPEN_POOLING_AVERAGE_COUNT_INCLUDE_PADDING',
  CUDNN_POOLING_AVERAGE_COUNT_EXCLUDE_PADDING: 'MIOPEN_POOLING_AVERAGE_COUNT_EXCLUDE_PADDING',

  // Batch norm modes
  CUDNN_BATCHNORM_PER_ACTIVATION: 'MIOPEN_BATCHNORM_PER_ACTIVATION',
  CUDNN_BATCHNORM_SPATIAL: 'MIOPEN_BATCHNORM_SPATIAL',
};

// ── CUTENSOR → hipTENSOR ──

export const CUTENSOR_MAP: Record<string, string> = {
  // Headers
  'cutensor.h': 'hiptensor/hiptensor.h',

  // Types
  cutensorHandle_t: 'hiptensorHandle_t',
  cutensorStatus_t: 'hiptensorStatus_t',
  cutensorTensorDescriptor_t: 'hiptensorTensorDescriptor_t',
  cutensorContractionDescriptor_t: 'hiptensorContractionDescriptor_t',
  cutensorContractionPlan_t: 'hiptensorContractionPlan_t',
  cutensorContractionFind_t: 'hiptensorContractionFind_t',
  cutensorAlgo_t: 'hiptensorAlgo_t',
  cutensorWorksizePreference_t: 'hiptensorWorksizePreference_t',
  cutensorJitMode_t: 'hiptensorJitMode_t',

  // Status
  CUTENSOR_STATUS_SUCCESS: 'HIPTENSOR_STATUS_SUCCESS',
  CUTENSOR_STATUS_NOT_INITIALIZED: 'HIPTENSOR_STATUS_NOT_INITIALIZED',
  CUTENSOR_STATUS_ALLOC_FAILED: 'HIPTENSOR_STATUS_ALLOC_FAILED',
  CUTENSOR_STATUS_INVALID_VALUE: 'HIPTENSOR_STATUS_INVALID_VALUE',
  CUTENSOR_STATUS_ARCH_MISMATCH: 'HIPTENSOR_STATUS_ARCH_MISMATCH',
  CUTENSOR_STATUS_EXECUTION_FAILED: 'HIPTENSOR_STATUS_EXECUTION_FAILED',
  CUTENSOR_STATUS_INTERNAL_ERROR: 'HIPTENSOR_STATUS_INTERNAL_ERROR',
  CUTENSOR_STATUS_NOT_SUPPORTED: 'HIPTENSOR_STATUS_NOT_SUPPORTED',

  // Functions
  cutensorCreate: 'hiptensorCreate',
  cutensorDestroy: 'hiptensorDestroy',
  cutensorSetStream: 'hiptensorSetStream',
  cutensorGetStream: 'hiptensorGetStream',
  cutensorGetVersion: 'hiptensorGetVersion',
  cutensorInitTensorDescriptor: 'hiptensorInitTensorDescriptor',
  cutensorDestroyTensorDescriptor: 'hiptensorDestroyTensorDescriptor',
  cutensorInitContractionDescriptor: 'hiptensorInitContractionDescriptor',
  cutensorInitContractionFind: 'hiptensorInitContractionFind',
  cutensorInitContractionPlan: 'hiptensorInitContractionPlan',
  cutensorContraction: 'hiptensorContraction',
  cutensorContractionGetWorkspace: 'hiptensorContractionGetWorkspace',
  cutensorContractionGetWorkspaceSize: 'hiptensorContractionGetWorkspaceSize',

  // Data type constants
  CUTENSOR_R_16F: 'HIPTENSOR_R_16F',
  CUTENSOR_R_32F: 'HIPTENSOR_R_32F',
  CUTENSOR_R_64F: 'HIPTENSOR_R_64F',
  CUTENSOR_C_32F: 'HIPTENSOR_C_32F',
  CUTENSOR_C_64F: 'HIPTENSOR_C_64F',
  CUTENSOR_R_8I: 'HIPTENSOR_R_8I',
  CUTENSOR_R_32U: 'HIPTENSOR_R_32U',
  CUTENSOR_R_32I: 'HIPTENSOR_R_32I',
};

// ── NCCL → RCCL ──

export const NCCL_MAP: Record<string, string> = {
  // Headers
  'nccl.h': 'rccl/rccl.h',

  // Types
  ncclComm_t: 'ncclComm_t',
  ncclResult_t: 'ncclResult_t',
  ncclUniqueId: 'ncclUniqueId',
  ncclDataType_t: 'ncclDataType_t',
  ncclRedOp_t: 'ncclRedOp_t',

  // Comm
  ncclGetVersion: 'ncclGetVersion',
  ncclGetUniqueId: 'ncclGetUniqueId',
  ncclCommInitRank: 'ncclCommInitRank',
  ncclCommInitAll: 'ncclCommInitAll',
  ncclCommDestroy: 'ncclCommDestroy',
  ncclCommAbort: 'ncclCommAbort',
  ncclCommGetAsyncError: 'ncclCommGetAsyncError',
  ncclCommCount: 'ncclCommCount',
  ncclCommCuDevice: 'ncclCommCuDevice',
  ncclCommUserRank: 'ncclCommUserRank',

  // Collective ops
  ncclAllReduce: 'ncclAllReduce',
  ncclReduce: 'ncclReduce',
  ncclBcast: 'ncclBcast',
  ncclAllGather: 'ncclAllGather',
  ncclReduceScatter: 'ncclReduceScatter',
  ncclAllToAll: 'ncclAllToAll',
  ncclGroupStart: 'ncclGroupStart',
  ncclGroupEnd: 'ncclGroupEnd',
  ncclSend: 'ncclSend',
  ncclRecv: 'ncclRecv',

  // Data types
  ncclFloat: 'ncclFloat',
  ncclDouble: 'ncclDouble',
  ncclHalf: 'ncclHalf',
  ncclInt64: 'ncclInt64',
  ncclInt: 'ncclInt',
  ncclInt32: 'ncclInt32',
  ncclUint8: 'ncclUint8',
  ncclUint32: 'ncclUint32',
  ncclUint64: 'ncclUint64',
  ncclFloat16: 'ncclFloat16',
  ncclBfloat16: 'ncclBfloat16',

  // Reduce ops
  ncclSum: 'ncclSum',
  ncclProd: 'ncclProd',
  ncclMax: 'ncclMax',
  ncclMin: 'ncclMin',
  ncclAvg: 'ncclAvg',

  // Result
  ncclSuccess: 'ncclSuccess',
  ncclUnhandledCudaError: 'ncclUnhandledCudaError',
  ncclSystemError: 'ncclSystemError',
  ncclInternalError: 'ncclInternalError',
  ncclInvalidArgument: 'ncclInvalidArgument',
  ncclInvalidUsage: 'ncclInvalidUsage',
  ncclRemoteError: 'ncclRemoteError',
  ncclInProgress: 'ncclInProgress',
};

// ── Combined library maps ──

/**
 * Aggregate of all library-specific symbol maps.
 * Keyed by the CUDA symbol (or header), valued by the HIP equivalent.
 * Maps are checked in order: CURAND first, then others can be appended.
 */
export const ALL_LIBRARY_MAPS: Record<string, string> = {
  ...CURAND_MAP,
  ...CUBLAS_MAP,
  ...CUFFT_MAP,
  ...CUSPARSE_MAP,
  ...CUSOLVER_MAP,
  ...CUDNN_MAP,
  ...CUTENSOR_MAP,
  ...NCCL_MAP,
};

// ── Helper Functions ──

/** Regex that matches any curand-prefixed identifier */
export const CURAND_IDENTIFIER_RE = /\bcurand[A-Za-z0-9_]*\b/g;

/** List of all library-header patterns used in the include matcher */
const LIBRARY_HEADER_PATTERNS = [
  // CURAND
  'curand_kernel\\.h', 'curand\\.h', 'curand_discrete\\.h',
  'curand_normal\\.h', 'curand_precalc\\.h', 'curand_uniform\\.h',
  'curand_lognormal\\.h', 'curand_poisson\\.h',
  // cuBLAS
  'cublas_v2\\.h', 'cublas_api\\.h', 'cublas\\.h',
  // cuFFT
  'cufft\\.h', 'cufftXt\\.h',
  // cuSPARSE
  'cusparse\\.h',
  // cuSOLVER
  'cusolverDn\\.h', 'cusolverSp\\.h', 'cusolverRf\\.h',
  // cuDNN
  'cudnn\\.h', 'cudnn_v8\\.h',
  'cudnn_ops_infer\\.h', 'cudnn_ops_train\\.h',
  'cudnn_adv_infer\\.h', 'cudnn_adv_train\\.h',
  'cudnn_cnn_infer\\.h', 'cudnn_cnn_train\\.h',
  // cuTENSOR
  'cutensor\\.h',
  // NCCL
  'nccl\\.h',
];

/** Regex that matches any known library-header include */
export const LIBRARY_HEADER_RE = new RegExp(
  `\\b(${LIBRARY_HEADER_PATTERNS.join('|')})\\b`,
  'g',
);

/**
 * Look up the HIP equivalent of a library symbol.
 * Checks all known library maps in priority order.
 * Returns the HIP name if found, or null if no mapping exists.
 */
export function lookupLibrarySymbol(symbol: string): string | null {
  return ALL_LIBRARY_MAPS[symbol] ?? null;
}

/** Ordered list of CUDA library prefixes for symbol detection */
const LIBRARY_PREFIXES = [
  'curand', 'cublas', 'cufft', 'cusparse',
  'cusolver', 'cudnn', 'cutensor', 'nccl',
];

/**
 * Check whether a symbol starts with a known library prefix
 * (e.g. "curand") indicating it should be checked against library mappings.
 */
export function isLibrarySymbol(symbol: string): boolean {
  return LIBRARY_PREFIXES.some((p) => symbol.startsWith(p));
}