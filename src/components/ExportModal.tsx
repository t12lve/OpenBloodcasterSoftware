import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { BroadcastScene } from '../types/studio';
import { serializeSceneToBloodCode, serializeSceneToObsJson } from '../lib/studioEngine';

interface ExportModalProps {
  scene: BroadcastScene | null;
  onClose: () => void;
}

export function ExportModal({ scene, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<'blood' | 'obs-json'>('blood');
  const [copied, setCopied] = useState(false);

  if (!scene) return null;

  const content =
    format === 'blood' ? serializeSceneToBloodCode(scene) : serializeSceneToObsJson(scene);
  const filename =
    format === 'blood' ? `scene_${scene.id.replace(/-/g, '_')}.blood` : `bloodcast-${scene.id}.obs.json`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-[#2A3245] bg-[#12161F] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#232938] px-5 py-4">
          <div>
            <h2 id="export-modal-title" className="font-display text-base font-semibold text-white">
              Export Scene · {scene.name}
            </h2>
            <p className="text-xs text-[#8892A6] mt-0.5">
              Adapted from {scene.upstreamRepo} ({scene.upstreamLicense})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded p-1.5 text-[#9BA4B5] hover:bg-[#1C2230] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[#1D2230] px-5 py-3">
          <div className="flex items-center gap-1 rounded-md border border-[#232938] bg-[#0B0D11] p-1">
            <button
              type="button"
              onClick={() => setFormat('blood')}
              className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
                format === 'blood' ? 'bg-[#222939] text-white' : 'text-[#9BA4B5] hover:text-white'
              }`}
            >
              Native Blood (.blood)
            </button>
            <button
              type="button"
              onClick={() => setFormat('obs-json')}
              className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
                format === 'obs-json'
                  ? 'bg-[#222939] text-white'
                  : 'text-[#9BA4B5] hover:text-white'
              }`}
            >
              OBS Scene JSON (.json)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#C82333] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A71D2A] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <pre className="flex-1 overflow-auto bg-[#0B0D11] p-5 font-mono text-xs leading-6 text-[#E2E8F0]">
          <code>{content}</code>
        </pre>
      </div>
    </div>
  );
}
