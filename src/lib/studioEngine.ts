import type {
  AudioBus,
  BroadcastScene,
  GpuBackendId,
  GpuBackendProfile,
  GpuDrawPass,
  GpuRowLayout,
  SceneSource,
  SourceKind,
  StudioSettings,
} from '../types/studio';

export const GPU_ROW_ALIGN = 256;
export const STORAGE_KEY = 'open-bloodcast-studio-state-v1';

export const ASSET_STARTING_SOON = '/src/assets/images/scene_starting_soon_bg_1798017174499.jpg';
export const ASSET_PRESENTER_CAM = '/src/assets/images/feed_presenter_cam_1798017173092.jpg';
export const ASSET_PODCAST_GUEST = '/src/assets/images/feed_podcast_guest_1798017171818.jpg';
export const ASSET_GAMEPLAY_SIM = '/src/assets/images/feed_gameplay_scene_1798017174284.jpg';

export const GPU_BACKENDS: Record<GpuBackendId, GpuBackendProfile> = {
  'windows-dx12': {
    id: 'windows-dx12',
    osName: 'Windows 10 / 11',
    shortLabel: 'Windows · D3D12',
    targetTriple: 'x86_64-pc-windows-msvc',
    graphicsApi: 'Direct3D 12 (Shader Model 6.6, Flip-Discard Swapchain)',
    captureApi: 'DXGI Desktop Duplication & Windows.Graphics.Capture',
    zeroCopyHandle: 'DxgiSharedNtHandle (HANDLE)',
    defaultEncoder: 'NVENC HEVC (Hardware)',
    availableEncoders: ['NVENC HEVC (Hardware)', 'NVENC AV1 (Hardware)', 'AMD AMF AV1', 'Intel QSV HEVC'],
    colorSpace: 'BT.709 SDR / scRGB 16-bit HDR',
    rowAlignBytes: GPU_ROW_ALIGN,
    ringSlots: 3,
    buildCommand:
      'blood build bloodcast_studio.main --target x86_64-pc-windows-msvc -o dist/bloodcast-win-x64.exe',
    bloodModulePath: 'bloodcast/gpu/windows_dx12.blood',
    notes:
      'Routes Desktop Duplication surfaces directly into D3D12 descriptor heaps without CPU readback; fences guard triple-buffered command allocators.',
  },
  'linux-vulkan': {
    id: 'linux-vulkan',
    osName: 'Linux (Wayland / X11)',
    shortLabel: 'Linux · Vulkan',
    targetTriple: 'x86_64-unknown-linux-gnu',
    graphicsApi: 'Vulkan 1.3 (Dynamic Rendering, Timeline Semaphores)',
    captureApi: 'PipeWire Stream + XDG ScreenCast Portal',
    zeroCopyHandle: 'LinuxDmaBufFd (VK_EXT_external_memory_dma_buf)',
    defaultEncoder: 'VA-API HEVC (Hardware)',
    availableEncoders: ['VA-API HEVC (Hardware)', 'Vulkan Video H.265', 'NVENC HEVC (Linux)', 'FFV1 Lossless (Blood)'],
    colorSpace: 'BT.709 / VK_COLOR_SPACE_HDR10_ST2084_EXT',
    rowAlignBytes: GPU_ROW_ALIGN,
    ringSlots: 3,
    buildCommand:
      'blood build bloodcast_studio.main --target x86_64-unknown-linux-gnu -o dist/bloodcast-linux-x64',
    bloodModulePath: 'bloodcast/gpu/linux_vulkan.blood',
    notes:
      'Imports PipeWire DMA-BUF planes directly into Vulkan sampled images with 64B/256B validated strides and zero XShm staging copies.',
  },
  'macos-metal': {
    id: 'macos-metal',
    osName: 'macOS 15+ (Apple Silicon)',
    shortLabel: 'macOS · Metal 3',
    targetTriple: 'aarch64-apple-darwin',
    graphicsApi: 'Metal 3 (MSL 3.x, MTLSharedEvent, CAMetalLayer)',
    captureApi: 'ScreenCaptureKit (SCStream, Unified Memory)',
    zeroCopyHandle: 'MacosIoSurfaceId (IOSurfaceRef -> MTLTexture)',
    defaultEncoder: 'Apple VideoToolbox HEVC',
    availableEncoders: ['Apple VideoToolbox HEVC', 'Apple VideoToolbox ProRes 422', 'FFV1 Lossless (Blood)'],
    colorSpace: 'Display P3 / BT.709 / EDR Linear',
    rowAlignBytes: GPU_ROW_ALIGN,
    ringSlots: 3,
    buildCommand:
      'blood build bloodcast_studio.main --target aarch64-apple-darwin -o dist/bloodcast-macos-arm64',
    bloodModulePath: 'bloodcast/gpu/macos_metal.blood',
    notes:
      'Binds ScreenCaptureKit CMSampleBuffer IOSurface planes directly on Apple Silicon unified memory with zero PCIe transfer overhead.',
  },
};

