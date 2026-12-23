import { RotateCcw, X } from 'lucide-react';
import type { GpuBackendId, StudioSettings } from '../types/studio';
import { GPU_BACKENDS } from '../lib/studioEngine';

interface SettingsModalProps {
  open: boolean;
  settings: StudioSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<StudioSettings>) => void;
  onResetWorkspace: () => void;
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onUpdateSettings,
  onResetWorkspace,
}: SettingsModalProps) {
  if (!open) return null;

  const backend = GPU_BACKENDS[settings.backend];

  const handleBackendChange = (nextId: GpuBackendId) => {
    onUpdateSettings({
      backend: nextId,
      encoder: GPU_BACKENDS[nextId].defaultEncoder,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-lg border border-[#2A3245] bg-[#12161F] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#232938] px-5 py-4">
          <h2 id="settings-modal-title" className="font-display text-base font-semibold text-white">
            Studio &amp; GPU Output Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded p-1.5 text-[#9BA4B5] hover:bg-[#1C2230] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm">
          <div>
            <label htmlFor="settings-backend" className="block text-xs text-[#9BA4B5] mb-1.5">
              Target OS Native GPU Backend
            </label>
            <select
              id="settings-backend"
              value={settings.backend}
              onChange={(e) => handleBackendChange(e.target.value as GpuBackendId)}
              className="w-full rounded-md border border-[#2A3245] bg-[#0B0D11] px-3 py-2 text-xs text-white focus:border-[#C82333] focus:outline-none"
            >
              <option value="windows-dx12">Windows 10/11 · Direct3D 12 + DXGI</option>
              <option value="linux-vulkan">Linux · Vulkan 1.3 + PipeWire DMA-BUF</option>
              <option value="macos-metal">macOS 15+ · Metal 3 + ScreenCaptureKit</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-res" className="block text-xs text-[#9BA4B5] mb-1.5">
                Canvas Resolution
              </label>
              <select
                id="settings-res"
                value={settings.resolution}
                onChange={(e) =>
                  onUpdateSettings({
                    resolution: e.target.value as StudioSettings['resolution'],
                  })
                }
                className="w-full rounded-md border border-[#2A3245] bg-[#0B0D11] px-3 py-2 text-xs text-white focus:border-[#C82333] focus:outline-none"
              >
                <option value="1920x1080">1920 × 1080 (Full HD)</option>
                <option value="2560x1440">2560 × 1440 (QHD)</option>
                <option value="3840x2160">3840 × 2160 (4K UHD)</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-fps" className="block text-xs text-[#9BA4B5] mb-1.5">
                Frame Rate
              </label>
              <select
                id="settings-fps"
                value={settings.fps}
                onChange={(e) =>
                  onUpdateSettings({ fps: Number(e.target.value) as 30 | 60 })
                }
                className="w-full rounded-md border border-[#2A3245] bg-[#0B0D11] px-3 py-2 text-xs text-white focus:border-[#C82333] focus:outline-none"
              >
                <option value={60}>60 FPS (Zero-Copy)</option>
                <option value={30}>30 FPS</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-encoder" className="block text-xs text-[#9BA4B5] mb-1.5">
                Hardware Video Encoder
              </label>
              <select
                id="settings-encoder"
                value={settings.encoder}
                onChange={(e) => onUpdateSettings({ encoder: e.target.value })}
                className="w-full rounded-md border border-[#2A3245] bg-[#0B0D11] px-3 py-2 text-xs text-white focus:border-[#C82333] focus:outline-none"
              >
                {backend.availableEncoders.map((enc) => (
                  <option key={enc} value={enc}>
                    {enc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="settings-bitrate" className="block text-xs text-[#9BA4B5] mb-1.5">
                Target Bitrate (Kbps)
              </label>
              <input
                id="settings-bitrate"
                type="number"
                min={1500}
                max={35000}
                step={500}
                value={settings.bitrateKbps}
                onChange={(e) =>
                  onUpdateSettings({
                    bitrateKbps: Math.max(1500, Math.min(35000, Number(e.target.value) || 6500)),
                  })
                }
                className="w-full rounded-md border border-[#2A3245] bg-[#0B0D11] px-3 py-2 font-mono text-xs text-white focus:border-[#C82333] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#232938] px-5 py-4">
          <button
            type="button"
            onClick={() => {
              onResetWorkspace();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3245] px-3 py-2 text-xs text-[#CBD5E1] hover:border-[#3D4761] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default Scenes</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#C82333] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A71D2A] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
