import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CircleDot,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  Plus,
  Settings,
  Trash2,
  Unlock,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AudioBus,
  BroadcastScene,
  SceneSource,
  SourceKind,
  TransitionKind,
} from '../types/studio';
import { formatDbLabel } from '../lib/studioEngine';

interface StudioDocksProps {
  scenes: BroadcastScene[];
  activeScene: BroadcastScene;
  programSceneId: string;
  studioMode: boolean;
  onSelectScene: (sceneId: string) => void;
  onDuplicateScene: (sceneId: string) => void;
  onExportScene: (scene: BroadcastScene) => void;
  selectedSourceId: string | null;
  onSelectSource: (sourceId: string | null) => void;
  onToggleSourceVisibility: (sourceId: string) => void;
  onToggleSourceLock: (sourceId: string) => void;
  onReorderSource: (sourceId: string, direction: 'up' | 'down') => void;
  onAddSource: (name: string, kind: SourceKind, headline: string, subline: string) => void;
  onDeleteSource: (sourceId: string) => void;
  onUpdateSource: (
    sourceId: string,
    patch: Partial<Pick<SceneSource, 'name' | 'headline' | 'subline'>> & { opacityPct?: number }
  ) => void;
  audioBuses: AudioBus[];
  onChangeAudioVolume: (busId: string, volumePct: number) => void;
  onToggleAudioMute: (busId: string) => void;
  onToggleAudioMonitor: (busId: string) => void;
  transitionKind: TransitionKind;
  transitionMs: number;
  onChangeTransitionKind: (kind: TransitionKind) => void;
  onChangeTransitionMs: (ms: number) => void;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  isRecording: boolean;
  onToggleRecording: () => void;
  virtualCamActive: boolean;
  onToggleVirtualCam: () => void;
  onToggleStudioMode: () => void;
  onOpenSettings: () => void;
}

const SOURCE_KINDS: { value: SourceKind; label: string }[] = [
  { value: 'LowerThird', label: 'Lower Third Graphic' },
  { value: 'CameraFeed', label: 'Camera Capture' },
  { value: 'DisplayCapture', label: 'Display Capture' },
  { value: 'CountdownClock', label: 'Countdown Clock' },
  { value: 'AudioVisualizer', label: 'Audio Spectrum' },
  { value: 'ImageBackdrop', label: 'Image Backdrop' },
  { value: 'ColorMatte', label: 'Color Matte' },
];

const TRANSITIONS: TransitionKind[] = ['Cut', 'Fade', 'SlideLeft', 'BloodWipe'];