export function createInitialSettings(): StudioSettings {
  return {
    backend: 'linux-vulkan',
    resolution: '1920x1080',
    fps: 60,
    encoder: GPU_BACKENDS['linux-vulkan'].defaultEncoder,
    bitrateKbps: 6500,
    audioSampleRateHz: 48000,
  };
}

export function createInitialAudioBuses(): AudioBus[] {
  return [
    {
      id: 'desktop-audio',
      label: 'Desktop Audio',
      volumePct: 86,
      muted: false,
      monitorEnabled: false,
      targetLufs: -18,
    },
    {
      id: 'mic-aux',
      label: 'Mic / Aux',
      volumePct: 92,
      muted: false,
      monitorEnabled: true,
      targetLufs: -14,
    },
    {
      id: 'scene-bed',
      label: 'Scene Ambience',
      volumePct: 62,
      muted: false,
      monitorEnabled: false,
      targetLufs: -24,
    },
  ];
}

export function createDefaultScenes(): BroadcastScene[] {
  return [
    {
      id: 'starting-soon',
      name: 'Starting Soon — Countdown',
      category: 'Broadcast',
      description:
        'Pre-show countdown clock over an architectural studio control room with live audio spectrum bed, ported from HTML/CSS into native GPU quads.',
      upstreamRepo: 'detekoi/static-browser-overlays',
      upstreamUrl: 'https://github.com/detekoi/static-browser-overlays',
      upstreamLicense: 'MIT',
      adaptationNote:
        'Replaced OBS Chromium Browser Source (~320 MB RAM) with native Blood GPU quad layers and procedural audio spectrum.',
      thumbnailUrl: ASSET_STARTING_SOON,
      transition: 'Fade',
      transitionMs: 450,
      sources: [
        {
          id: 'ss-bg',
          name: 'Control Room Backdrop',
          kind: 'ImageBackdrop',
          visible: true,
          locked: true,
          transform: { x: 0, y: 0, width: 1920, height: 1080, opacityPct: 100, zIndex: 0 },
          headline: '',
          subline: '',
          assetUrl: ASSET_STARTING_SOON,
        },
        {
          id: 'ss-timer',
          name: 'Broadcast Countdown Clock',
          kind: 'CountdownClock',
          visible: true,
          locked: false,
          transform: { x: 140, y: 250, width: 1640, height: 390, opacityPct: 100, zIndex: 1 },
          headline: 'STREAM STARTING SOON',
          subline: 'Open Bloodcast Software · Native GPU Pipeline Research Preview',
          accentHex: '#C82333',
        },
        {
          id: 'ss-viz',
          name: 'Ambient Audio Spectrum',
          kind: 'AudioVisualizer',
          visible: true,
          locked: false,
          transform: { x: 140, y: 840, width: 1640, height: 120, opacityPct: 90, zIndex: 2 },
          headline: 'Studio Bed · -18 LUFS',
          subline: '',
          accentHex: '#C82333',
        },
      ],
    },
    {
      id: 'podcast-grid',
      name: 'Multi-Cam Podcast Grid',
      category: 'Podcast',
      description:
        'Precision 2x2 broadcast camera grid for multi-host podcasts and technical roundtables with active speaker framing and episode ticker.',
      upstreamRepo: 'BrandonFailing/obs-grid-overlays',
      upstreamUrl: 'https://github.com/BrandonFailing/obs-grid-overlays',
      upstreamLicense: 'MIT',
      adaptationNote:
        'Ported static PNG grid masks into dynamic aspect-locked GPU viewport tiles supporting live resolution switches.',
      thumbnailUrl: ASSET_PODCAST_GUEST,
      transition: 'SlideLeft',
      transitionMs: 350,
      sources: [
        {
          id: 'pg-matte',
          name: 'Obsidian Studio Matte',
          kind: 'ColorMatte',
          visible: true,
          locked: true,
          transform: { x: 0, y: 0, width: 1920, height: 1080, opacityPct: 100, zIndex: 0 },
          headline: '#0B0D11',
          subline: '',
        },
        {
          id: 'pg-grid',
          name: '2x2 Podcast Camera Grid',
          kind: 'GridOverlay',
          visible: true,
          locked: false,
          transform: { x: 48, y: 48, width: 1824, height: 900, opacityPct: 100, zIndex: 1 },
          headline: 'Alex Mercer (Host) · Claire Laurent (Guest)',
          subline: 'Episode 42 · Zero-Unsafe Systems Broadcast',
          assetUrl: ASSET_PRESENTER_CAM,
          secondaryAssetUrl: ASSET_PODCAST_GUEST,
          accentHex: '#C82333',
        },
        {
          id: 'pg-lower',
          name: 'Episode Ticker',
          kind: 'LowerThird',
          visible: true,
          locked: false,
          transform: { x: 48, y: 970, width: 1824, height: 68, opacityPct: 98, zIndex: 2 },
          headline: 'Systems Engineering Roundtable',
          subline: 'Native Blood GPU Compositor · Windows DX12 / Linux Vulkan / macOS Metal',
          accentHex: '#C82333',
        },
      ],
    },
    {
      id: 'live-coding',
      name: 'Live Coding & Workshop',
      category: 'Education',
      description:
        'Structured technical presentation layout featuring crisp IDE capture, instructor PiP camera, and persistent workshop agenda rail.',
      upstreamRepo: 'coderefinery/obs-config',
      upstreamUrl: 'https://github.com/coderefinery/obs-config',
      upstreamLicense: 'MIT',
      adaptationNote:
        'Adapted CodeRefinery workshop scene collection to native Blood display capture with crisp 1:1 subpixel font scaling.',
      thumbnailUrl: ASSET_PRESENTER_CAM,
      transition: 'Fade',
      transitionMs: 300,
      sources: [
        {
          id: 'lc-matte',
          name: 'Dark Slate Frame',
          kind: 'ColorMatte',
          visible: true,
          locked: true,
          transform: { x: 0, y: 0, width: 1920, height: 1080, opacityPct: 100, zIndex: 0 },
          headline: '#0D1017',
          subline: '',
        },
        {
          id: 'lc-display',
          name: 'Primary IDE Display Capture',
          kind: 'DisplayCapture',
          visible: true,
          locked: false,
          transform: { x: 36, y: 36, width: 1360, height: 1008, opacityPct: 100, zIndex: 1 },
          headline: 'bloodcast/gpu/device.blood',
          subline: 'blood check && blood test --engine vm',
          accentHex: '#C82333',
        },
        {
          id: 'lc-cam',
          name: 'Instructor Camera (PiP)',
          kind: 'CameraFeed',
          visible: true,
          locked: false,
          transform: { x: 1424, y: 36, width: 460, height: 300, opacityPct: 100, zIndex: 2 },
          headline: 'Instructor Feed',
          subline: '1080p60 Zero-Copy',
          assetUrl: ASSET_PRESENTER_CAM,
        },
        {
          id: 'lc-notes',
          name: 'Workshop Agenda Panel',
          kind: 'LowerThird',
          visible: true,
          locked: false,
          transform: { x: 1424, y: 364, width: 460, height: 680, opacityPct: 98, zIndex: 3 },
          headline: 'GPU Fence & RowLayout',
          subline: 'Zero-allocation 256B texture pitch across DX12, Vulkan, and Metal backends.',
          accentHex: '#C82333',
        },
      ],
    },
    {
      id: 'gameplay-hud',
      name: 'Gameplay & Esports HUD',
      category: 'Gaming',
      description:
        'Full-bleed low-latency gameplay capture paired with a crisp framed corner facecam and clean match session strip.',
      upstreamRepo: 'Photolearningism/Obs_Overlays',
      upstreamUrl: 'https://github.com/Photolearningism/Obs_Overlays',
      upstreamLicense: 'MIT',
      adaptationNote:
        'Eliminated browser-source frame pacing jitter by compositing facecam border and match strip in the same GPU render pass.',
      thumbnailUrl: ASSET_GAMEPLAY_SIM,
      transition: 'BloodWipe',
      transitionMs: 400,
      sources: [
        {
          id: 'gh-game',
          name: 'Full-Screen Game Capture',
          kind: 'ImageBackdrop',
          visible: true,
          locked: true,
          transform: { x: 0, y: 0, width: 1920, height: 1080, opacityPct: 100, zIndex: 0 },
          headline: 'Alpine GT Sim',
          subline: 'Zero-Copy Hardware Capture',
          assetUrl: ASSET_GAMEPLAY_SIM,
        },
        {
          id: 'gh-cam',
          name: 'Framed Facecam',
          kind: 'CameraFeed',
          visible: true,
          locked: false,
          transform: { x: 48, y: 672, width: 416, height: 234, opacityPct: 100, zIndex: 1 },
          headline: 'Driver Cam',
          subline: '',
          assetUrl: ASSET_PRESENTER_CAM,
        },
        {
          id: 'gh-bar',
          name: 'Match Session Strip',
          kind: 'LowerThird',
          visible: true,
          locked: false,
          transform: { x: 48, y: 936, width: 820, height: 92, opacityPct: 95, zIndex: 2 },
          headline: 'Alpine Endurance Qualifying · Wet Track',
          subline: 'Zero-Copy Capture · Triple-Buffered FrameRing',
          accentHex: '#C82333',
        },
      ],
    },
    {
      id: 'interview-panels',
      name: 'Interview & Lower Thirds',
      category: 'Broadcast',
      description:
        'Editorial two-shot interview framing with broadcast-safe margins and a live-editable guest name and role lower third.',
      upstreamRepo: 'scoreyb/obs-panels',
      upstreamUrl: 'https://github.com/scoreyb/obs-panels',
      upstreamLicense: 'MIT',
      adaptationNote:
        'Translated scoreyb HTML/CSS lower-third panels into native Blood vector primitives with instant live text editing.',
      thumbnailUrl: ASSET_PODCAST_GUEST,
      transition: 'Cut',
      transitionMs: 0,
      sources: [
        {
          id: 'ip-bg',
          name: 'Studio Backdrop',
          kind: 'ImageBackdrop',
          visible: true,
          locked: true,
          transform: { x: 0, y: 0, width: 1920, height: 1080, opacityPct: 45, zIndex: 0 },
          headline: '',
          subline: '',
          assetUrl: ASSET_STARTING_SOON,
        },
        {
          id: 'ip-host',
          name: 'Host Camera',
          kind: 'CameraFeed',
          visible: true,
          locked: false,
          transform: { x: 64, y: 120, width: 868, height: 616, opacityPct: 100, zIndex: 1 },
          headline: 'Alex Mercer · Host',
          subline: '',
          assetUrl: ASSET_PRESENTER_CAM,
        },
        {
          id: 'ip-guest',
          name: 'Guest Camera',
          kind: 'CameraFeed',
          visible: true,
          locked: false,
          transform: { x: 988, y: 120, width: 868, height: 616, opacityPct: 100, zIndex: 2 },
          headline: 'Claire Laurent · Guest',
          subline: '',
          assetUrl: ASSET_PODCAST_GUEST,
        },
        {
          id: 'ip-lt',
          name: 'Editorial Lower Third',
          kind: 'LowerThird',
          visible: true,
          locked: false,
          transform: { x: 64, y: 792, width: 980, height: 164, opacityPct: 98, zIndex: 3 },
          headline: 'Claire Laurent',
          subline: 'Lead Graphics Architect · Cross-Platform GPU Pipeline',
          accentHex: '#C82333',
        },
      ],
    },
  ];
}

