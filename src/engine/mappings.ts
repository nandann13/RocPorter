/**
 * Direct CUDA → HIP symbol and header mappings.
 *
 * Every mapping here is 100 % deterministic.  When a CUDA symbol appears
 * in source text it is replaced with the HIP equivalent.  Symbols that
 * start with "cuda" but have no entry here are reported as unresolved.
 */

// ── Runtime API Mappings ──

export const RUNTIME_API_MAP: Record<string, string> = {
  // ── Memory Management ──
  cudaMalloc: 'hipMalloc',
  cudaFree: 'hipFree',
  cudaMemcpy: 'hipMemcpy',
  cudaMemcpyAsync: 'hipMemcpyAsync',
  cudaMemcpy2D: 'hipMemcpy2D',
  cudaMemcpy2DAsync: 'hipMemcpy2DAsync',
  cudaMemcpy3D: 'hipMemcpy3D',
  cudaMemcpy3DAsync: 'hipMemcpy3DAsync',
  cudaMemcpyPeer: 'hipMemcpyPeer',
  cudaMemcpyPeerAsync: 'hipMemcpyPeerAsync',
  cudaMemset: 'hipMemset',
  cudaMemsetAsync: 'hipMemsetAsync',
  cudaMemset2D: 'hipMemset2D',
  cudaMemset2DAsync: 'hipMemset2DAsync',
  cudaMemGetInfo: 'hipMemGetInfo',
  cudaMallocHost: 'hipHostMalloc',
  cudaFreeHost: 'hipHostFree',
  cudaMallocManaged: 'hipMallocManaged',
  cudaMemPrefetchAsync: 'hipMemPrefetchAsync',
  cudaMemAdvise: 'hipMemAdvise',
  cudaMallocPitch: 'hipMallocPitch',
  cudaMalloc3D: 'hipMalloc3D',
  cudaMalloc3DArray: 'hipMalloc3DArray',
  cudaMallocArray: 'hipMallocArray',
  cudaFreeArray: 'hipFreeArray',
  cudaMallocMipmappedArray: 'hipMallocMipmappedArray',
  cudaFreeMipmappedArray: 'hipFreeMipmappedArray',
  cudaHostAlloc: 'hipHostAlloc',
  cudaHostGetDevicePointer: 'hipHostGetDevicePointer',
  cudaHostGetFlags: 'hipHostGetFlags',

  // ── Device Management ──
  cudaDeviceSynchronize: 'hipDeviceSynchronize',
  cudaGetDevice: 'hipGetDevice',
  cudaSetDevice: 'hipSetDevice',
  cudaGetDeviceCount: 'hipGetDeviceCount',
  cudaGetDeviceProperties: 'hipGetDeviceProperties',
  cudaChooseDevice: 'hipChooseDevice',
  cudaDeviceReset: 'hipDeviceReset',
  cudaDeviceGetAttribute: 'hipDeviceGetAttribute',
  cudaSetDeviceFlags: 'hipSetDeviceFlags',
  cudaDeviceGetLimit: 'hipDeviceGetLimit',
  cudaDeviceSetLimit: 'hipDeviceSetLimit',
  cudaDeviceGetCacheConfig: 'hipDeviceGetCacheConfig',
  cudaDeviceSetCacheConfig: 'hipDeviceSetCacheConfig',
  cudaDeviceGetSharedMemConfig: 'hipDeviceGetSharedMemConfig',
  cudaDeviceSetSharedMemConfig: 'hipDeviceSetSharedMemConfig',
  cudaDeviceGetPCIBusId: 'hipDeviceGetPCIBusId',
  cudaDeviceGetByPCIBusId: 'hipDeviceGetByPCIBusId',
  cudaDeviceGetUuid: 'hipDeviceGetUuid',

  // ── Peer Device Access ──
  cudaDeviceCanAccessPeer: 'hipDeviceCanAccessPeer',
  cudaDeviceEnablePeerAccess: 'hipDeviceEnablePeerAccess',
  cudaDeviceDisablePeerAccess: 'hipDeviceDisablePeerAccess',

  // ── Stream Management ──
  cudaStreamCreate: 'hipStreamCreate',
  cudaStreamDestroy: 'hipStreamDestroy',
  cudaStreamSynchronize: 'hipStreamSynchronize',
  cudaStreamWaitEvent: 'hipStreamWaitEvent',
  cudaStreamCreateWithFlags: 'hipStreamCreateWithFlags',
  cudaStreamCreateWithPriority: 'hipStreamCreateWithPriority',
  cudaStreamGetFlags: 'hipStreamGetFlags',
  cudaStreamGetPriority: 'hipStreamGetPriority',
  cudaStreamAddCallback: 'hipStreamAddCallback',
  cudaStreamQuery: 'hipStreamQuery',
  cudaStreamAttachMemAsync: 'hipStreamAttachMemAsync',
  cudaStreamBeginCapture: 'hipStreamBeginCapture',
  cudaStreamEndCapture: 'hipStreamEndCapture',
  cudaStreamIsCapturing: 'hipStreamIsCapturing',
  cudaStreamGetCaptureInfo: 'hipStreamGetCaptureInfo',

  // ── Occupancy ──
  cudaOccupancyMaxPotentialBlockSize: 'hipOccupancyMaxPotentialBlockSize',
  cudaOccupancyMaxActiveBlocksPerMultiprocessor: 'hipOccupancyMaxActiveBlocksPerMultiprocessor',
  cudaOccupancyMaxPotentialBlockSizeVariableSMem: 'hipOccupancyMaxPotentialBlockSizeVariableSMem',
  cudaOccupancyMaxActiveBlocksPerMultiprocessorWithFlags: 'hipOccupancyMaxActiveBlocksPerMultiprocessorWithFlags',

  // ── Profiling ──
  cudaProfilerStart: 'hipProfilerStart',
  cudaProfilerStop: 'hipProfilerStop',
  cudaProfilerInitialize: 'hipProfilerInitialize',

  // ── IPC (Inter-Process Communication) ──
  cudaIpcGetMemHandle: 'hipIpcGetMemHandle',
  cudaIpcOpenMemHandle: 'hipIpcOpenMemHandle',
  cudaIpcCloseMemHandle: 'hipIpcCloseMemHandle',
  cudaIpcGetEventHandle: 'hipIpcGetEventHandle',
  cudaIpcOpenEventHandle: 'hipIpcOpenEventHandle',

  // ── Texture & Surface Objects ──
  cudaCreateTextureObject: 'hipCreateTextureObject',
  cudaDestroyTextureObject: 'hipDestroyTextureObject',
  cudaGetTextureObjectResourceDesc: 'hipGetTextureObjectResourceDesc',
  cudaGetTextureObjectTextureDesc: 'hipGetTextureObjectTextureDesc',
  cudaCreateSurfaceObject: 'hipCreateSurfaceObject',
  cudaDestroySurfaceObject: 'hipDestroySurfaceObject',

  // ── Kernel Launch ──
  cudaLaunchKernel: 'hipLaunchKernel',
  cudaLaunchCooperativeKernel: 'hipLaunchCooperativeKernel',
  cudaLaunchCooperativeKernelMultiDevice: 'hipLaunchCooperativeKernelMultiDevice',
  cudaFuncSetCacheConfig: 'hipFuncSetCacheConfig',
  cudaFuncSetSharedMemConfig: 'hipFuncSetSharedMemConfig',
  cudaFuncGetAttributes: 'hipFuncGetAttributes',
  cudaFuncSetAttribute: 'hipFuncSetAttribute',

  // ── Graph Management ──
  cudaGraphCreate: 'hipGraphCreate',
  cudaGraphDestroy: 'hipGraphDestroy',
  cudaGraphInstantiate: 'hipGraphInstantiate',
  cudaGraphLaunch: 'hipGraphLaunch',
  cudaGraphExecDestroy: 'hipGraphExecDestroy',
  cudaGraphAddKernelNode: 'hipGraphAddKernelNode',
  cudaGraphAddMemcpyNode: 'hipGraphAddMemcpyNode',
  cudaGraphAddMemsetNode: 'hipGraphAddMemsetNode',
  cudaGraphAddEmptyNode: 'hipGraphAddEmptyNode',
  cudaGraphAddChildGraphNode: 'hipGraphAddChildGraphNode',
  cudaGraphAddMemAllocNode: 'hipGraphAddMemAllocNode',
  cudaGraphAddMemFreeNode: 'hipGraphAddMemFreeNode',

  // ── Event Management ──
  cudaEventCreate: 'hipEventCreate',
  cudaEventRecord: 'hipEventRecord',
  cudaEventSynchronize: 'hipEventSynchronize',
  cudaEventElapsedTime: 'hipEventElapsedTime',
  cudaEventDestroy: 'hipEventDestroy',
  cudaEventQuery: 'hipEventQuery',
  cudaEventCreateWithFlags: 'hipEventCreateWithFlags',

  // ── Error Handling ──
  cudaError_t: 'hipError_t',
  cudaSuccess: 'hipSuccess',
  cudaGetLastError: 'hipGetLastError',
  cudaPeekAtLastError: 'hipPeekAtLastError',
  cudaError: 'hipError',

  // ── CUDA Types → HIP Types ──
  cudaStream_t: 'hipStream_t',
  cudaEvent_t: 'hipEvent_t',
  cudaDeviceProp: 'hipDeviceProp_t',
  cudaDeviceProp_t: 'hipDeviceProp_t',
  cudaMemcpyKind: 'hipMemcpyKind',
  cudaMemcpyDeviceToHost: 'hipMemcpyDeviceToHost',
  cudaMemcpyHostToDevice: 'hipMemcpyHostToDevice',
  cudaMemcpyDeviceToDevice: 'hipMemcpyDeviceToDevice',
  cudaMemcpyHostToHost: 'hipMemcpyHostToHost',
  cudaHostRegister: 'hipHostRegister',
  cudaHostUnregister: 'hipHostUnregister',
  cudaHostRegisterMapped: 'hipHostRegisterMapped',
  cudaHostRegisterPortable: 'hipHostRegisterPortable',

  // ── Device Attributes ──
  cudaDevAttrMaxThreadsPerBlock: 'hipDeviceAttributeMaxThreadsPerBlock',
  cudaDevAttrMaxBlockDimX: 'hipDeviceAttributeMaxBlockDimX',
  cudaDevAttrMaxBlockDimY: 'hipDeviceAttributeMaxBlockDimY',
  cudaDevAttrMaxBlockDimZ: 'hipDeviceAttributeMaxBlockDimZ',
  cudaDevAttrMaxGridDimX: 'hipDeviceAttributeMaxGridDimX',
  cudaDevAttrMaxGridDimY: 'hipDeviceAttributeMaxGridDimY',
  cudaDevAttrMaxGridDimZ: 'hipDeviceAttributeMaxGridDimZ',
  cudaDevAttrWarpSize: 'hipDeviceAttributeWarpSize',

  // ── Extra Runtime Types and Constants ──
  cudaArray_t: 'hipArray_t',
  cudaArray_const_t: 'hipArray_const_t',
  cudaArray: 'hipArray',
  cudaPitchedPtr: 'hipPitchedPtr',
  cudaExtent: 'hipExtent',
  cudaPos: 'hipPos',
  cudaTextureObject_t: 'hipTextureObject_t',
  cudaSurfaceObject_t: 'hipSurfaceObject_t',
  cudaTextureDesc: 'hipTextureDesc',
  cudaResourceDesc: 'hipResourceDesc',
  cudaTextureReadMode: 'hipTextureReadMode',
  cudaTextureFilterMode: 'hipTextureFilterMode',
  cudaTextureAddressMode: 'hipTextureAddressMode',
  cudaChannelFormatKind: 'hipChannelFormatKind',
  cudaChannelFormatDesc: 'hipChannelFormatDesc',
  cudaResourceViewDesc: 'hipResourceViewDesc',
  cudaStreamCallback_t: 'hipStreamCallback_t',
  cudaStreamCaptureMode: 'hipStreamCaptureMode',
  cudaStreamCaptureStatus: 'hipStreamCaptureStatus',
  cudaGraph_t: 'hipGraph_t',
  cudaGraphExec_t: 'hipGraphExec_t',
  cudaGraphNode_t: 'hipGraphNode_t',
  cudaKernelNodeParams: 'hipKernelNodeParams',
  cudaMemcpy3DParms: 'hipMemcpy3DParms',
  cudaMemAllocNodeParams: 'hipMemAllocNodeParams',
  cudaIpcMemHandle_t: 'hipIpcMemHandle_t',
  cudaIpcEventHandle_t: 'hipIpcEventHandle_t',
  cudaUUID_t: 'hipUUID_t',
  cudaAccessPolicyWindow: 'hipAccessPolicyWindow',
};