export function StudioDocks({
  scenes,
  activeScene,
  programSceneId,
  studioMode,
  onSelectScene,
  onDuplicateScene,
  onExportScene,
  selectedSourceId,
  onSelectSource,
  onToggleSourceVisibility,
  onToggleSourceLock,
  onReorderSource,
  onAddSource,
  onDeleteSource,
  onUpdateSource,
  audioBuses,
  onChangeAudioVolume,
  onToggleAudioMute,
  onToggleAudioMonitor,
  transitionKind,
  transitionMs,
  onChangeTransitionKind,
  onChangeTransitionMs,
  isStreaming,
  onToggleStreaming,
  isRecording,
  onToggleRecording,
  virtualCamActive,
  onToggleVirtualCam,
  onToggleStudioMode,
  onOpenSettings,
}: StudioDocksProps) {
  const [showAddSourceForm, setShowAddSourceForm] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceKind, setNewSourceKind] = useState<SourceKind>('LowerThird');
  const [newSourceHeadline, setNewSourceHeadline] = useState('');
  const [newSourceSubline, setNewSourceSubline] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [meterPhase, setMeterPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMeterPhase((p) => (p + 1) % 60);
    }, 380);
    return () => window.clearInterval(id);
  }, []);

  const orderedSources = [...activeScene.sources].sort(
    (a, b) => b.transform.zIndex - a.transform.zIndex
  );
  const selectedSource =
    activeScene.sources.find((s) => s.id === selectedSourceId) ?? orderedSources[0] ?? null;

  const handleCreateSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceName.trim()) {
      setAddError('Enter a source name before adding.');
      return;
    }
    setAddError(null);
    onAddSource(newSourceName.trim(), newSourceKind, newSourceHeadline, newSourceSubline);
    setNewSourceName('');
    setNewSourceHeadline('');
    setNewSourceSubline('');
    setShowAddSourceForm(false);
  };

  return (
    <section
      aria-label="Broadcast control docks"
      className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
        {/* Dock 1: Scenes */}
        <div className="flex flex-col rounded-lg border border-[#232938] bg-[#12161F] xl:col-span-3">
          <div className="flex items-center justify-between border-b border-[#232938] px-4 py-3">
            <h2 className="font-display text-sm font-semibold text-white">Scenes</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onDuplicateScene(activeScene.id)}
                aria-label="Duplicate active scene"
                title="Duplicate active scene"
                className="rounded p-1.5 text-[#9BA4B5] transition-colors hover:bg-[#1C2230] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onExportScene(activeScene)}
                aria-label="Export scene code and OBS JSON"
                title="Export Blood / OBS JSON"
                className="rounded p-1.5 text-[#9BA4B5] transition-colors hover:bg-[#1C2230] hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#1B202E] p-2">
            {scenes.map((scene) => {
              const isSelected = scene.id === activeScene.id;
              const isProgram = scene.id === programSceneId;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onSelectScene(scene.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626] ${
                    isSelected
                      ? 'bg-[#1D2434] text-white'
                      : 'text-[#CBD5E1] hover:bg-[#171C27] hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{scene.name}</div>
                    <div className="truncate text-xs text-[#8892A6]">
                      {scene.category} · {scene.sources.length} sources
                    </div>
                  </div>
                  {studioMode && isProgram && (
                    <span className="font-mono text-[11px] font-semibold text-[#F87171] shrink-0">
                      PGM
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dock 2: Sources & Live Layer Properties */}
        <div className="flex flex-col rounded-lg border border-[#232938] bg-[#12161F] xl:col-span-4">
          <div className="flex items-center justify-between border-b border-[#232938] px-4 py-3">
            <h2 className="font-display text-sm font-semibold text-white">
              Sources · {activeScene.name}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddSourceForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-[#2A3245] bg-[#181E2B] px-2.5 py-1 text-xs font-medium text-[#E6E9EF] transition-colors hover:border-[#3D4761] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Source</span>
            </button>
          </div>

          {showAddSourceForm && (
            <form
              onSubmit={handleCreateSource}
              className="border-b border-[#232938] bg-[#0E121A] p-3.5 space-y-2.5"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-source-name" className="block text-xs text-[#9BA4B5] mb-1">
                    Source Name
                  </label>
                  <input
                    id="new-source-name"
                    type="text"
                    value={newSourceName}
                    onChange={(e) => setNewSourceName(e.target.value)}
                    placeholder="e.g. Guest Lower Third"
                    className="w-full rounded border border-[#2A3245] bg-[#12161F] px-2.5 py-1.5 text-xs text-white placeholder-[#647087] focus:border-[#C82333] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-source-kind" className="block text-xs text-[#9BA4B5] mb-1">
                    Layer Type
                  </label>
                  <select
                    id="new-source-kind"
                    value={newSourceKind}
                    onChange={(e) => setNewSourceKind(e.target.value as SourceKind)}
                    className="w-full rounded border border-[#2A3245] bg-[#12161F] px-2.5 py-1.5 text-xs text-white focus:border-[#C82333] focus:outline-none"
                  >
                    {SOURCE_KINDS.map((k) => (
                      <option key={k.value} value={k.value}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="New source headline"
                  value={newSourceHeadline}
                  onChange={(e) => setNewSourceHeadline(e.target.value)}
                  placeholder="Headline text (optional)"
                  className="w-full rounded border border-[#2A3245] bg-[#12161F] px-2.5 py-1.5 text-xs text-white placeholder-[#647087] focus:border-[#C82333] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label="New source subline"
                  value={newSourceSubline}
                  onChange={(e) => setNewSourceSubline(e.target.value)}
                  placeholder="Subline text (optional)"
                  className="w-full rounded border border-[#2A3245] bg-[#12161F] px-2.5 py-1.5 text-xs text-white placeholder-[#647087] focus:border-[#C82333] focus:outline-none"
                />
              </div>
              {addError && <p className="text-xs text-[#F87171]">{addError}</p>}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddSourceForm(false);
                    setAddError(null);
                  }}
                  className="rounded px-3 py-1.5 text-xs text-[#9BA4B5] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#C82333] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A71D2A] cursor-pointer"
                >
                  Create Source
                </button>
              </div>
            </form>
          )}

          {/* Source Stack List */}
          <div className="max-h-[210px] overflow-y-auto p-2 space-y-1">
            {orderedSources.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-[#8892A6]">
                No sources in this scene yet. Add a layer above.
              </p>
            ) : (
              orderedSources.map((src, idx) => {
                const isSelected = selectedSource?.id === src.id;
                return (
                  <div
                    key={src.id}
                    className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 transition-colors ${
                      isSelected ? 'bg-[#1D2434]' : 'hover:bg-[#171C27]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSource(src.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
                    >
                      <div
                        className={`truncate text-xs font-medium ${
                          src.visible ? 'text-[#E6E9EF]' : 'text-[#647087] line-through'
                        }`}
                      >
                        {src.name}
                      </div>
                      <div className="truncate text-[11px] text-[#7D879B] font-mono">
                        {src.kind} · {src.transform.opacityPct}%
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onReorderSource(src.id, 'up')}
                        disabled={idx === 0}
                        aria-label={`Move ${src.name} up`}
                        className="rounded p-1.5 text-[#8892A6] hover:bg-[#232A3B] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorderSource(src.id, 'down')}
                        disabled={idx === orderedSources.length - 1}
                        aria-label={`Move ${src.name} down`}
                        className="rounded p-1.5 text-[#8892A6] hover:bg-[#232A3B] hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSourceVisibility(src.id)}
                        aria-label={`${src.visible ? 'Hide' : 'Show'} ${src.name}`}
                        aria-pressed={src.visible}
                        className="rounded p-1.5 text-[#9BA4B5] hover:bg-[#232A3B] hover:text-white cursor-pointer"
                      >
                        {src.visible ? (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-[#647087]" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSourceLock(src.id)}
                        aria-label={`${src.locked ? 'Unlock' : 'Lock'} ${src.name}`}
                        aria-pressed={src.locked}
                        className="rounded p-1.5 text-[#9BA4B5] hover:bg-[#232A3B] hover:text-white cursor-pointer"
                      >
                        {src.locked ? (
                          <Lock className="h-3.5 w-3.5 text-[#E5A93B]" aria-hidden="true" />
                        ) : (
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSource(src.id)}
                        disabled={src.locked}
                        aria-label={`Delete ${src.name}`}
                        className="rounded p-1.5 text-[#8892A6] hover:bg-[#2A1B22] hover:text-[#F87171] disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Live Properties Editor for Selected Source */}
          {selectedSource && (
            <div className="border-t border-[#232938] bg-[#0F131B] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#CBD5E1]">
                  Properties · {selectedSource.name}
                </span>
                <span className="font-mono tabular-nums text-[#8892A6]">
                  Opacity {selectedSource.transform.opacityPct}%
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label htmlFor="prop-headline" className="block text-[11px] text-[#8892A6] mb-1">
                    Headline / Title
                  </label>
                  <input
                    id="prop-headline"
                    type="text"
                    disabled={selectedSource.locked}
                    value={selectedSource.headline}
                    onChange={(e) =>
                      onUpdateSource(selectedSource.id, { headline: e.target.value })
                    }
                    className="w-full rounded border border-[#232938] bg-[#12161F] px-2.5 py-1.5 text-xs text-white disabled:opacity-50 focus:border-[#C82333] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="prop-subline" className="block text-[11px] text-[#8892A6] mb-1">
                    Subline / Detail
                  </label>
                  <input
                    id="prop-subline"
                    type="text"
                    disabled={selectedSource.locked}
                    value={selectedSource.subline}
                    onChange={(e) =>
                      onUpdateSource(selectedSource.id, { subline: e.target.value })
                    }
                    className="w-full rounded border border-[#232938] bg-[#12161F] px-2.5 py-1.5 text-xs text-white disabled:opacity-50 focus:border-[#C82333] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prop-opacity" className="sr-only">
                  Layer opacity
                </label>
                <input
                  id="prop-opacity"
                  type="range"
                  min={0}
                  max={100}
                  disabled={selectedSource.locked}
                  value={selectedSource.transform.opacityPct}
                  onChange={(e) =>
                    onUpdateSource(selectedSource.id, { opacityPct: Number(e.target.value) })
                  }
                  className="studio-slider w-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* Dock 3: Audio Mixer */}
        <div className="flex flex-col rounded-lg border border-[#232938] bg-[#12161F] xl:col-span-3">
          <div className="flex items-center justify-between border-b border-[#232938] px-4 py-3">
            <h2 className="font-display text-sm font-semibold text-white">Audio Mixer</h2>
            <span className="font-mono text-xs text-[#8892A6]">BS.1770 · 48 kHz</span>
          </div>

          <div className="flex-1 divide-y divide-[#1B202E] p-4 space-y-4">
            {audioBuses.map((bus, idx) => {
              const activeLevel = bus.muted
                ? 0
                : Math.min(
                    100,
                    Math.round(
                      bus.volumePct *
                        (0.62 + 0.34 * Math.abs(Math.sin(meterPhase * 0.45 + idx * 1.9)))
                    )
                  );
              return (
                <div key={bus.id} className={idx > 0 ? 'pt-4 space-y-2' : 'space-y-2'}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#E6E9EF]">{bus.label}</span>
                    <span className="font-mono tabular-nums text-[#9BA4B5]">
                      {formatDbLabel(bus.volumePct, bus.muted)}
                    </span>
                  </div>

                  {/* VU Meter Bar (compositor-only scaleX) */}
                  <div
                    aria-hidden="true"
                    className="h-2 w-full overflow-hidden rounded-sm bg-[#0B0D11]"
                  >
                    <div
                      className="h-full w-full origin-left transition-transform duration-150"
                      style={{
                        transform: `scaleX(${activeLevel / 100})`,
                        background:
                          activeLevel > 85
                            ? '#DC2626'
                            : activeLevel > 68
                              ? '#D97706'
                              : '#16A34A',
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={bus.volumePct}
                      aria-label={`${bus.label} volume`}
                      onChange={(e) => onChangeAudioVolume(bus.id, Number(e.target.value))}
                      className="studio-slider flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => onToggleAudioMute(bus.id)}
                      aria-label={`${bus.muted ? 'Unmute' : 'Mute'} ${bus.label}`}
                      aria-pressed={bus.muted}
                      className={`rounded p-1.5 transition-colors cursor-pointer ${
                        bus.muted
                          ? 'bg-[#C82333]/20 text-[#F87171]'
                          : 'text-[#9BA4B5] hover:bg-[#1C2230] hover:text-white'
                      }`}
                    >
                      {bus.muted ? (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleAudioMonitor(bus.id)}
                      aria-label={`${bus.monitorEnabled ? 'Disable' : 'Enable'} monitoring for ${bus.label}`}
                      aria-pressed={bus.monitorEnabled}
                      className={`rounded p-1.5 transition-colors cursor-pointer ${
                        bus.monitorEnabled
                          ? 'bg-[#1D2A3F] text-[#93C5FD]'
                          : 'text-[#8892A6] hover:bg-[#1C2230] hover:text-white'
                      }`}
                    >
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dock 4: Transitions & Broadcast Controls */}
        <div className="flex flex-col rounded-lg border border-[#232938] bg-[#12161F] xl:col-span-2">
          <div className="border-b border-[#232938] px-4 py-3">
            <h2 className="font-display text-sm font-semibold text-white">Controls</h2>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 p-4">
            {/* Scene Transitions */}
            <div className="space-y-2.5">
              <div>
                <label htmlFor="transition-select" className="block text-xs text-[#9BA4B5] mb-1">
                  Scene Transition
                </label>
                <select
                  id="transition-select"
                  value={transitionKind}
                  onChange={(e) => onChangeTransitionKind(e.target.value as TransitionKind)}
                  className="w-full rounded border border-[#2A3245] bg-[#0E121A] px-2.5 py-1.5 text-xs text-white focus:border-[#C82333] focus:outline-none"
                >
                  {TRANSITIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-[#9BA4B5] mb-1">
                  <label htmlFor="transition-ms">Duration</label>
                  <span className="font-mono tabular-nums">{transitionMs} ms</span>
                </div>
                <input
                  id="transition-ms"
                  type="range"
                  min={0}
                  max={1000}
                  step={50}
                  value={transitionMs}
                  onChange={(e) => onChangeTransitionMs(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>
            </div>

            {/* Action Stack */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={onToggleStreaming}
                className={`w-full rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isStreaming
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-[#C82333] text-white hover:bg-[#A71D2A]'
                }`}
              >
                {isStreaming ? 'Stop Streaming' : 'Start Streaming'}
              </button>

              <button
                type="button"
                onClick={onToggleRecording}
                aria-pressed={isRecording}
                className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isRecording
                    ? 'border-[#D97706] bg-[#D97706]/15 text-[#FCD34D]'
                    : 'border-[#2A3245] bg-[#181E2B] text-[#E6E9EF] hover:border-[#3D4761]'
                }`}
              >
                <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleVirtualCam}
                aria-pressed={virtualCamActive}
                className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  virtualCamActive
                    ? 'border-[#16A34A] bg-[#16A34A]/15 text-[#86EFAC]'
                    : 'border-[#2A3245] bg-[#181E2B] text-[#CBD5E1] hover:border-[#3D4761] hover:text-white'
                }`}
              >
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{virtualCamActive ? 'Stop Virtual Cam' : 'Start Virtual Cam'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onToggleStudioMode}
                  className="rounded-md border border-[#232938] bg-[#0F131B] px-2.5 py-2 text-xs text-[#CBD5E1] hover:border-[#374157] hover:text-white whitespace-nowrap cursor-pointer"
                >
                  {studioMode ? 'Single View' : 'Studio Mode'}
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center justify-center gap-1 rounded-md border border-[#232938] bg-[#0F131B] px-2.5 py-2 text-xs text-[#CBD5E1] hover:border-[#374157] hover:text-white whitespace-nowrap cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Settings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
