import workspaceBlood from '../../workspace.blood?raw';
import corePackageBlood from '../../bloodcast/core/package.blood?raw';
import coreSceneBlood from '../../bloodcast/core/scene.blood?raw';
import coreTestsBlood from '../../bloodcast/core/core_tests.blood?raw';
import gpuPackageBlood from '../../bloodcast/gpu/package.blood?raw';
import gpuDeviceBlood from '../../bloodcast/gpu/device.blood?raw';
import gpuWindowsBlood from '../../bloodcast/gpu/windows_dx12.blood?raw';
import gpuLinuxBlood from '../../bloodcast/gpu/linux_vulkan.blood?raw';
import gpuMacosBlood from '../../bloodcast/gpu/macos_metal.blood?raw';
import gpuTestsBlood from '../../bloodcast/gpu/gpu_tests.blood?raw';
import scenesPackageBlood from '../../bloodcast/scenes/package.blood?raw';
import scenesPresetsBlood from '../../bloodcast/scenes/presets.blood?raw';
import scenesTestsBlood from '../../bloodcast/scenes/presets_tests.blood?raw';
import studioPackageBlood from '../../bloodcast/studio/package.blood?raw';
import studioMainBlood from '../../bloodcast/studio/main.blood?raw';
import buildScriptSh from '../../bloodcast/build-all-platforms.sh?raw';
import githubReadmeMd from '../../README.md?raw';

export interface BloodSourceFile {
  path: string;
  packageName: string;
  summary: string;
  language: 'blood' | 'bash' | 'markdown';
  content: string;
}

export const GITHUB_README_CONTENT = githubReadmeMd;

export const BLOOD_SOURCE_FILES: BloodSourceFile[] = [
  {
    path: 'workspace.blood',
    packageName: 'Workspace',
    summary: 'Root Blood 0.0.19 workspace manifest registering all 4 native packages.',
    language: 'blood',
    content: workspaceBlood,
  },
  {
    path: 'bloodcast/core/scene.blood',
    packageName: 'bloodcast_core',
    summary: 'Native Blood port of libobs scene graph, source transforms, and EBU R128 audio mixer math.',
    language: 'blood',
    content: coreSceneBlood,
  },
  {
    path: 'bloodcast/core/core_tests.blood',
    packageName: 'bloodcast_core',
    summary: 'Unit tests verifying transforms, visibility counts, opacity clamping, and audio millibels.',
    language: 'blood',
    content: coreTestsBlood,
  },
  {
    path: 'bloodcast/core/package.blood',
    packageName: 'bloodcast_core',
    summary: 'Core package manifest.',
    language: 'blood',
    content: corePackageBlood,
  },
  {
    path: 'bloodcast/gpu/device.blood',
    packageName: 'bloodcast_gpu',
    summary: 'Zero-unsafe GPU primitives: 256B RowLayout, generational GpuFence, triple-buffered FrameRing.',
    language: 'blood',
    content: gpuDeviceBlood,
  },
  {
    path: 'bloodcast/gpu/windows_dx12.blood',
    packageName: 'bloodcast_gpu',
    summary: 'Windows 10/11 Direct3D 12 + DXGI Desktop Duplication & NVENC zero-copy shared NT handle backend.',
    language: 'blood',
    content: gpuWindowsBlood,
  },
  {
    path: 'bloodcast/gpu/linux_vulkan.blood',
    packageName: 'bloodcast_gpu',
    summary: 'Linux Vulkan 1.3 + PipeWire XDG ScreenCast Portal & DMA-BUF external memory backend.',
    language: 'blood',
    content: gpuLinuxBlood,
  },
  {
    path: 'bloodcast/gpu/macos_metal.blood',
    packageName: 'bloodcast_gpu',
    summary: 'macOS 15+ Apple Silicon Metal 3 + ScreenCaptureKit IOSurface unified memory backend.',
    language: 'blood',
    content: gpuMacosBlood,
  },
  {
    path: 'bloodcast/gpu/gpu_tests.blood',
    packageName: 'bloodcast_gpu',
    summary: 'Unit tests for 256B pitch alignment, triple-buffer backpressure, and OS backend profiles.',
    language: 'blood',
    content: gpuTestsBlood,
  },
  {
    path: 'bloodcast/gpu/package.blood',
    packageName: 'bloodcast_gpu',
    summary: 'GPU package manifest.',
    language: 'blood',
    content: gpuPackageBlood,
  },
  {
    path: 'bloodcast/scenes/presets.blood',
    packageName: 'bloodcast_scenes',
    summary: '5 open-source OBS scene collections adapted into zero-CEF native Blood scene definitions.',
    language: 'blood',
    content: scenesPresetsBlood,
  },
  {
    path: 'bloodcast/scenes/presets_tests.blood',
    packageName: 'bloodcast_scenes',
    summary: 'Unit tests verifying bundled scene integrity and std.Json export attribution.',
    language: 'blood',
    content: scenesTestsBlood,
  },
  {
    path: 'bloodcast/scenes/package.blood',
    packageName: 'bloodcast_scenes',
    summary: 'Scenes package manifest.',
    language: 'blood',
    content: scenesPackageBlood,
  },
  {
    path: 'bloodcast/studio/main.blood',
    packageName: 'bloodcast_studio',
    summary: 'Native executable entry point selecting OS GPU backend and booting bundled scenes.',
    language: 'blood',
    content: studioMainBlood,
  },
  {
    path: 'bloodcast/studio/package.blood',
    packageName: 'bloodcast_studio',
    summary: 'Studio binary package manifest.',
    language: 'blood',
    content: studioPackageBlood,
  },
  {
    path: 'bloodcast/build-all-platforms.sh',
    packageName: 'Build',
    summary: 'Cross-platform verification and build script for Windows, Linux, and macOS targets.',
    language: 'bash',
    content: buildScriptSh,
  },
];