// ── CUDA Driver API Mappings (cu-prefix) ──

export const DRIVER_API_MAP: Record<string, string> = {
  // Version query
  cuInit: 'hipInit',
  cuDriverGetVersion: 'hipDriverGetVersion',
  cuGetErrorString: 'hipGetErrorString',
  cuGetErrorName: 'hipGetErrorName',

  // Device management
  cuDeviceGet: 'hipDeviceGet',
  cuDeviceGetCount: 'hipDeviceGetCount',
  cuDeviceGetName: 'hipDeviceGetName',
  cuDeviceGetUuid: 'hipDeviceGetUuid',
  cuDeviceGetAttribute: 'hipDeviceGetAttribute',
  cuDeviceTotalMem: 'hipDeviceTotalMem',
  cuDeviceGetProperties: 'hipDeviceGetProperties',
  cuDevicePrimaryCtxRetain: 'hipDevicePrimaryCtxRetain',
  cuDevicePrimaryCtxRelease: 'hipDevicePrimaryCtxRelease',
  cuDevicePrimaryCtxSetFlags: 'hipDevicePrimaryCtxSetFlags',
  cuDevicePrimaryCtxGetState: 'hipDevicePrimaryCtxGetState',
  cuDevicePrimaryCtxReset: 'hipDevicePrimaryCtxReset',

  // Context management
  cuCtxCreate: 'hipCtxCreate',
  cuCtxDestroy: 'hipCtxDestroy',
  cuCtxPushCurrent: 'hipCtxPushCurrent',
  cuCtxPopCurrent: 'hipCtxPopCurrent',
  cuCtxGetCurrent: 'hipCtxGetCurrent',
  cuCtxSetCurrent: 'hipCtxSetCurrent',
  cuCtxGetDevice: 'hipCtxGetDevice',
  cuCtxSynchronize: 'hipCtxSynchronize',
  cuCtxSetFlags: 'hipCtxSetFlags',
  cuCtxGetFlags: 'hipCtxGetFlags',
  cuCtxEnablePeerAccess: 'hipCtxEnablePeerAccess',
  cuCtxDisablePeerAccess: 'hipCtxDisablePeerAccess',
  cuCtxGetApiVersion: 'hipCtxGetApiVersion',
  cuCtxGetCacheConfig: 'hipCtxGetCacheConfig',
  cuCtxSetCacheConfig: 'hipCtxSetCacheConfig',
  cuCtxGetSharedMemConfig: 'hipCtxGetSharedMemConfig',
  cuCtxSetSharedMemConfig: 'hipCtxSetSharedMemConfig',

  // Memory management
  cuMemAlloc: 'hipMemAlloc',
  cuMemAllocHost: 'hipMemAllocHost',
  cuMemAllocPitch: 'hipMemAllocPitch',
  cuMemAllocManaged: 'hipMemAllocManaged',
  cuMemFree: 'hipMemFree',
  cuMemFreeHost: 'hipMemFreeHost',
  cuMemAllocHost_v2: 'hipMemAllocHost',
  cuMemFreeHost_v2: 'hipMemFreeHost',
  cuMemcpy: 'hipMemcpy',
  cuMemcpyHtoD: 'hipMemcpyHtoD',
  cuMemcpyDtoH: 'hipMemcpyDtoH',
  cuMemcpyDtoD: 'hipMemcpyDtoD',
  cuMemcpyHtoDAsync: 'hipMemcpyHtoDAsync',
  cuMemcpyDtoHAsync: 'hipMemcpyDtoHAsync',
  cuMemcpyDtoDAsync: 'hipMemcpyDtoDAsync',
  cuMemcpy2D: 'hipMemcpy2D',
  cuMemcpy3D: 'hipMemcpy3D',
  cuMemcpyPeer: 'hipMemcpyPeer',
  cuMemcpyPeerAsync: 'hipMemcpyPeerAsync',
  cuMemSet: 'hipMemsetD8',
  cuMemsetD8: 'hipMemsetD8',
  cuMemsetD16: 'hipMemsetD16',
  cuMemsetD32: 'hipMemsetD32',
  cuMemsetD2D8: 'hipMemsetD2D8',
  cuMemsetD2D16: 'hipMemsetD2D16',
  cuMemsetD2D32: 'hipMemsetD2D32',
  cuMemGetInfo: 'hipMemGetInfo',
  cuMemHostGetDevicePointer: 'hipMemHostGetDevicePointer',
  cuMemHostGetFlags: 'hipMemHostGetFlags',
  cuMemHostRegister: 'hipMemHostRegister',
  cuMemHostUnregister: 'hipMemHostUnregister',
  cuMemAddressReserve: 'hipMemAddressReserve',
  cuMemAddressFree: 'hipMemAddressFree',
  cuMemCreate: 'hipMemCreate',
  cuMemRelease: 'hipMemRelease',
  cuMemMap: 'hipMemMap',
  cuMemUnmap: 'hipMemUnmap',
  cuMemRetainAllocationHandle: 'hipMemRetainAllocationHandle',
  cuMemGetAttribute: 'hipMemGetAttribute',
  cuMemSetAccess: 'hipMemSetAccess',
  cuMemGetAccess: 'hipMemGetAccess',
  cuMemPrefetchAsync: 'hipMemPrefetchAsync',
  cuMemAdvise: 'hipMemAdvise',
  cuMemRangeGetAttribute: 'hipMemRangeGetAttribute',
  cuMemRangeGetAttributes: 'hipMemRangeGetAttributes',

  // Stream management
  cuStreamCreate: 'hipStreamCreate',
  cuStreamCreateWithPriority: 'hipStreamCreateWithPriority',
  cuStreamDestroy: 'hipStreamDestroy',
  cuStreamSynchronize: 'hipStreamSynchronize',
  cuStreamWaitEvent: 'hipStreamWaitEvent',
  cuStreamQuery: 'hipStreamQuery',
  cuStreamGetFlags: 'hipStreamGetFlags',
  cuStreamGetPriority: 'hipStreamGetPriority',
  cuStreamAddCallback: 'hipStreamAddCallback',
  cuStreamAttachMemAsync: 'hipStreamAttachMemAsync',
  cuStreamBeginCapture: 'hipStreamBeginCapture',
  cuStreamEndCapture: 'hipStreamEndCapture',
  cuStreamIsCapturing: 'hipStreamIsCapturing',
  cuStreamGetCaptureInfo: 'hipStreamGetCaptureInfo',

  // Event management
  cuEventCreate: 'hipEventCreate',
  cuEventRecord: 'hipEventRecord',
  cuEventSynchronize: 'hipEventSynchronize',
  cuEventQuery: 'hipEventQuery',
  cuEventElapsedTime: 'hipEventElapsedTime',
  cuEventDestroy: 'hipEventDestroy',

  // Module / kernel management
  cuModuleLoad: 'hipModuleLoad',
  cuModuleLoadData: 'hipModuleLoadData',
  cuModuleLoadDataEx: 'hipModuleLoadDataEx',
  cuModuleUnload: 'hipModuleUnload',
  cuModuleGetFunction: 'hipModuleGetFunction',
  cuModuleGetGlobal: 'hipModuleGetGlobal',
  cuModuleGetTexRef: 'hipModuleGetTexRef',
  cuModuleGetSurfRef: 'hipModuleGetSurfRef',
  cuModuleOccupancyMaxPotentialBlockSize: 'hipModuleOccupancyMaxPotentialBlockSize',
  cuModuleOccupancyMaxActiveBlocksPerMultiprocessor: 'hipModuleOccupancyMaxActiveBlocksPerMultiprocessor',
  cuFuncGetAttribute: 'hipFuncGetAttribute',
  cuFuncSetCacheConfig: 'hipFuncSetCacheConfig',
  cuFuncSetSharedMemConfig: 'hipFuncSetSharedMemConfig',
  cuLaunchKernel: 'hipLaunchKernel',
  cuLaunchCooperativeKernel: 'hipLaunchCooperativeKernel',
  cuLaunchCooperativeKernelMultiDevice: 'hipLaunchCooperativeKernelMultiDevice',
  cuLaunchHostFunc: 'hipLaunchHostFunc',
  cuEnqueueHostFunc: 'hipLaunchHostFunc',

  // Texture / surface
  cuTexRefCreate: 'hipTexRefCreate',
  cuTexRefDestroy: 'hipTexRefDestroy',
  cuTexRefSetArray: 'hipTexRefSetArray',
  cuTexRefSetAddress: 'hipTexRefSetAddress',
  cuTexRefSetAddress2D: 'hipTexRefSetAddress2D',
  cuTexRefSetFormat: 'hipTexRefSetFormat',
  cuTexRefSetFlags: 'hipTexRefSetFlags',
  cuTexRefSetFilterMode: 'hipTexRefSetFilterMode',
  cuTexRefSetMaxAnisotropy: 'hipTexRefSetMaxAnisotropy',
  cuTexRefSetMipmapLevelClamp: 'hipTexRefSetMipmapLevelClamp',
  cuTexRefSetMipmapFilterMode: 'hipTexRefSetMipmapFilterMode',
  cuTexRefGetAddress: 'hipTexRefGetAddress',
  cuTexRefGetArray: 'hipTexRefGetArray',
  cuSurfRefSetArray: 'hipSurfRefSetArray',
  cuSurfRefGetArray: 'hipSurfRefGetArray',
  cuTexObjectCreate: 'hipTexObjectCreate',
  cuTexObjectDestroy: 'hipTexObjectDestroy',
  cuTexObjectGetResourceDesc: 'hipTexObjectGetResourceDesc',
  cuTexObjectGetTextureDesc: 'hipTexObjectGetTextureDesc',
  cuSurfObjectCreate: 'hipSurfObjectCreate',
  cuSurfObjectDestroy: 'hipSurfObjectDestroy',

  // Graph support
  cuGraphCreate: 'hipGraphCreate',
  cuGraphDestroy: 'hipGraphDestroy',
  cuGraphInstantiate: 'hipGraphInstantiate',
  cuGraphLaunch: 'hipGraphLaunch',
  cuGraphExecDestroy: 'hipGraphExecDestroy',
  cuGraphAddKernelNode: 'hipGraphAddKernelNode',
  cuGraphAddMemcpyNode: 'hipGraphAddMemcpyNode',
  cuGraphAddMemsetNode: 'hipGraphAddMemsetNode',
  cuGraphAddEmptyNode: 'hipGraphAddEmptyNode',
  cuGraphAddChildGraphNode: 'hipGraphAddChildGraphNode',
  cuGraphAddMemAllocNode: 'hipGraphAddMemAllocNode',
  cuGraphAddMemFreeNode: 'hipGraphAddMemFreeNode',
  cuGraphGetNodes: 'hipGraphGetNodes',
  cuGraphGetEdges: 'hipGraphGetEdges',
  cuGraphNodeGetType: 'hipGraphNodeGetType',

  // Occupancy
  cuOccupancyMaxPotentialBlockSize: 'hipOccupancyMaxPotentialBlockSize',
  cuOccupancyMaxActiveBlocksPerMultiprocessor: 'hipOccupancyMaxActiveBlocksPerMultiprocessor',
  cuOccupancyMaxPotentialBlockSizeWithFlags: 'hipOccupancyMaxPotentialBlockSizeWithFlags',
  cuOccupancyMaxActiveBlocksPerMultiprocessorWithFlags: 'hipOccupancyMaxActiveBlocksPerMultiprocessorWithFlags',
  cuOccupancyAvailableDynamicSMemPerBlock: 'hipOccupancyAvailableDynamicSMemPerBlock',

  // IPC
  cuIpcGetMemHandle: 'hipIpcGetMemHandle',
  cuIpcOpenMemHandle: 'hipIpcOpenMemHandle',
  cuIpcCloseMemHandle: 'hipIpcCloseMemHandle',
  cuIpcGetEventHandle: 'hipIpcGetEventHandle',
  cuIpcOpenEventHandle: 'hipIpcOpenEventHandle',

  // Profiler
  cuProfilerStart: 'hipProfilerStart',
  cuProfilerStop: 'hipProfilerStop',
  cuProfilerInitialize: 'hipProfilerInitialize',

  // Driver types
  CUdevice: 'hipDevice_t',
  CUcontext: 'hipCtx_t',
  CUmodule: 'hipModule_t',
  CUfunction: 'hipFunction_t',
  CUstream: 'hipStream_t',
  CUevent: 'hipEvent_t',
  CUdeviceptr: 'hipDeviceptr_t',
  CUtexref: 'hipTexRef_t',
  CUsurfref: 'hipSurfRef_t',
  CUtexObject: 'hipTextureObject_t',
  CUsurfObject: 'hipSurfaceObject_t',
  CUgraph: 'hipGraph_t',
  CUgraphExec: 'hipGraphExec_t',
  CUgraphNode: 'hipGraphNode_t',
  CUarray: 'hipArray_t',
  CUgraphicsResource: 'hipGraphicsResource_t',
  CUtexmipmapArray: 'hipMipmappedArray_t',
  CUipcMemHandle: 'hipIpcMemHandle_t',
  CUipcEventHandle: 'hipIpcEventHandle_t',

  // Error codes
  CUDA_SUCCESS: 'hipSuccess',
  CUDA_ERROR_NOT_INITIALIZED: 'hipErrorNotInitialized',
  CUDA_ERROR_DEINITIALIZED: 'hipErrorDeinitialized',
  CUDA_ERROR_NO_DEVICE: 'hipErrorNoDevice',
  CUDA_ERROR_INVALID_DEVICE: 'hipErrorInvalidDevice',
  CUDA_ERROR_INVALID_VALUE: 'hipErrorInvalidValue',
  CUDA_ERROR_OUT_OF_MEMORY: 'hipErrorMemoryAllocation',
  CUDA_ERROR_INVALID_HANDLE: 'hipErrorInvalidHandle',
  CUDA_ERROR_NOT_READY: 'hipErrorNotReady',
  CUDA_ERROR_LAUNCH_FAILED: 'hipErrorLaunchFailure',
  CUDA_ERROR_LAUNCH_OUT_OF_RESOURCES: 'hipErrorLaunchOutOfResources',
  CUDA_ERROR_LAUNCH_TIMEOUT: 'hipErrorLaunchTimeOut',
  CUDA_ERROR_LAUNCH_INCOMPATIBLE_TEXTURING: 'hipErrorLaunchIncompatibleTexturing',
  CUDA_ERROR_CONTEXT_ALREADY_CURRENT: 'hipErrorContextAlreadyCurrent',
  CUDA_ERROR_CONTEXT_ALREADY_IN_USE: 'hipErrorContextAlreadyInUse',
  CUDA_ERROR_UNSUPPORTED_LIMIT: 'hipErrorUnsupportedLimit',
  CUDA_ERROR_NOT_PERMITTED: 'hipErrorNotPermitted',
  CUDA_ERROR_NOT_SUPPORTED: 'hipErrorNotSupported',
  CUDA_ERROR_OPERATING_SYSTEM: 'hipErrorOperatingSystem',
  CUDA_ERROR_ILLEGAL_ADDRESS: 'hipErrorIllegalAddress',
  CUDA_ERROR_INVALID_IMAGE: 'hipErrorInvalidImage',
  CUDA_ERROR_INVALID_CONTEXT: 'hipErrorInvalidContext',
  CUDA_ERROR_MAP_FAILED: 'hipErrorMapFailed',
  CUDA_ERROR_UNMAP_FAILED: 'hipErrorUnmapFailed',
  CUDA_ERROR_ARRAY_IS_MAPPED: 'hipErrorArrayIsMapped',
  CUDA_ERROR_ALREADY_MAPPED: 'hipErrorAlreadyMapped',
  CUDA_ERROR_NO_BINARY_FOR_GPU: 'hipErrorNoBinaryForGpu',
  CUDA_ERROR_ALREADY_ACQUIRED: 'hipErrorAlreadyAcquired',
  CUDA_ERROR_NOT_MAPPED: 'hipErrorNotMapped',
  CUDA_ERROR_NOT_MAPPED_AS_ARRAY: 'hipErrorNotMappedAsArray',
  CUDA_ERROR_NOT_MAPPED_AS_POINTER: 'hipErrorNotMappedAsPointer',
  CUDA_ERROR_ECC_UNCORRECTABLE: 'hipErrorECCUncorrectable',
  CUDA_ERROR_UNSUPPORTED_LIMIT: 'hipErrorUnsupportedLimit',
  CUDA_ERROR_CONTEXT_ALREADY_IN_USE: 'hipErrorContextAlreadyInUse',
  CUDA_ERROR_PEER_ACCESS_UNSUPPORTED: 'hipErrorPeerAccessUnsupported',
  CUDA_ERROR_INVALID_PTX: 'hipErrorInvalidKernelFile',
  CUDA_ERROR_INVALID_GRAPHICS_CONTEXT: 'hipErrorInvalidGraphicsContext',
  CUDA_ERROR_INVALID_SOURCE: 'hipErrorInvalidSource',
  CUDA_ERROR_FILE_NOT_FOUND: 'hipErrorFileNotFound',
  CUDA_ERROR_SHARED_OBJECT_SYMBOL_NOT_FOUND: 'hipErrorSharedObjectSymbolNotFound',
  CUDA_ERROR_SHARED_OBJECT_INIT_FAILED: 'hipErrorSharedObjectInitFailed',
  CUDA_ERROR_OPERATING_SYSTEM: 'hipErrorOperatingSystem',
  CUDA_ERROR_JIT_COMPILATION_DISABLED: 'hipErrorJitCompilationDisabled',
  CUDA_ERROR_UNKNOWN: 'hipErrorUnknown',
};

