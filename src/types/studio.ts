export type SourceKind =
  | 'CameraFeed'
  | 'DisplayCapture'
  | 'ImageBackdrop'
  | 'LowerThird'
  | 'GridOverlay'
  | 'CountdownClock'
  | 'AudioVisualizer'
  | 'ColorMatte';

export type TransitionKind = 'Cut' | 'Fade' | 'SlideLeft' | 'BloodWipe';

export type GpuBackendId = 'windows-dx12' | 'linux-vulkan' | 'macos-metal';

export type StudioView = 'studio' | 'library' | 'gpu' | 'source' | 'github';

export interface SourceTransform {
  x: number;
  y: number;
  width: number;
  height: number;
  opacityPct: number;
  zIndex: number;
}

export interface SceneSource {
  id: string;
  name: string;
  kind: SourceKind;
  visible: boolean;
  locked: boolean;
  transform: SourceTransform;
  headline: string;
  subline: string;
  assetUrl?: string;
  secondaryAssetUrl?: string;
  accentHex?: string;
}

export interface BroadcastScene {
  id: string;
  name: string;
  category: 'Broadcast' | 'Podcast' | 'Education' | 'Gaming';
  description: string;
  upstreamRepo: string;
  upstreamUrl: string;
  upstreamLicense: string;
  adaptationNote: string;
  thumbnailUrl: string;
  transition: TransitionKind;
  transitionMs: number;
  sources: SceneSource[];
}

export interface AudioBus {
  id: string;
  label: string;
  volumePct: number;
  muted: boolean;
  monitorEnabled: boolean;
  targetLufs: number;
}

export interface GpuRowLayout {
  width: number;
  height: number;
  bytesPerPixel: number;
  bytesPerRow: number;
  totalBytes: number;
  tripleBufferBytes: number;
}

export interface GpuBackendProfile {
  id: GpuBackendId;
  osName: string;
  shortLabel: string;
  targetTriple: string;
  graphicsApi: string;
  captureApi: string;
  zeroCopyHandle: string;
  defaultEncoder: string;
  availableEncoders: string[];
  colorSpace: string;
  rowAlignBytes: number;
  ringSlots: number;
  buildCommand: string;
  bloodModulePath: string;
  notes: string;
}

export interface GpuDrawPass {
  passIndex: number;
  sourceId: string;
  sourceName: string;
  shaderPipeline: string;
  zeroCopyInput: string;
  viewportRect: string;
  blendMode: string;
}

export interface StudioSettings {
  backend: GpuBackendId;
  resolution: '1920x1080' | '2560x1440' | '3840x2160';
  fps: 30 | 60;
  encoder: string;
  bitrateKbps: number;
  audioSampleRateHz: 48000 | 44100;
}
