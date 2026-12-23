import { useEffect, useRef } from 'react';
import { ArrowRightLeft, Columns2, Settings, SlidersHorizontal } from 'lucide-react';
import type {
  BroadcastScene,
  GpuBackendProfile,
  StudioSettings,
  TransitionKind,
} from '../types/studio';
import { formatTimecode } from '../lib/studioEngine';
import {
  preloadSceneAssets,
  renderSceneToCanvas,
  renderTransitionFrame,
} from '../lib/canvasRenderer';

interface StudioCanvasProps {
  scenes: BroadcastScene[];
  programScene: BroadcastScene;
  previewScene: BroadcastScene;
  selectedSourceId: string | null;
  studioMode: boolean;
  onToggleStudioMode: () => void;
  transitionKind: TransitionKind;
  transitionMs: number;
  transitionTriggerCount: number;
  previousProgramScene: BroadcastScene | null;
  onTriggerTransition: () => void;
  isStreaming: boolean;
  streamElapsedSec: number;
  isRecording: boolean;
  recordElapsedSec: number;
  audioLevel: number;
  backendProfile: GpuBackendProfile;
  settings: StudioSettings;
  onOpenSettings: () => void;
  programCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function StudioCanvas({
  scenes,
  programScene,
  previewScene,
  selectedSourceId,
  studioMode,
  onToggleStudioMode,
  transitionKind,
  transitionMs,
  transitionTriggerCount,
  previousProgramScene,
  onTriggerTransition,
  isStreaming,
  streamElapsedSec,
  isRecording,
  recordElapsedSec,
  audioLevel,
  backendProfile,
  settings,
  onOpenSettings,
  programCanvasRef,
}: StudioCanvasProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Store reactive values in refs so the RAF loop never tears down on UI updates
  const stateRef = useRef({
    programScene,
    previewScene,
    previousProgramScene,
    selectedSourceId,
    studioMode,
    transitionKind,
    transitionMs,
    audioLevel,
  });

  stateRef.current = {
    programScene,
    previewScene,
    previousProgramScene,
    selectedSourceId,
    studioMode,
    transitionKind,
    transitionMs,
    audioLevel,
  };

  const transitionStartRef = useRef<number>(0);

  useEffect(() => {
    preloadSceneAssets(scenes);
  }, [scenes]);

  useEffect(() => {
    if (transitionTriggerCount > 0) {
      transitionStartRef.current = performance.now();
    }
  }, [transitionTriggerCount]);

  useEffect(() => {
    let rafId = 0;
    let lastDraw = 0;
    const startMs = performance.now();

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      const cur = stateRef.current;
      const sinceTransition = now - transitionStartRef.current;
      const inTransition =
        cur.previousProgramScene !== null &&
        cur.transitionKind !== 'Cut' &&
        cur.transitionMs > 0 &&
        sinceTransition < cur.transitionMs;

      // Smooth 30fps during active transitions; calm 10-12fps steady-state to stay light on CPU/headless browsers
      const frameIntervalMs = inTransition ? 33 : cur.studioMode ? 120 : 90;
      if (lastDraw !== 0 && now - lastDraw < frameIntervalMs) return;
      lastDraw = now;

      const elapsedSec = (now - startMs) / 1000;

      const progCanvas = programCanvasRef.current;
      if (progCanvas) {
        const ctx = progCanvas.getContext('2d');
        if (ctx) {
          if (inTransition && cur.previousProgramScene) {
            const progress = sinceTransition / cur.transitionMs;
            renderTransitionFrame(
              ctx,
              cur.previousProgramScene,
              cur.programScene,
              cur.transitionKind,
              progress,
              progCanvas.width,
              progCanvas.height,
              elapsedSec,
              cur.audioLevel
            );
          } else {
            renderSceneToCanvas(
              ctx,
              cur.programScene,
              progCanvas.width,
              progCanvas.height,
              elapsedSec,
              cur.audioLevel,
              null
            );
          }
        }
      }

      if (cur.studioMode && previewCanvasRef.current) {
        const pCtx = previewCanvasRef.current.getContext('2d');
        if (pCtx) {
          renderSceneToCanvas(
            pCtx,
            cur.previewScene,
            previewCanvasRef.current.width,
            previewCanvasRef.current.height,
            elapsedSec,
            cur.audioLevel,
            cur.selectedSourceId
          );
        }
      }
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [programCanvasRef]);

  return (
    <section aria-label="Broadcast viewport" className="border-b border-[#232938] bg-[#0B0D11]">
      {/* Clean single-line studio workspace strip */}
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 border-b border-[#1A1F2C] px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA4B5]">
          <span className="font-medium text-[#E6E9EF]">{programScene.name}</span>
          <span aria-hidden="true">·</span>
          <span>{backendProfile.shortLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {settings.resolution} · {settings.fps} fps
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#CBD5E1]">Experimental Research Build</span>
          {isStreaming && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-semibold text-[#F87171]">
                LIVE {formatTimecode(streamElapsedSec)}
              </span>
            </>
          )}
          {isRecording && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-semibold text-[#FBBF24]">
                REC {formatTimecode(recordElapsedSec)}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleStudioMode}
            aria-pressed={studioMode}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626] ${
              studioMode
                ? 'border-[#C82333] bg-[#C82333]/15 text-white'
                : 'border-[#252C3D] bg-[#12161F] text-[#CBD5E1] hover:border-[#374157] hover:text-white'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Studio Mode</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#252C3D] bg-[#12161F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#374157] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Main 16:9 Program / Studio Mode Dual Canvas Area */}
      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6">
        {studioMode ? (
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
            {/* Preview Canvas */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs text-[#9BA4B5]">
                <span className="font-display font-semibold text-[#E6E9EF]">
                  Preview · {previewScene.name}
                </span>
                <span className="font-mono tabular-nums">Editable Staging</span>
              </div>
              <div className="overflow-hidden rounded-lg border border-[#252C3D] bg-black">
                <canvas
                  ref={previewCanvasRef}
                  width={720}
                  height={405}
                  data-testid="preview-canvas"
                  data-preview-scene={previewScene.id}
                  className="block aspect-video w-full"
                />
              </div>
            </div>

            {/* Center Transition Column */}
            <div className="flex flex-row items-center justify-center gap-3 lg:flex-col lg:px-2">
              <button
                type="button"
                onClick={onTriggerTransition}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#C82333] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A71D2A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Transition</span>
              </button>
              <div className="flex items-center gap-1.5 text-xs text-[#9BA4B5] font-mono tabular-nums">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {transitionKind} · {transitionMs}ms
                </span>
              </div>
            </div>

            {/* Program Canvas */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs text-[#9BA4B5]">
                <span className="font-display font-semibold text-white">
                  Program · {programScene.name}
                </span>
                <span className="font-mono tabular-nums text-[#F87171]">
                  {isStreaming ? 'On Air' : 'Program Output'}
                </span>
              </div>
              <div className="overflow-hidden rounded-lg border border-[#C82333]/60 bg-black">
                <canvas
                  ref={programCanvasRef}
                  width={720}
                  height={405}
                  data-testid="program-canvas"
                  data-active-scene={programScene.id}
                  className="block aspect-video w-full"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[780px]">
            <div className="overflow-hidden rounded-lg border border-[#232938] bg-black">
              <canvas
                ref={programCanvasRef}
                width={960}
                height={540}
                data-testid="program-canvas"
                data-active-scene={programScene.id}
                className="block aspect-video w-full"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
