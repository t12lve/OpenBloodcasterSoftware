import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AudioBus,
  BroadcastScene,
  GpuBackendId,
  SceneSource,
  SourceKind,
  StudioSettings,
  StudioView,
  TransitionKind,
} from './types/studio';
import {
  GPU_BACKENDS,
  STORAGE_KEY,
  addSourceToScene,
  createDefaultScenes,
  createInitialAudioBuses,
  createInitialSettings,
  deleteSourceFromScene,
  reorderSource,
  toggleSourceLock,
  toggleSourceVisibility,
  updateSourceProps,
} from './lib/studioEngine';
import { TopBar } from './components/TopBar';
import { StudioCanvas } from './components/StudioCanvas';
import { StudioDocks } from './components/StudioDocks';
import { SceneLibraryView } from './components/SceneLibraryView';
import { GpuPipelineView } from './components/GpuPipelineView';
import { BloodSourceView } from './components/BloodSourceView';
import { GitHubPageView } from './components/GitHubPageView';
import { SettingsModal } from './components/SettingsModal';
import { ExportModal } from './components/ExportModal';

interface PersistedWorkspace {
  scenes: BroadcastScene[];
  programSceneId: string;
  previewSceneId: string;
  audioBuses: AudioBus[];
  settings: StudioSettings;
  studioMode: boolean;
  transitionKind: TransitionKind;
  transitionMs: number;
}

function loadPersistedState(): PersistedWorkspace | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) return null;
    return {
      scenes: parsed.scenes,
      programSceneId: parsed.programSceneId || parsed.scenes[0].id,
      previewSceneId: parsed.previewSceneId || parsed.scenes[0].id,
      audioBuses:
        Array.isArray(parsed.audioBuses) && parsed.audioBuses.length > 0
          ? parsed.audioBuses
          : createInitialAudioBuses(),
      settings: parsed.settings ? { ...createInitialSettings(), ...parsed.settings } : createInitialSettings(),
      studioMode: Boolean(parsed.studioMode),
      transitionKind: parsed.transitionKind || 'Fade',
      transitionMs: typeof parsed.transitionMs === 'number' ? parsed.transitionMs : 350,
    };
  } catch {
    return null;
  }
}