// ── Header File Mappings ──

export const HEADER_MAP: Record<string, string> = {
  // Runtime headers
  'cuda_runtime.h': 'hip/hip_runtime.h',
  'cuda_runtime_api.h': 'hip/hip_runtime_api.h',
  'device_launch_parameters.h': 'hip/hip_runtime.h',
  'cuda_fp16.h': 'hip/hip_fp16.h',
  'cooperative_groups.h': 'hip/hip_cooperative_groups.h',
  'cuda_texture_types.h': 'hip/hip_texture_types.h',
  'texture_fetch_functions.h': 'hip/hip_texture_fetch_functions.h',
  'surface_functions.h': 'hip/hip_surface_functions.h',
  'vector_types.h': 'hip/hip_vector_types.h',
  'builtin_types.h': 'hip/hip_builtin_types.h',
  'channel_descriptor.h': 'hip/hip_channel_descriptor.h',
  'driver_types.h': 'hip/hip_driver_types.h',
  'cuda_fp8.h': 'hip/hip_fp8.h',
  'cuda_bf16.h': 'hip/hip_bf16.h',

  // Driver API headers
  'cuda.h': 'hip/hip_runtime_api.h',
  'cuda_driver_api.h': 'hip/hip_driver_api.h',
  'cuComplex.h': 'hip/hip_complex.h',

  // CUDA math / device headers
  'math_functions.h': 'hip/hip_math_functions.h',
  'device_functions.h': 'hip/hip_device_functions.h',
};

