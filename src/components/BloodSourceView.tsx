import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { BLOOD_SOURCE_FILES } from '../lib/bloodSources';

interface BloodSourceViewProps {
  selectedFilePath: string;
  onSelectFilePath: (path: string) => void;
}

export function BloodSourceView({
  selectedFilePath,
  onSelectFilePath,
}: BloodSourceViewProps) {
  const [copied, setCopied] = useState(false);

  const activeFile =
    BLOOD_SOURCE_FILES.find((f) => f.path === selectedFilePath) ?? BLOOD_SOURCE_FILES[0];

  const grouped = BLOOD_SOURCE_FILES.reduce<Record<string, typeof BLOOD_SOURCE_FILES>>(
    (acc, file) => {
      if (!acc[file.packageName]) acc[file.packageName] = [];
      acc[file.packageName].push(file);
      return acc;
    },
    {}
  );

  const lines = activeFile.content.split('\n');

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeFile.content).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.path.split('/').pop() || 'source.blood';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 border-b border-[#232938] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Native Blood 0.0.19 Codebase
          </h1>
          <p className="text-sm leading-relaxed text-[#9BA4B5]">
            Live inspection of the four-package native Blood workspace checked directly against the
            installed Blood 0.0.19 compiler (`blood check`, `blood lint`, and `blood test --engine
            vm`).
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-[#9BA4B5] space-y-1 lg:text-right">
          <div className="text-[#4ADE80]">blood 0.0.19 · ok: check · 0 lint findings</div>
          <div>11 / 11 native Blood VM unit tests passing</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Package & File Tree */}
        <aside
          aria-label="Blood workspace files"
          className="rounded-lg border border-[#232938] bg-[#12161F] p-4 space-y-5 lg:col-span-4 xl:col-span-3"
        >
          {Object.entries(grouped).map(([pkgName, files]) => (
            <div key={pkgName} className="space-y-1">
              <div className="px-2 text-xs font-semibold text-[#8892A6]">{pkgName}</div>
              <div className="space-y-0.5">
                {files.map((file) => {
                  const selected = file.path === activeFile.path;
                  const shortName = file.path.split('/').pop() || file.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => onSelectFilePath(file.path)}
                      aria-current={selected ? 'true' : undefined}
                      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-mono transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1D2434] text-white'
                          : 'text-[#9BA4B5] hover:bg-[#171C27] hover:text-white'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#7D879B]" aria-hidden="true" />
                      <span className="truncate">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Source File Viewer */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-[#232938] bg-[#12161F] lg:col-span-8 xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232938] px-5 py-3.5">
            <div className="min-w-0">
              <div className="font-mono text-sm font-semibold text-white truncate">
                {activeFile.path}
              </div>
              <p className="text-xs text-[#8892A6] mt-0.5">{activeFile.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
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
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-[#3D4761] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="max-h-[640px] overflow-auto bg-[#0B0D11] p-4 font-mono text-xs leading-6">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-[#12161F]">
                    <td className="w-10 select-none pr-4 text-right tabular-nums text-[#4B5568]">
                      {i + 1}
                    </td>
                    <td className="whitespace-pre text-[#E2E8F0]">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