export function alignUp(value: number, align: number): number | null {
  if (!Number.isInteger(value) || value < 0) return null;
  if (!Number.isInteger(align) || align <= 0 || (align & (align - 1)) !== 0) return null;
  const mask = align - 1;
  return (value + mask) & ~mask;
}

export function computeGpuRowLayout(
  width: number,
  height: number,
  bytesPerPixel = 4,
  rowAlign = GPU_ROW_ALIGN
): GpuRowLayout | null {
  if (width <= 0 || height <= 0 || bytesPerPixel <= 0) return null;
  const alignedRow = alignUp(width * bytesPerPixel, rowAlign);
  if (alignedRow === null) return null;
  const totalBytes = alignedRow * height;
  return {
    width,
    height,
    bytesPerPixel,
    bytesPerRow: alignedRow,
    totalBytes,
    tripleBufferBytes: totalBytes * 3,
  };
}

export function parseResolution(res: StudioSettings['resolution']): { width: number; height: number } {
  const [w, h] = res.split('x').map(Number);
  return { width: w || 1920, height: h || 1080 };
}

export function buildRenderPassPlan(scene: BroadcastScene, backend: GpuBackendProfile): GpuDrawPass[] {
  const ordered = [...scene.sources]
    .filter((s) => s.visible)
    .sort((a, b) => a.transform.zIndex - b.transform.zIndex);

  return ordered.map((src, idx) => {
    const isMediaCapture =
      src.kind === 'CameraFeed' ||
      src.kind === 'DisplayCapture' ||
      src.kind === 'ImageBackdrop' ||
      src.kind === 'GridOverlay';
    return {
      passIndex: idx + 1,
      sourceId: src.id,
      sourceName: src.name,
      shaderPipeline:
        src.kind === 'AudioVisualizer'
          ? 'blood_spectrum_compute_v1'
          : src.kind === 'LowerThird' || src.kind === 'CountdownClock'
            ? 'blood_sdf_glyph_quad_v1'
            : 'blood_textured_quad_srgb_v1',
      zeroCopyInput: isMediaCapture ? backend.zeroCopyHandle : 'UniformRingSlice (256B)',
      viewportRect: `${src.transform.x}, ${src.transform.y} · ${src.transform.width}×${src.transform.height}`,
      blendMode: src.transform.opacityPct < 100 ? `Premultiplied (${src.transform.opacityPct}%)` : 'Opaque / AlphaOver',
    };
  });
}