// ── Helper Functions ──

/** Regex that matches any CUDA-runtime identifier (cuda-prefixed symbol) */
export const CUDA_IDENTIFIER_RE = /\bcuda[A-Za-z0-9_]+\b/g;

/** Regex that matches any CUDA-driver API identifier (cu-prefixed symbol) */
export const CUDA_DRIVER_API_RE = /\bcu[A-Z][A-Za-z0-9_]*\b/g;

/**
 * Look up the HIP equivalent of a CUDA runtime symbol.
 * Returns the HIP name if found, or null if no deterministic mapping exists.
 */
export function lookupRuntimeApi(cudaSymbol: string): string | null {
  return RUNTIME_API_MAP[cudaSymbol] ?? null;
}

/**
 * Look up the HIP equivalent of a CUDA driver API symbol (cu-prefix).
 * Returns the HIP name if found, or null if no deterministic mapping exists.
 */
export function lookupDriverApi(cudaSymbol: string): string | null {
  return DRIVER_API_MAP[cudaSymbol] ?? null;
}

/**
 * Look up the HIP equivalent of a CUDA header path.
 * Returns the HIP header path if found, or null if no mapping exists.
 */
export function lookupHeader(cudaHeader: string): string | null {
  return HEADER_MAP[cudaHeader] ?? null;
}

/**
 * Universal lookup — tries runtime API first, then driver API.
 * Returns the HIP name if found in either, or null.
 */
export function lookupAnyApi(cudaSymbol: string): string | null {
  return lookupRuntimeApi(cudaSymbol) ?? lookupDriverApi(cudaSymbol) ?? null;
}

/**
 * Check whether a symbol starts with "cuda" — indicating it
 * is a CUDA-runtime identifier that should be checked for mapping.
 */
export function isCudaRuntimeSymbol(symbol: string): boolean {
  return /^cuda[A-Z]/.test(symbol);
}

/**
 * Check whether a symbol starts with "cu" followed by an uppercase letter —
 * indicating it is a CUDA-driver API identifier, excluding "cuda" prefixed ones.
 */
export function isCudaDriverSymbol(symbol: string): boolean {
  return /^cu[A-Z]/.test(symbol) && !symbol.startsWith('cuda');
}