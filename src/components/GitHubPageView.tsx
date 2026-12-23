import { useState } from 'react';
import { AlertTriangle, Check, Copy, Download, ExternalLink, FileText } from 'lucide-react';
import { GITHUB_README_CONTENT } from '../lib/bloodSources';
import type { BroadcastScene } from '../types/studio';

interface GitHubPageViewProps {
  scenes: BroadcastScene[];
  onOpenBloodSource: () => void;
}

export function GitHubPageView({ scenes, onOpenBloodSource }: GitHubPageViewProps) {
  const [showRawMarkdown, setShowRawMarkdown] = useState(false);
  const [copiedReadme, setCopiedReadme] = useState(false);

  const handleCopyReadme = () => {
    navigator.clipboard?.writeText(GITHUB_README_CONTENT).catch(() => {});
    setCopiedReadme(true);
    window.setTimeout(() => setCopiedReadme(false), 1800);
  };

  const handleDownloadReadme = () => {
    const blob = new Blob([GITHUB_README_CONTENT], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 space-y-8">
      {/* Header bar */}
      <div className="flex flex-col gap-4 border-b border-[#232938] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#8892A6]">
            <span>Repository Page Preview</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">README.md</span>
            <span aria-hidden="true">·</span>
            <span>Research & Experimental Only</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Open Bloodcast Software — GitHub Page
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRawMarkdown((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-2 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] whitespace-nowrap cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showRawMarkdown ? 'Rendered Preview' : 'Raw README.md'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyReadme}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-2 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] whitespace-nowrap cursor-pointer"
          >
            {copiedReadme ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy README.md</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadReadme}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#C82333] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#A71D2A] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download README.md</span>
          </button>
        </div>
      </div>

      {/* Prominent Experimental & Research-Only Notice */}
      <section
        aria-label="Experimental research warning"
        className="rounded-lg border border-[#D97706]/50 bg-[#1B1610] p-6 space-y-3"
      >
        <div className="flex items-center gap-2.5 text-[#FBBF24]">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold">
            Avertissement — Projet expérimental & recherche uniquement (Experimental & Research-Only)
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#E6DFD5]">
          <strong>Open Bloodcast Software</strong> est un prototype strictement expérimental conçu
          uniquement pour la recherche en ingénierie systèmes, la sécurité mémoire sans blocs{' '}
          <code className="font-mono text-xs text-white">unsafe</code> et le compositing GPU natif
          en langage{' '}
          <a
            href="https://github.com/anomalyco/blood"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[#D97706] underline-offset-2 hover:text-white"
          >
            Blood (0.0.19 pré-alpha)
          </a>
          .
        </p>
        <ul className="list-disc pl-5 text-sm leading-relaxed text-[#CFC6B9] space-y-1">
          <li>
            <strong>Ne pas utiliser en production</strong> ni pour des diffusions critiques en
            direct.
          </li>
          <li>
            Le compilateur Blood pré-1.0 ne garantit pas encore la stabilité ABI ou la
            rétrocompatibilité, et ses sous-systèmes réseau/crypto restent non audités.
          </li>
          <li>
            Ce dépôt sert de base d&apos;étude et d&apos;expérimentation autour des concepts
            d&apos;OBS Studio portés vers une gestion GPU zéro-copie Windows (D3D12), Linux (Vulkan)
            et macOS (Metal).
          </li>
        </ul>
      </section>

      {showRawMarkdown ? (
        <div className="overflow-hidden rounded-lg border border-[#232938] bg-[#0E121A]">
          <div className="border-b border-[#232938] px-4 py-2.5 font-mono text-xs text-[#8892A6]">
            /README.md (source prête pour GitHub)
          </div>
          <pre className="max-h-[640px] overflow-auto p-5 font-mono text-xs leading-6 text-[#E2E8F0] whitespace-pre-wrap">
            {GITHUB_README_CONTENT}
          </pre>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Architecture Overview */}
          <section className="rounded-lg border border-[#232938] bg-[#12161F] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Objectifs de recherche & architecture native
              </h2>
              <button
                type="button"
                onClick={onOpenBloodSource}
                className="text-xs font-medium text-[#F87171] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Explorer le workspace Blood →
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-md border border-[#1E2433] bg-[#0E121A] p-4 space-y-1.5">
                <div className="font-display text-sm font-semibold text-white">
                  Windows · Direct3D 12
                </div>
                <p className="text-xs leading-relaxed text-[#9BA4B5]">
                  Capture DXGI Desktop Duplication &amp; handles partagés NT zéro-copie vers NVENC,
                  AMF ou QuickSync.
                </p>
              </div>
              <div className="rounded-md border border-[#1E2433] bg-[#0E121A] p-4 space-y-1.5">
                <div className="font-display text-sm font-semibold text-white">
                  Linux · Vulkan 1.3
                </div>
                <p className="text-xs leading-relaxed text-[#9BA4B5]">
                  PipeWire + XDG ScreenCast Portal avec import direct DMA-BUF et encodage matériel
                  VA-API / Vulkan Video.
                </p>
              </div>
              <div className="rounded-md border border-[#1E2433] bg-[#0E121A] p-4 space-y-1.5">
                <div className="font-display text-sm font-semibold text-white">
                  macOS · Metal 3
                </div>
                <p className="text-xs leading-relaxed text-[#9BA4B5]">
                  ScreenCaptureKit et textures unifiées IOSurface sans copie PCIe sur Apple Silicon,
                  sortie VideoToolbox.
                </p>
              </div>
            </div>
          </section>

          {/* Open-Source Scene Attribution Table */}
          <section className="rounded-lg border border-[#232938] bg-[#12161F] overflow-hidden">
            <div className="border-b border-[#232938] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-white">
                Scènes open-source adaptées &amp; attributions GitHub
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1D2230] text-[#8892A6]">
                    <th className="px-6 py-3 font-medium">Scène Bloodcast</th>
                    <th className="px-6 py-3 font-medium">Dépôt d&apos;origine</th>
                    <th className="px-6 py-3 font-medium">Licence</th>
                    <th className="px-6 py-3 font-medium">Adaptation native</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A202D]">
                  {scenes.map((scene) => (
                    <tr key={scene.id} className="hover:bg-[#171C27]">
                      <td className="px-6 py-3.5 font-medium text-white">{scene.name}</td>
                      <td className="px-6 py-3.5 font-mono">
                        <a
                          href={scene.upstreamUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white underline decoration-[#3A4358] underline-offset-2"
                        >
                          <span>{scene.upstreamRepo}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="px-6 py-3.5 text-[#9BA4B5]">{scene.upstreamLicense}</td>
                      <td className="px-6 py-3.5 text-[#9BA4B5] max-w-md">{scene.adaptationNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Build Commands Block */}
          <section className="rounded-lg border border-[#232938] bg-[#12161F] p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">
              Vérification &amp; compilation Blood (0.0.19)
            </h2>
            <pre className="overflow-x-auto rounded-md border border-[#1E2433] bg-[#0B0D11] p-4 font-mono text-xs leading-6 text-[#E2E8F0]">
              <code>{`# Vérification complète du workspace et exécution des 11 tests natifs Blood
blood check
blood lint
blood test --engine vm

# Compilation croisée (nécessite Clang 16+ et le SDK de la plateforme cible)
blood build bloodcast_studio.main --target x86_64-unknown-linux-gnu -o dist/bloodcast-linux-x64
blood build bloodcast_studio.main --target aarch64-apple-darwin -o dist/bloodcast-macos-arm64
blood build bloodcast_studio.main --target x86_64-pc-windows-msvc -o dist/bloodcast-win-x64.exe`}</code>
            </pre>
          </section>
        </div>
      )}
    </main>
  );
}