export default function App() {
  const initial = loadPersistedState();

  const [activeView, setActiveView] = useState<StudioView>('studio');
  const [scenes, setScenes] = useState<BroadcastScene[]>(
    () => initial?.scenes ?? createDefaultScenes()
  );
  const [programSceneId, setProgramSceneId] = useState<string>(
    () => initial?.programSceneId ?? 'starting-soon'
  );
  const [previewSceneId, setPreviewSceneId] = useState<string>(
    () => initial?.previewSceneId ?? 'podcast-grid'
  );
  const [previousProgramScene, setPreviousProgramScene] = useState<BroadcastScene | null>(null);
  const [transitionTriggerCount, setTransitionTriggerCount] = useState(0);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>('ss-timer');
  const [studioMode, setStudioMode] = useState<boolean>(() => initial?.studioMode ?? false);
  const [transitionKind, setTransitionKind] = useState<TransitionKind>(
    () => initial?.transitionKind ?? 'Fade'
  );
  const [transitionMs, setTransitionMs] = useState<number>(() => initial?.transitionMs ?? 350);
  const [audioBuses, setAudioBuses] = useState<AudioBus[]>(
    () => initial?.audioBuses ?? createInitialAudioBuses()
  );
  const [settings, setSettings] = useState<StudioSettings>(
    () => initial?.settings ?? createInitialSettings()
  );

  // Live broadcast runtime states
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamElapsedSec, setStreamElapsedSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const [virtualCamActive, setVirtualCamActive] = useState(false);

  // Modals & Blood source navigation
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportScene, setExportScene] = useState<BroadcastScene | null>(null);
  const [selectedBloodFile, setSelectedBloodFile] = useState('bloodcast/gpu/device.blood');

  const programCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  // Persist user scene & mixer edits to localStorage
  useEffect(() => {
    try {
      const payload: PersistedWorkspace = {
        scenes,
        programSceneId,
        previewSceneId,
        audioBuses,
        settings,
        studioMode,
        transitionKind,
        transitionMs,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    scenes,
    programSceneId,
    previewSceneId,
    audioBuses,
    settings,
    studioMode,
    transitionKind,
    transitionMs,
  ]);

  // Live stream / recording clocks
  useEffect(() => {
    if (!isStreaming) {
      setStreamElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setStreamElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isStreaming]);

  useEffect(() => {
    if (!isRecording) {
      setRecordElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setRecordElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const programScene = scenes.find((s) => s.id === programSceneId) ?? scenes[0];
  const previewScene = scenes.find((s) => s.id === previewSceneId) ?? scenes[0];
  const editableScene = studioMode ? previewScene : programScene;
  const backendProfile = GPU_BACKENDS[settings.backend];

  const activeAudioLevel =
    audioBuses.reduce((acc, b) => acc + (b.muted ? 0 : b.volumePct / 100), 0) /
    Math.max(1, audioBuses.length);

  const mutateEditableScene = useCallback(
    (updater: (scene: BroadcastScene) => BroadcastScene) => {
      const targetId = studioMode ? previewScene.id : programScene.id;
      setScenes((prev) => prev.map((sc) => (sc.id === targetId ? updater(sc) : sc)));
    },
    [studioMode, previewScene.id, programScene.id]
  );

  const handleSelectScene = (sceneId: string) => {
    const target = scenes.find((s) => s.id === sceneId);
    if (!target) return;

    if (studioMode) {
      setPreviewSceneId(sceneId);
    } else if (sceneId !== programScene.id) {
      setPreviousProgramScene(programScene);
      setProgramSceneId(sceneId);
      setTransitionTriggerCount((c) => c + 1);
    }

    const firstEditable = [...target.sources].sort((a, b) => b.transform.zIndex - a.transform.zIndex)[0];
    setSelectedSourceId(firstEditable?.id ?? null);
  };

  const handleTriggerTransition = () => {
    if (previewScene.id === programScene.id) return;
    setPreviousProgramScene(programScene);
    setProgramSceneId(previewScene.id);
    setTransitionTriggerCount((c) => c + 1);
  };

  const handleDuplicateScene = (sceneId: string) => {
    const orig = scenes.find((s) => s.id === sceneId);
    if (!orig) return;
    const copyId = `${orig.id}-copy-${Date.now().toString(36).slice(-4)}`;
    const copy: BroadcastScene = {
      ...orig,
      id: copyId,
      name: `${orig.name} (Copy)`,
      sources: orig.sources.map((s) => ({ ...s, id: `${s.id}-c${Date.now().toString(36).slice(-3)}` })),
    };
    setScenes((prev) => [...prev, copy]);
    if (studioMode) {
      setPreviewSceneId(copyId);
    } else {
      setPreviousProgramScene(programScene);
      setProgramSceneId(copyId);
      setTransitionTriggerCount((c) => c + 1);
    }
  };

  const handleAddSource = (name: string, kind: SourceKind, headline: string, subline: string) => {
    let created = '';
    mutateEditableScene((sc) => {
      const res = addSourceToScene(sc, name, kind, headline, subline);
      created = res.createdId;
      return res.scene;
    });
    if (created) setSelectedSourceId(created);
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    setIsRecording(true);
    try {
      const canvas = programCanvasRef.current;
      if (canvas && typeof canvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined') {
        const stream = canvas.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        recordedChunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          if (recordedChunksRef.current.length === 0) return;
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `bloodcast-recording-${Date.now()}.webm`;
          a.click();
          URL.revokeObjectURL(url);
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
      }
    } catch {
      // Fallback: timer-only recording state in headless environments without MediaRecorder codec
    }
  };

  const handleLoadFromLibrary = (sceneId: string) => {
    handleSelectScene(sceneId);
    setActiveView('studio');
  };

  const handleSelectBackend = (backendId: GpuBackendId) => {
    setSettings((prev) => ({
      ...prev,
      backend: backendId,
      encoder: GPU_BACKENDS[backendId].defaultEncoder,
    }));
  };

  const handleResetWorkspace = () => {
    const defaults = createDefaultScenes();
    setScenes(defaults);
    setProgramSceneId(defaults[0].id);
    setPreviewSceneId(defaults[1].id);
    setAudioBuses(createInitialAudioBuses());
    setSettings(createInitialSettings());
    setSelectedSourceId(defaults[0].sources[1]?.id ?? null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#E6E9EF] flex flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        isStreaming={isStreaming}
        onToggleStreaming={() => setIsStreaming((v) => !v)}
      />

      <div className="flex-1">
        {activeView === 'studio' && (
          <main>
            <StudioCanvas
              scenes={scenes}
              programScene={programScene}
              previewScene={previewScene}
              selectedSourceId={selectedSourceId}
              studioMode={studioMode}
              onToggleStudioMode={() => setStudioMode((v) => !v)}
              transitionKind={transitionKind}
              transitionMs={transitionMs}
              transitionTriggerCount={transitionTriggerCount}
              previousProgramScene={previousProgramScene}
              onTriggerTransition={handleTriggerTransition}
              isStreaming={isStreaming}
              streamElapsedSec={streamElapsedSec}
              isRecording={isRecording}
              recordElapsedSec={recordElapsedSec}
              audioLevel={activeAudioLevel}
              backendProfile={backendProfile}
              settings={settings}
              onOpenSettings={() => setSettingsOpen(true)}
              programCanvasRef={programCanvasRef}
            />

            <StudioDocks
              scenes={scenes}
              activeScene={editableScene}
              programSceneId={programScene.id}
              studioMode={studioMode}
              onSelectScene={handleSelectScene}
              onDuplicateScene={handleDuplicateScene}
              onExportScene={(sc) => setExportScene(sc)}
              selectedSourceId={selectedSourceId}
              onSelectSource={setSelectedSourceId}
              onToggleSourceVisibility={(id) =>
                mutateEditableScene((sc) => toggleSourceVisibility(sc, id))
              }
              onToggleSourceLock={(id) => mutateEditableScene((sc) => toggleSourceLock(sc, id))}
              onReorderSource={(id, dir) =>
                mutateEditableScene((sc) => reorderSource(sc, id, dir))
              }
              onAddSource={handleAddSource}
              onDeleteSource={(id) =>
                mutateEditableScene((sc) => deleteSourceFromScene(sc, id))
              }
              onUpdateSource={(
                id: string,
                patch: Partial<Pick<SceneSource, 'name' | 'headline' | 'subline'>> & {
                  opacityPct?: number;
                }
              ) => mutateEditableScene((sc) => updateSourceProps(sc, id, patch))}
              audioBuses={audioBuses}
              onChangeAudioVolume={(busId, vol) =>
                setAudioBuses((prev) =>
                  prev.map((b) => (b.id === busId ? { ...b, volumePct: vol } : b))
                )
              }
              onToggleAudioMute={(busId) =>
                setAudioBuses((prev) =>
                  prev.map((b) => (b.id === busId ? { ...b, muted: !b.muted } : b))
                )
              }
              onToggleAudioMonitor={(busId) =>
                setAudioBuses((prev) =>
                  prev.map((b) =>
                    b.id === busId ? { ...b, monitorEnabled: !b.monitorEnabled } : b
                  )
                )
              }
              transitionKind={transitionKind}
              transitionMs={transitionMs}
              onChangeTransitionKind={setTransitionKind}
              onChangeTransitionMs={setTransitionMs}
              isStreaming={isStreaming}
              onToggleStreaming={() => setIsStreaming((v) => !v)}
              isRecording={isRecording}
              onToggleRecording={handleToggleRecording}
              virtualCamActive={virtualCamActive}
              onToggleVirtualCam={() => setVirtualCamActive((v) => !v)}
              onToggleStudioMode={() => setStudioMode((v) => !v)}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </main>
        )}

        {activeView === 'library' && (
          <SceneLibraryView
            scenes={scenes}
            activeSceneId={programScene.id}
            onLoadSceneInStudio={handleLoadFromLibrary}
            onExportScene={(sc) => setExportScene(sc)}
          />
        )}

        {activeView === 'gpu' && (
          <GpuPipelineView
            activeScene={programScene}
            settings={settings}
            onSelectBackend={handleSelectBackend}
            onInspectModule={(filePath) => {
              setSelectedBloodFile(filePath);
              setActiveView('source');
            }}
          />
        )}

        {activeView === 'source' && (
          <BloodSourceView
            selectedFilePath={selectedBloodFile}
            onSelectFilePath={setSelectedBloodFile}
          />
        )}

        {activeView === 'github' && (
          <GitHubPageView
            scenes={scenes}
            onOpenBloodSource={() => setActiveView('source')}
          />
        )}
      </div>

      {/* Quiet editorial footer — no fake telemetry tickers */}
      <footer className="border-t border-[#1D2230] bg-[#0B0D11]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3 text-xs text-[#7D879B] sm:px-6">
          <span>
            Open Bloodcast Software · Experimental Research Prototype (Not for Production Use)
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('github')}
              className="hover:text-white cursor-pointer"
            >
              Research Disclaimer &amp; GitHub README
            </button>
            <button
              type="button"
              onClick={() => setActiveView('source')}
              className="hover:text-white cursor-pointer"
            >
              Native Blood Workspace
            </button>
          </div>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        onResetWorkspace={handleResetWorkspace}
      />

      <ExportModal scene={exportScene} onClose={() => setExportScene(null)} />
    </div>
  );
}
