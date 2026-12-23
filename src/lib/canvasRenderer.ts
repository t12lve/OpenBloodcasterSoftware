import type { BroadcastScene, SceneSource, TransitionKind } from '../types/studio';

const imageCache = new Map<string, HTMLImageElement>();

function getCachedImage(url?: string): HTMLImageElement | null {
  if (!url) return null;
  const existing = imageCache.get(url);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  imageCache.set(url, img);
  return null;
}

export function preloadSceneAssets(scenes: BroadcastScene[]): void {
  for (const scene of scenes) {
    getCachedImage(scene.thumbnailUrl);
    for (const src of scene.sources) {
      if (src.assetUrl) getCachedImage(src.assetUrl);
      if (src.secondaryAssetUrl) getCachedImage(src.secondaryAssetUrl);
    }
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSource(
  ctx: CanvasRenderingContext2D,
  src: SceneSource,
  scaleX: number,
  scaleY: number,
  timeSec: number,
  audioLevel: number,
  isSelected: boolean
): void {
  const x = src.transform.x * scaleX;
  const y = src.transform.y * scaleY;
  const w = src.transform.width * scaleX;
  const h = src.transform.height * scaleY;
  const accent = src.accentHex || '#C82333';

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, src.transform.opacityPct / 100));

  switch (src.kind) {
    case 'ColorMatte': {
      ctx.fillStyle = src.headline.startsWith('#') ? src.headline : '#0B0D11';
      ctx.fillRect(x, y, w, h);
      break;
    }

    case 'ImageBackdrop': {
      const img = getCachedImage(src.assetUrl);
      if (img) {
        drawCoverImage(ctx, img, x, y, w, h);
        const scrim = ctx.createLinearGradient(x, y, x, y + h);
        scrim.addColorStop(0, 'rgba(11, 13, 17, 0.35)');
        scrim.addColorStop(0.55, 'rgba(11, 13, 17, 0.25)');
        scrim.addColorStop(1, 'rgba(11, 13, 17, 0.72)');
        ctx.fillStyle = scrim;
        ctx.fillRect(x, y, w, h);
      } else {
        const grad = ctx.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, '#12161F');
        grad.addColorStop(1, '#1B1418');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);
      }
      break;
    }

    case 'CameraFeed': {
      ctx.save();
      drawRoundedRectPath(ctx, x, y, w, h, 8 * scaleX);
      ctx.clip();
      const img = getCachedImage(src.assetUrl);
      if (img) {
        drawCoverImage(ctx, img, x, y, w, h);
      } else {
        ctx.fillStyle = '#181E2B';
        ctx.fillRect(x, y, w, h);
      }
      // Subtle lower nameplate scrim
      if (src.headline) {
        const plateH = Math.max(26 * scaleY, 18);
        const scrim = ctx.createLinearGradient(x, y + h - plateH * 1.8, x, y + h);
        scrim.addColorStop(0, 'rgba(11,13,17,0)');
        scrim.addColorStop(1, 'rgba(11,13,17,0.85)');
        ctx.fillStyle = scrim;
        ctx.fillRect(x, y + h - plateH * 1.8, w, plateH * 1.8);

        ctx.fillStyle = '#E6E9EF';
        ctx.font = `600 ${Math.max(11, 20 * scaleY)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(src.headline, x + 18 * scaleX, y + h - 14 * scaleY);
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = Math.max(1, 2 * scaleX);
      drawRoundedRectPath(ctx, x, y, w, h, 8 * scaleX);
      ctx.stroke();
      break;
    }

    case 'DisplayCapture': {
      ctx.save();
      drawRoundedRectPath(ctx, x, y, w, h, 8 * scaleX);
      ctx.clip();
      ctx.fillStyle = '#0F131C';
      ctx.fillRect(x, y, w, h);

      // Editor title bar
      const barH = 44 * scaleY;
      ctx.fillStyle = '#161B26';
      ctx.fillRect(x, y, w, barH);
      ctx.fillStyle = '#9BA4B5';
      ctx.font = `500 ${Math.max(10, 19 * scaleY)}px "JetBrains Mono", monospace`;
      ctx.fillText(src.headline || 'bloodcast/gpu/device.blood', x + 22 * scaleX, y + 29 * scaleY);

      // Simulated live Blood native code inside IDE capture
      const lines = [
        'namespace bloodcast_gpu',
        '',
        'pub const GPU_ROW_ALIGN: u64 = 256',
        '',
        'pub fn RowLayout.compute(width: u64, height: u64, bpp: u64, align: u64) -> Option<RowLayout> {',
        '    if width == 0 || height == 0 || bpp == 0 { return .None }',
        '    let aligned_row = align_up(width * bpp, align)?',
        '    .Some(RowLayout { width, height, bytes_per_pixel: bpp, bytes_per_row: aligned_row, total_bytes: aligned_row * height })',
        '}',
        '',
        'pub fn FrameRing.acquire(mut ring: FrameRing) -> Option<GpuFence> {',
        '    if ring.in_flight() >= ring.slot_count { return .None }',
        '    let fence = GpuFence { epoch: ring.epoch, device_gen: ring.device_gen, serial: ring.next_serial }',
        '    ring.next_serial += 1',
        '    .Some(fence)',
        '}',
      ];
      const lineHeight = 38 * scaleY;
      const codeFontSize = Math.max(9, 20 * scaleY);
      ctx.font = `400 ${codeFontSize}px "JetBrains Mono", monospace`;

      lines.forEach((line, i) => {
        const ly = y + barH + 38 * scaleY + i * lineHeight;
        if (ly > y + h - 130 * scaleY) return;
        ctx.fillStyle = '#4B5568';
        ctx.fillText(String(i + 1).padStart(2, ' '), x + 20 * scaleX, ly);
        ctx.fillStyle =
          line.startsWith('pub ') || line.startsWith('namespace ')
            ? '#F87171'
            : line.includes('RowLayout') || line.includes('FrameRing') || line.includes('GpuFence')
              ? '#E2E8F0'
              : '#94A3B8';
        ctx.fillText(line, x + 68 * scaleX, ly);
      });

      // Integrated terminal output strip at bottom of IDE capture
      const termH = 128 * scaleY;
      const termY = y + h - termH;
      ctx.fillStyle = '#0A0D13';
      ctx.fillRect(x, termY, w, termH);
      ctx.strokeStyle = '#232938';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, termY);
      ctx.lineTo(x + w, termY);
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = `500 ${Math.max(9, 18 * scaleY)}px "JetBrains Mono", monospace`;
      ctx.fillText(`$ ${src.subline || 'blood check && blood test --engine vm'}`, x + 24 * scaleX, termY + 42 * scaleY);
      ctx.fillStyle = '#4ADE80';
      ctx.fillText('ok: check  |  ok: 0 lint findings  |  passed=11 failed=0', x + 24 * scaleX, termY + 84 * scaleY);
      ctx.restore();

      ctx.strokeStyle = '#262D3D';
      ctx.lineWidth = Math.max(1, 2 * scaleX);
      drawRoundedRectPath(ctx, x, y, w, h, 8 * scaleX);
      ctx.stroke();
      break;
    }

    case 'GridOverlay': {
      const gap = 20 * scaleX;
      const cellW = (w - gap) / 2;
      const cellH = (h - gap) / 2;
      const hostImg = getCachedImage(src.assetUrl);
      const guestImg = getCachedImage(src.secondaryAssetUrl);
      const activeIdx = Math.floor(timeSec / 3.5) % 4;
      const tiles = [
        { label: 'Alex Mercer · Host', img: hostImg },
        { label: 'Claire Laurent · Guest', img: guestImg },
        { label: 'Marc-Antoine · Vulkan', img: hostImg },
        { label: 'Elena Rostova · Metal', img: guestImg },
      ];

      tiles.forEach((tile, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const tx = x + col * (cellW + gap);
        const ty = y + row * (cellH + gap);
        const speaking = idx === activeIdx;

        ctx.save();
        drawRoundedRectPath(ctx, tx, ty, cellW, cellH, 8 * scaleX);
        ctx.clip();
        if (tile.img) {
          drawCoverImage(ctx, tile.img, tx, ty, cellW, cellH);
          if (idx >= 2) {
            ctx.fillStyle = 'rgba(11, 15, 25, 0.28)';
            ctx.fillRect(tx, ty, cellW, cellH);
          }
        } else {
          ctx.fillStyle = '#151A25';
          ctx.fillRect(tx, ty, cellW, cellH);
        }

        const scrim = ctx.createLinearGradient(tx, ty + cellH - 72 * scaleY, tx, ty + cellH);
        scrim.addColorStop(0, 'rgba(11,13,17,0)');
        scrim.addColorStop(1, 'rgba(11,13,17,0.86)');
        ctx.fillStyle = scrim;
        ctx.fillRect(tx, ty + cellH - 72 * scaleY, cellW, 72 * scaleY);

        ctx.fillStyle = '#F1F5F9';
        ctx.font = `600 ${Math.max(10, 22 * scaleY)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(tile.label, tx + 22 * scaleX, ty + cellH - 22 * scaleY);
        ctx.restore();

        ctx.strokeStyle = speaking ? accent : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = speaking ? Math.max(2, 4 * scaleX) : Math.max(1, 2 * scaleX);
        drawRoundedRectPath(ctx, tx, ty, cellW, cellH, 8 * scaleX);
        ctx.stroke();
      });
      break;
    }

    case 'CountdownClock': {
      const remainingSec = Math.max(0, 300 - Math.floor(timeSec % 300));
      const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
      const ss = String(remainingSec % 60).padStart(2, '0');

      ctx.fillStyle = 'rgba(11, 13, 17, 0.72)';
      drawRoundedRectPath(ctx, x, y, w, h, 10 * scaleX);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = Math.max(1, 2 * scaleX);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#D4D9E3';
      ctx.font = `600 ${Math.max(11, 28 * scaleY)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(src.headline || 'STREAM STARTING SOON', x + w / 2, y + 84 * scaleY);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 ${Math.max(28, 148 * scaleY)}px "JetBrains Mono", monospace`;
      ctx.fillText(`00:${mm}:${ss}`, x + w / 2, y + 244 * scaleY);

      ctx.fillStyle = '#9BA4B5';
      ctx.font = `400 ${Math.max(10, 24 * scaleY)}px "DM Sans", sans-serif`;
      ctx.fillText(src.subline || 'Open Bloodcast Software', x + w / 2, y + 324 * scaleY);
      ctx.textAlign = 'left';
      break;
    }

    case 'LowerThird': {
      ctx.fillStyle = 'rgba(13, 16, 23, 0.9)';
      drawRoundedRectPath(ctx, x, y, w, h, 6 * scaleX);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = Math.max(1, 2 * scaleX);
      ctx.stroke();

      // Subtle top crimson rule (clean broadcast graphic bar, not thick left border)
      ctx.fillStyle = accent;
      ctx.fillRect(x, y, Math.min(w, 120 * scaleX), Math.max(2, 4 * scaleY));

      const padX = 28 * scaleX;
      const isTallPanel = h > 240 * scaleY;
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `700 ${Math.max(12, (isTallPanel ? 32 : 34) * scaleY)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(src.headline || 'Headline', x + padX, y + (isTallPanel ? 68 : h * 0.44) * (isTallPanel ? scaleY : 1));

      ctx.fillStyle = '#A0AABF';
      ctx.font = `400 ${Math.max(10, (isTallPanel ? 22 : 22) * scaleY)}px "DM Sans", sans-serif`;
      const subText = src.subline || '';
      if (isTallPanel) {
        const words = subText.split(' ');
        let line = '';
        let lineY = y + 118 * scaleY;
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > w - padX * 2) {
            ctx.fillText(line, x + padX, lineY);
            line = word;
            lineY += 34 * scaleY;
          } else {
            line = test;
          }
        }
        if (line) ctx.fillText(line, x + padX, lineY);

        // Structured checklist items for Workshop Agenda Panel
        const items = [
          '01. Blood 0.0.19 ownership & effects',
          '02. 256B RowLayout texture pitch',
          '03. Triple-buffered GpuFence ring',
          '04. DX12 / Vulkan / Metal dispatch',
        ];
        ctx.font = `500 ${Math.max(9, 20 * scaleY)}px "JetBrains Mono", monospace`;
        items.forEach((item, idx) => {
          const iy = y + 260 * scaleY + idx * 54 * scaleY;
          if (iy < y + h - 32 * scaleY) {
            ctx.fillStyle = idx === 1 ? '#F8FAFC' : '#7C879C';
            ctx.fillText(item, x + padX, iy);
          }
        });
      } else {
        ctx.fillText(subText, x + padX, y + h * 0.78);
      }
      break;
    }

    case 'AudioVisualizer': {
      ctx.fillStyle = 'rgba(11, 13, 17, 0.62)';
      drawRoundedRectPath(ctx, x, y, w, h, 6 * scaleX);
      ctx.fill();

      const bars = 48;
      const innerPad = 24 * scaleX;
      const barGap = 8 * scaleX;
      const barW = Math.max(2, (w - innerPad * 2 - barGap * (bars - 1)) / bars);
      for (let i = 0; i < bars; i++) {
        const wave =
          0.35 +
          0.45 * Math.abs(Math.sin(timeSec * 3.1 + i * 0.34)) * (0.55 + audioLevel * 0.75) +
          0.2 * Math.abs(Math.cos(timeSec * 5.2 - i * 0.21));
        const barH = Math.max(6 * scaleY, Math.min(h - 24 * scaleY, wave * (h - 24 * scaleY)));
        const bx = x + innerPad + i * (barW + barGap);
        const by = y + h - 12 * scaleY - barH;
        ctx.fillStyle = i % 6 === 0 ? accent : '#CBD5E1';
        ctx.fillRect(bx, by, barW, barH);
      }
      break;
    }
  }

  // Subtle selection bounding box when selected in Studio Preview
  if (isSelected) {
    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.setLineDash([]);
  }

  ctx.restore();
}

export function renderSceneToCanvas(
  ctx: CanvasRenderingContext2D,
  scene: BroadcastScene,
  width: number,
  height: number,
  timeSec: number,
  audioLevel: number,
  selectedSourceId?: string | null
): void {
  const scaleX = width / 1920;
  const scaleY = height / 1080;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#0B0D11';
  ctx.fillRect(0, 0, width, height);

  const ordered = [...scene.sources]
    .filter((s) => s.visible)
    .sort((a, b) => a.transform.zIndex - b.transform.zIndex);

  for (const src of ordered) {
    drawSource(ctx, src, scaleX, scaleY, timeSec, audioLevel, selectedSourceId === src.id);
  }
}

export function renderTransitionFrame(
  ctx: CanvasRenderingContext2D,
  fromScene: BroadcastScene,
  toScene: BroadcastScene,
  transition: TransitionKind,
  progress: number,
  width: number,
  height: number,
  timeSec: number,
  audioLevel: number
): void {
  const t = Math.max(0, Math.min(1, progress));
  const eased = 1 - Math.pow(1 - t, 3);

  if (transition === 'Cut' || t >= 1) {
    renderSceneToCanvas(ctx, toScene, width, height, timeSec, audioLevel, null);
    return;
  }

  if (transition === 'Fade') {
    renderSceneToCanvas(ctx, fromScene, width, height, timeSec, audioLevel, null);
    ctx.save();
    ctx.globalAlpha = eased;
    renderSceneToCanvas(ctx, toScene, width, height, timeSec, audioLevel, null);
    ctx.restore();
    return;
  }

  if (transition === 'SlideLeft') {
    const offset = width * eased;
    ctx.save();
    ctx.translate(-offset, 0);
    renderSceneToCanvas(ctx, fromScene, width, height, timeSec, audioLevel, null);
    ctx.restore();

    ctx.save();
    ctx.translate(width - offset, 0);
    renderSceneToCanvas(ctx, toScene, width, height, timeSec, audioLevel, null);
    ctx.restore();
    return;
  }

  // BloodWipe: diagonal crimson broadcast wipe transitioning from old to new scene
  renderSceneToCanvas(ctx, fromScene, width, height, timeSec, audioLevel, null);
  const wipeX = width * eased;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(wipeX + 90, 0);
  ctx.lineTo(wipeX - 90, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.clip();
  renderSceneToCanvas(ctx, toScene, width, height, timeSec, audioLevel, null);
  ctx.restore();

  // Leading crimson blade
  ctx.save();
  ctx.strokeStyle = '#C82333';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wipeX + 90, 0);
  ctx.lineTo(wipeX - 90, height);
  ctx.stroke();
  ctx.restore();
}
