import { useState } from 'react';
import { Check, Copy, Cpu, Layers, RotateCcw } from 'lucide-react';
import type { BroadcastScene, GpuBackendId, StudioSettings } from '../types/studio';
import {
  GPU_BACKENDS,
  buildRenderPassPlan,
  computeGpuRowLayout,
  formatBytesMb,
  parseResolution,
} from '../lib/studioEngine';

interface GpuPipelineViewProps {
  activeScene: BroadcastScene;
  settings: StudioSettings;
  onSelectBackend: (backend: GpuBackendId) => void;
  onInspectModule: (filePath: string) => void;
}

const BACKEND_LIST: GpuBackendId[] = ['windows-dx12', 'linux-vulkan', 'macos-metal'];

export function GpuPipelineView({
  activeScene,
  settings,
  onSelectBackend,
  onInspectModule,
}: GpuPipelineViewProps) {
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Interactive triple-buffered FrameRing simulation mirroring bloodcast/gpu/device.blood
  const [ringEpoch, setRingEpoch] = useState(1);
  const [nextSerial, setNextSerial] = useState(4);
  const [completedSerial, setCompletedSerial] = useState(2);
  const [ringMessage, setRingMessage] = useState(
    '2 frames currently executing on GPU; 1 slot free in triple-buffered ring.'
  );

  const profile = GPU_BACKENDS[settings.backend];
  const { width, height } = parseResolution(settings.resolution);
  const rowLayout = computeGpuRowLayout(width, height, 4, profile.rowAlignBytes);
  const renderPasses = buildRenderPassPlan(activeScene, profile);

  const submitted = nextSerial - 1;
  const inFlight = Math.max(0, submitted - completedSerial);

  const handleSubmitFrame = () => {
    if (inFlight >= profile.ringSlots) {
      setRingMessage(
        `Backpressure engaged: all ${profile.ringSlots} FrameRing slots busy. Retire a GPU fence before submitting.`
      );
      return;
    }
    const fenceSerial = nextSerial;
    setNextSerial((s) => s + 1);
    setRingMessage(
      `Acquired GpuFence { epoch: ${ringEpoch}, device_gen: 7, serial: ${fenceSerial} } for ${profile.shortLabel}.`
    );
  };

  const handleCompleteFence = () => {
    if (inFlight <= 0) {
      setRingMessage('GPU queue idle: no in-flight fences pending completion.');
      return;
    }
    const retired = completedSerial + 1;
    setCompletedSerial(retired);
    setRingMessage(
      `Retired GpuFence serial ${retired} (epoch ${ringEpoch}). Staging slice reclaimed safely.`
    );
  };

  const handleDeviceReset = () => {
    const nextEpoch = ringEpoch + 1;
    setRingEpoch(nextEpoch);
    setNextSerial(1);
    setCompletedSerial(0);
    setRingMessage(
      `Device lost recovery: bumped LeaseTracker epoch to ${nextEpoch}; delayed fences from prior epoch rejected.`
    );
  };

  const handleCopyCommand = () => {
    navigator.clipboard?.writeText(profile.buildCommand).catch(() => {});
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-8">
      {/* Header & Cross-Platform OS Switcher */}
      <div className="flex flex-col gap-4 border-b border-[#232938] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Native Cross-Platform GPU Pipeline
          </h1>
          <p className="text-sm leading-relaxed text-[#9BA4B5]">
            Zero-unsafe Blood GPU architecture targeting Direct3D 12 on Windows, Vulkan 1.3 on
            Linux, and Metal 3 on macOS with 256-byte row alignment and generational frame fences.
          </p>
        </div>

        <div
          role="group"
          aria-label="Target operating system GPU backend"
          className="flex flex-wrap items-center gap-1 rounded-md border border-[#232938] bg-[#12161F] p-1"
        >
          {BACKEND_LIST.map((id) => {
            const item = GPU_BACKENDS[id];
            const active = settings.backend === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectBackend(id)}
                aria-pressed={active}
                className={`rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C82333] text-white'
                    : 'text-[#9BA4B5] hover:bg-[#1B2231] hover:text-white'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Tabular Hardware Metrics Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-5 space-y-1.5">
          <div className="text-xs text-[#8892A6]">Target Triple & Graphics API</div>
          <div className="font-mono text-sm font-semibold text-white">{profile.targetTriple}</div>
          <div className="text-xs text-[#9BA4B5]">{profile.graphicsApi}</div>
        </div>

        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-5 space-y-1.5">
          <div className="text-xs text-[#8892A6]">Zero-Copy Surface Handle</div>
          <div className="font-mono text-sm font-semibold text-white">
            {profile.zeroCopyHandle}
          </div>
          <div className="text-xs text-[#9BA4B5]">{profile.captureApi}</div>
        </div>

        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-5 space-y-1.5">
          <div className="text-xs text-[#8892A6]">
            Aligned Row Pitch ({settings.resolution} RGBA8)
          </div>
          <div className="font-mono tabular-nums text-sm font-semibold text-white">
            {rowLayout ? `${rowLayout.bytesPerRow.toLocaleString()} bytes` : '—'}
          </div>
          <div className="font-mono tabular-nums text-xs text-[#9BA4B5]">
            Triple-Buffer VRAM: {rowLayout ? formatBytesMb(rowLayout.tripleBufferBytes) : '—'}
          </div>
        </div>

        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-5 space-y-1.5">
          <div className="text-xs text-[#8892A6]">Hardware Encoder & Color Space</div>
          <div className="text-sm font-semibold text-white">{settings.encoder}</div>
          <div className="text-xs text-[#9BA4B5]">{profile.colorSpace}</div>
        </div>
      </div>

      {/* Split Section: Backend Details + Interactive FrameRing Fence Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-6 space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {profile.osName} Backend Architecture
              </h2>
              <p className="text-xs text-[#8892A6] mt-0.5">
                Native Blood module: {profile.bloodModulePath}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onInspectModule(profile.bloodModulePath)}
              className="rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] hover:text-white whitespace-nowrap cursor-pointer"
            >
              Open Blood Module
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[#CBD5E1]">{profile.notes}</p>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#8892A6]">
              <span>Cross-Compilation Command (Blood 0.0.19)</span>
              <button
                type="button"
                onClick={handleCopyCommand}
                className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                {copiedCmd ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy command</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-md border border-[#1E2433] bg-[#0B0D11] p-3.5 font-mono text-xs text-[#E2E8F0]">
              <code>{profile.buildCommand}</code>
            </pre>
          </div>

          <div className="border-t border-[#1D2230] pt-4 text-xs text-[#9BA4B5] flex flex-wrap gap-x-6 gap-y-2">
            <span>Row Alignment: {profile.rowAlignBytes} bytes</span>
            <span>FrameRing Slots: {profile.ringSlots}</span>
            <span>Encoders: {profile.availableEncoders.join(' · ')}</span>
          </div>
        </div>

        {/* Interactive Generational FrameRing Simulator */}
        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-6 space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                FrameRing Fence Scheduler
              </h2>
              <p className="text-xs text-[#8892A6] mt-0.5">
                Interactive model of bloodcast_gpu.FrameRing
              </p>
            </div>
            <Cpu className="h-4 w-4 text-[#8892A6]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((slot) => {
              const busy = slot < inFlight;
              const slotSerial = completedSerial + slot + 1;
              return (
                <div
                  key={slot}
                  className={`rounded-md border p-3.5 text-center space-y-1 ${
                    busy
                      ? 'border-[#C82333]/60 bg-[#C82333]/10'
                      : 'border-[#232938] bg-[#0E121A]'
                  }`}
                >
                  <div className="font-mono text-[11px] text-[#8892A6]">Slot {slot}</div>
                  <div className="font-mono tabular-nums text-xs font-semibold text-white">
                    {busy ? `Fence #${slotSerial}` : 'Idle'}
                  </div>
                  <div className="text-[11px] text-[#9BA4B5]">
                    {busy ? 'GPU Busy' : 'Ready'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#CBD5E1] border-y border-[#1D2230] py-2.5">
            <span>Epoch: {ringEpoch}</span>
            <span>
              In-Flight: {inFlight}/{profile.ringSlots}
            </span>
            <span>Retired: #{completedSerial}</span>
          </div>

          <p className="text-xs leading-relaxed text-[#9BA4B5] min-h-[2.5rem]">{ringMessage}</p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSubmitFrame}
              className="flex-1 rounded-md bg-[#C82333] px-3 py-2 text-xs font-semibold text-white hover:bg-[#A71D2A] whitespace-nowrap cursor-pointer"
            >
              Submit Frame
            </button>
            <button
              type="button"
              onClick={handleCompleteFence}
              className="flex-1 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-2 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] whitespace-nowrap cursor-pointer"
            >
              Retire Fence
            </button>
            <button
              type="button"
              onClick={handleDeviceReset}
              aria-label="Simulate GPU device lost epoch bump"
              title="Simulate Device Reset (Epoch Bump)"
              className="rounded-md border border-[#2A3245] bg-[#181E2B] p-2 text-[#9BA4B5] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Scene GPU Render Pass Table */}
      <div className="rounded-lg border border-[#232938] bg-[#12161F]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232938] px-5 py-4">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#9BA4B5]" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-white">
              Active Scene Render Pass Plan · {activeScene.name}
            </h2>
          </div>
          <span className="font-mono tabular-nums text-xs text-[#8892A6]">
            {renderPasses.length} active GPU draw calls
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1D2230] text-[#8892A6]">
                <th className="px-5 py-3 font-medium">Pass</th>
                <th className="px-5 py-3 font-medium">Source Layer</th>
                <th className="px-5 py-3 font-medium">Shader Pipeline</th>
                <th className="px-5 py-3 font-medium">Surface Binding</th>
                <th className="px-5 py-3 font-medium">Viewport Rect</th>
                <th className="px-5 py-3 font-medium text-right">Blend Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A202D]">
              {renderPasses.map((pass) => (
                <tr key={pass.sourceId} className="hover:bg-[#171C27]">
                  <td className="px-5 py-3 font-mono tabular-nums text-[#9BA4B5]">
                    #{String(pass.passIndex).padStart(2, '0')}
                  </td>
                  <td className="px-5 py-3 font-medium text-white">{pass.sourceName}</td>
                  <td className="px-5 py-3 font-mono text-[#CBD5E1]">{pass.shaderPipeline}</td>
                  <td className="px-5 py-3 font-mono text-[#9BA4B5]">{pass.zeroCopyInput}</td>
                  <td className="px-5 py-3 font-mono tabular-nums text-[#9BA4B5]">
                    {pass.viewportRect}
                  </td>
                  <td className="px-5 py-3 text-right text-[#CBD5E1]">{pass.blendMode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