export function toggleSourceVisibility(scene: BroadcastScene, sourceId: string): BroadcastScene {
  return {
    ...scene,
    sources: scene.sources.map((src) =>
      src.id === sourceId ? { ...src, visible: !src.visible } : src
    ),
  };
}

export function toggleSourceLock(scene: BroadcastScene, sourceId: string): BroadcastScene {
  return {
    ...scene,
    sources: scene.sources.map((src) =>
      src.id === sourceId ? { ...src, locked: !src.locked } : src
    ),
  };
}

export function reorderSource(
  scene: BroadcastScene,
  sourceId: string,
  direction: 'up' | 'down'
): BroadcastScene {
  const sorted = [...scene.sources].sort((a, b) => a.transform.zIndex - b.transform.zIndex);
  const idx = sorted.findIndex((s) => s.id === sourceId);
  if (idx === -1) return scene;
  const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return scene;

  const next = [...sorted];
  const temp = next[idx];
  next[idx] = next[swapIdx];
  next[swapIdx] = temp;

  return {
    ...scene,
    sources: next.map((src, i) => ({
      ...src,
      transform: { ...src.transform, zIndex: i },
    })),
  };
}

export function addSourceToScene(
  scene: BroadcastScene,
  name: string,
  kind: SourceKind,
  headline = '',
  subline = ''
): { scene: BroadcastScene; createdId: string } {
  const cleanName = name.trim() || `${kind} Layer`;
  const maxZ = scene.sources.reduce((acc, s) => Math.max(acc, s.transform.zIndex), -1);
  const createdId = `src-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const defaultRect =
    kind === 'LowerThird'
      ? { x: 72, y: 830, width: 860, height: 140 }
      : kind === 'CameraFeed'
        ? { x: 1400, y: 60, width: 460, height: 270 }
        : kind === 'CountdownClock'
          ? { x: 240, y: 310, width: 1440, height: 320 }
          : kind === 'AudioVisualizer'
            ? { x: 140, y: 860, width: 1640, height: 110 }
            : { x: 120, y: 120, width: 1280, height: 720 };

  const newSource: SceneSource = {
    id: createdId,
    name: cleanName,
    kind,
    visible: true,
    locked: false,
    transform: {
      ...defaultRect,
      opacityPct: 100,
      zIndex: maxZ + 1,
    },
    headline: headline.trim() || (kind === 'LowerThird' ? cleanName : 'Open Bloodcast Layer'),
    subline: subline.trim() || 'Native Blood GPU Source',
    assetUrl: kind === 'CameraFeed' ? ASSET_PRESENTER_CAM : kind === 'ImageBackdrop' ? ASSET_STARTING_SOON : undefined,
    accentHex: '#C82333',
  };

  return {
    scene: {
      ...scene,
      sources: [...scene.sources, newSource],
    },
    createdId,
  };
}

export function deleteSourceFromScene(scene: BroadcastScene, sourceId: string): BroadcastScene {
  const remaining = scene.sources
    .filter((s) => s.id !== sourceId)
    .sort((a, b) => a.transform.zIndex - b.transform.zIndex)
    .map((s, idx) => ({ ...s, transform: { ...s.transform, zIndex: idx } }));
  return { ...scene, sources: remaining };
}

export function updateSourceProps(
  scene: BroadcastScene,
  sourceId: string,
  patch: Partial<Pick<SceneSource, 'name' | 'headline' | 'subline'>> & { opacityPct?: number }
): BroadcastScene {
  return {
    ...scene,
    sources: scene.sources.map((src) => {
      if (src.id !== sourceId) return src;
      const nextOpacity =
        patch.opacityPct !== undefined
          ? Math.max(0, Math.min(100, Math.round(patch.opacityPct)))
          : src.transform.opacityPct;
      return {
        ...src,
        name: patch.name !== undefined ? patch.name : src.name,
        headline: patch.headline !== undefined ? patch.headline : src.headline,
        subline: patch.subline !== undefined ? patch.subline : src.subline,
        transform: {
          ...src.transform,
          opacityPct: nextOpacity,
        },
      };
    }),
  };
}

export function volumePctToDb(volumePct: number, muted: boolean): number {
  if (muted || volumePct <= 0) return -60;
  const clamped = Math.max(0, Math.min(100, volumePct));
  return Number((-(100 - clamped) * 0.6).toFixed(1));
}

export function formatDbLabel(volumePct: number, muted: boolean): string {
  if (muted || volumePct <= 0) return '-inf dB';
  const db = volumePctToDb(volumePct, false);
  return `${db.toFixed(1)} dB`;
}

export function serializeSceneToObsJson(scene: BroadcastScene): string {
  const obsPayload = {
    current_scene: scene.name,
    current_program_scene: scene.name,
    name: `Open Bloodcast — ${scene.name}`,
    _bloodcast_research_meta: {
      experimental: true,
      research_only: true,
      upstream_repo: scene.upstreamRepo,
      upstream_license: scene.upstreamLicense,
    },
    sources: scene.sources.map((src) => ({
      name: src.name,
      id: `bloodcast_${src.kind.toLowerCase()}`,
      enabled: src.visible,
      locked: src.locked,
      settings: {
        headline: src.headline,
        subline: src.subline,
        opacity_pct: src.transform.opacityPct,
      },
      bounds: {
        x: src.transform.width,
        y: src.transform.height,
      },
      pos: {
        x: src.transform.x,
        y: src.transform.y,
      },
    })),
  };
  return JSON.stringify(obsPayload, null, 2);
}

export function serializeSceneToBloodCode(scene: BroadcastScene): string {
  const fnName = scene.id.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase();
  const sourcesCode = scene.sources
    .map(
      (src) => `            bloodcast_core.SceneSource {
                id: "${src.id.replace(/"/g, '\\"')}"
                name: "${src.name.replace(/"/g, '\\"')}"
                kind: .${src.kind}
                visible: ${src.visible}
                locked: ${src.locked}
                transform: bloodcast_core.Transform { x: ${src.transform.x}, y: ${src.transform.y}, width: ${src.transform.width}, height: ${src.transform.height}, opacity_pct: ${src.transform.opacityPct}, z_index: ${src.transform.zIndex} }
                headline: "${src.headline.replace(/"/g, '\\"')}"
                subline: "${src.subline.replace(/"/g, '\\"')}"
            }`
    )
    .join('\n');

  return `/// Generated by Open Bloodcast Software (Experimental Research Build)
/// Adapted from ${scene.upstreamRepo} (${scene.upstreamLicense})
namespace bloodcast_scenes

pub fn scene_${fnName}() -> bloodcast_core.BroadcastScene {
    bloodcast_core.BroadcastScene {
        id: "${scene.id}"
        name: "${scene.name.replace(/"/g, '\\"')}"
        category: "${scene.category}"
        upstream_repo: "${scene.upstreamRepo}"
        upstream_license: "${scene.upstreamLicense}"
        transition: .${scene.transition}
        transition_ms: ${scene.transitionMs}
        sources: [
${sourcesCode}
        ]
    }
}
`;
}

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatBytesMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}
