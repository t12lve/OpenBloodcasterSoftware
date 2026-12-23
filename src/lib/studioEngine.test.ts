import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GPU_BACKENDS,
  GPU_ROW_ALIGN,
  addSourceToScene,
  alignUp,
  buildRenderPassPlan,
  computeGpuRowLayout,
  createDefaultScenes,
  deleteSourceFromScene,
  formatDbLabel,
  formatTimecode,
  reorderSource,
  serializeSceneToBloodCode,
  serializeSceneToObsJson,
  toggleSourceLock,
  toggleSourceVisibility,
  updateSourceProps,
  volumePctToDb,
} from './studioEngine';

test('alignUp and computeGpuRowLayout enforce 256-byte GPU pitch alignment', () => {
  assert.equal(alignUp(7680, GPU_ROW_ALIGN), 7680);
  assert.equal(alignUp(5464, GPU_ROW_ALIGN), 5632);
  assert.equal(alignUp(100, 3), null);

  const layout = computeGpuRowLayout(1920, 1080, 4, GPU_ROW_ALIGN);
  assert.ok(layout);
  assert.equal(layout.bytesPerRow, 7680);
  assert.equal(layout.totalBytes, 8_294_400);
  assert.equal(layout.tripleBufferBytes, 24_883_200);
});

test('default scenes ship 5 adapted open-source OBS collections with attribution', () => {
  const scenes = createDefaultScenes();
  assert.equal(scenes.length, 5);
  for (const scene of scenes) {
    assert.ok(scene.upstreamRepo.includes('/'));
    assert.ok(scene.sources.length >= 3);
    assert.ok(scene.thumbnailUrl.startsWith('/src/assets/images/'));
  }
});

test('source visibility, lock, add, reorder, edit, and delete update scene cleanly', () => {
  const initial = createDefaultScenes()[0];
  const firstId = initial.sources[0].id;

  const hidden = toggleSourceVisibility(initial, firstId);
  assert.equal(hidden.sources[0].visible, false);

  const locked = toggleSourceLock(hidden, firstId);
  assert.equal(locked.sources[0].locked, !initial.sources[0].locked);

  const { scene: withAdded, createdId } = addSourceToScene(
    initial,
    'Guest Banner',
    'LowerThird',
    'Dr. Ada Lovelace',
    'Keynote Speaker'
  );
  assert.equal(withAdded.sources.length, initial.sources.length + 1);

  const edited = updateSourceProps(withAdded, createdId, {
    headline: 'Updated Guest',
    opacityPct: 85,
  });
  const editedSrc = edited.sources.find((s) => s.id === createdId);
  assert.equal(editedSrc?.headline, 'Updated Guest');
  assert.equal(editedSrc?.transform.opacityPct, 85);

  const movedDown = reorderSource(edited, createdId, 'down');
  const movedSrc = movedDown.sources.find((s) => s.id === createdId);
  assert.equal(movedSrc?.transform.zIndex, edited.sources.length - 2);

  const deleted = deleteSourceFromScene(movedDown, createdId);
  assert.equal(deleted.sources.length, initial.sources.length);
});

test('audio mixer math handles mute, silence, and full scale', () => {
  assert.equal(volumePctToDb(100, false), 0);
  assert.equal(volumePctToDb(50, false), -30);
  assert.equal(volumePctToDb(80, true), -60);
  assert.equal(formatDbLabel(80, true), '-inf dB');
  assert.equal(formatDbLabel(100, false), '0.0 dB');
});

test('GPU render pass planner maps visible sources to OS zero-copy handles', () => {
  const scene = createDefaultScenes()[4];
  const winPlan = buildRenderPassPlan(scene, GPU_BACKENDS['windows-dx12']);
  const macPlan = buildRenderPassPlan(scene, GPU_BACKENDS['macos-metal']);

  assert.equal(winPlan.length, scene.sources.length);
  assert.ok(winPlan[0].zeroCopyInput.includes('DxgiSharedNtHandle'));
  assert.ok(macPlan[0].zeroCopyInput.includes('MacosIoSurfaceId'));
});

test('OBS JSON and Blood code serializers preserve scene fidelity and attribution', () => {
  const scene = createDefaultScenes()[2];
  const obsJson = serializeSceneToObsJson(scene);
  const parsed = JSON.parse(obsJson);
  assert.equal(parsed.current_scene, scene.name);
  assert.equal(parsed._bloodcast_research_meta.research_only, true);
  assert.equal(parsed.sources.length, scene.sources.length);

  const bloodCode = serializeSceneToBloodCode(scene);
  assert.ok(bloodCode.includes('namespace bloodcast_scenes'));
  assert.ok(bloodCode.includes('coderefinery/obs-config'));
  assert.ok(bloodCode.includes('pub fn scene_live_coding()'));
});

test('formatTimecode formats HH:MM:SS cleanly', () => {
  assert.equal(formatTimecode(0), '00:00:00');
  assert.equal(formatTimecode(3665), '01:01:05');
});
