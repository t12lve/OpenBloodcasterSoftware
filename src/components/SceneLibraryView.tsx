import { useState } from 'react';
import { Code2, Download, ExternalLink, Play, Search } from 'lucide-react';
import type { BroadcastScene } from '../types/studio';
import { serializeSceneToObsJson } from '../lib/studioEngine';

interface SceneLibraryViewProps {
  scenes: BroadcastScene[];
  activeSceneId: string;
  onLoadSceneInStudio: (sceneId: string) => void;
  onExportScene: (scene: BroadcastScene) => void;
}

const CATEGORIES = ['All', 'Broadcast', 'Podcast', 'Education', 'Gaming'] as const;

export function SceneLibraryView({
  scenes,
  activeSceneId,
  onLoadSceneInStudio,
  onExportScene,
}: SceneLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const filtered = scenes.filter((scene) => {
    const matchesCategory = category === 'All' || scene.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      scene.name.toLowerCase().includes(q) ||
      scene.upstreamRepo.toLowerCase().includes(q) ||
      scene.description.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleDownloadObsJson = (scene: BroadcastScene) => {
    const json = serializeSceneToObsJson(scene);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bloodcast-${scene.id}.obs.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#232938] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Adapted Open-Source Scene Library
          </h1>
          <p className="text-sm leading-relaxed text-[#9BA4B5]">
            Five ready-to-use broadcast scenes ported from open-source GitHub OBS repositories into
            zero-CEF native Blood GPU draw graphs. Load any collection straight into the studio or
            export both native Blood code and OBS JSON.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#647087]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scenes or GitHub repo..."
              aria-label="Search open-source scenes"
              className="w-full rounded-md border border-[#252C3D] bg-[#12161F] py-2 pr-3 pl-9 text-sm text-white placeholder-[#647087] focus:border-[#C82333] focus:outline-none sm:w-64"
            />
          </div>

          <div
            role="group"
            aria-label="Filter scenes by category"
            className="flex items-center gap-1 rounded-md border border-[#232938] bg-[#12161F] p-1"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#222939] text-white'
                    : 'text-[#9BA4B5] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#232938] bg-[#12161F] p-10 text-center space-y-3">
          <p className="text-sm text-[#CBD5E1]">No adapted scenes match your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="rounded-md bg-[#C82333] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A71D2A] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((scene) => {
            const isLoaded = scene.id === activeSceneId;
            return (
              <article
                key={scene.id}
                className="flex flex-col overflow-hidden rounded-lg border border-[#232938] bg-[#12161F]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0E121A]">
                  {!failedImgs[scene.id] ? (
                    <img
                      src={scene.thumbnailUrl}
                      alt={`Preview of ${scene.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((prev) => ({ ...prev, [scene.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#151A25] p-6 text-center text-sm font-medium text-[#CBD5E1]">
                      {scene.name}
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D11]/80 via-transparent to-transparent" />
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs text-[#E6E9EF]">
                    <span className="font-mono tabular-nums">
                      {scene.sources.length} native GPU layers
                    </span>
                    <span className="font-mono">{scene.transition}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-display text-base font-semibold text-white">
                      {scene.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#8892A6]">
                      <span>{scene.category}</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href={scene.upstreamUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white underline decoration-[#3A4358] underline-offset-2"
                      >
                        <span>{scene.upstreamRepo}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>{scene.upstreamLicense}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#9BA4B5]">{scene.description}</p>
                    <p className="text-xs leading-relaxed text-[#7D879B]">
                      Blood Adaptation: {scene.adaptationNote}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#1D2230] pt-4">
                    <button
                      type="button"
                      onClick={() => onLoadSceneInStudio(scene.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#C82333] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A71D2A] whitespace-nowrap cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isLoaded ? 'Active in Studio' : 'Load in Studio'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onExportScene(scene)}
                      aria-label={`Inspect Blood code for ${scene.name}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#3D4761] hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Blood</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadObsJson(scene)}
                      aria-label={`Download OBS JSON for ${scene.name}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#2A3245] bg-[#181E2B] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#3D4761] hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
