/**
 * Modular image transformation engine.
 * Mode A: 100% offline HTML5 Canvas compositing preserving the child's recognisable face.
 * Mode B: Optional server-side AI generation (wired in Phase C) with automatic Mode A fallback.
 */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawThemedBackground(ctx, animalId, w, h) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, w * 0.7);
  if (animalId === 'eagle') {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(1, '#0c2461');
  } else if (animalId === 'cheetah') {
    grad.addColorStop(0, '#fbbf24');
    grad.addColorStop(1, '#7c2d12');
  } else if (animalId === 'dolphin') {
    grad.addColorStop(0, '#06b6d4');
    grad.addColorStop(1, '#082f49');
  } else if (animalId === 'gecko') {
    grad.addColorStop(0, '#10b981');
    grad.addColorStop(1, '#25144a');
  } else {
    grad.addColorStop(0, '#6d28d9');
    grad.addColorStop(1, '#090d24');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawAnimalEffects(ctx, animalId, w, h) {
  ctx.save();
  if (animalId === 'eagle' || animalId === 'bat') {
    // Stylised superhero wings behind portrait
    ctx.fillStyle = animalId === 'eagle' ? 'rgba(255, 212, 38, 0.85)' : 'rgba(167, 139, 250, 0.85)';
    ctx.strokeStyle = '#0c1230';
    ctx.lineWidth = 6;

    // Left wing
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.48);
    ctx.quadraticCurveTo(w * 0.08, h * 0.14, w * 0.06, h * 0.52);
    ctx.quadraticCurveTo(w * 0.16, h * 0.68, w * 0.34, h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right wing
    ctx.beginPath();
    ctx.moveTo(w * 0.66, h * 0.48);
    ctx.quadraticCurveTo(w * 0.92, h * 0.14, w * 0.94, h * 0.52);
    ctx.quadraticCurveTo(w * 0.84, h * 0.68, w * 0.66, h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (animalId === 'cheetah') {
    // Speed trails
    ctx.strokeStyle = '#ffd426';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      const y = h * (0.2 + i * 0.12);
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w * 0.28, y);
      ctx.moveTo(w * 0.72, y);
      ctx.lineTo(w - 40, y);
      ctx.stroke();
    }
  } else if (animalId === 'dolphin') {
    // Sonar waves & bubbles
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.65)';
    ctx.lineWidth = 6;
    for (let r = 240; r <= 340; r += 45) {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (animalId === 'gecko') {
    // Climbing grip rings
    ctx.strokeStyle = 'rgba(46, 229, 157, 0.7)';
    ctx.lineWidth = 8;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(40, 40, w - 80, h - 80);
  }
  ctx.restore();
}

export async function transformLocally({ photoDataUrl, animal, animalConfig, width = 960, height = 720 }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  drawThemedBackground(ctx, animal.id, width, height);
  drawAnimalEffects(ctx, animal.id, width, height);

  // Preserve child's recognisable face in a glowing superhero emblem frame
  const photoImg = await loadImage(photoDataUrl);
  const cx = width * 0.5;
  const cy = height * 0.46;
  const radius = Math.min(width, height) * 0.30;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const scale = Math.max((radius * 2) / photoImg.width, (radius * 2) / photoImg.height);
  const drawW = photoImg.width * scale;
  const drawH = photoImg.height * scale;
  ctx.drawImage(photoImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  ctx.restore();

  // Superhero ring border
  ctx.strokeStyle = animalConfig?.accentColor || '#ffd426';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Animal badge bottom-right
  try {
    const badgeImg = await loadImage(animal.img);
    ctx.drawImage(badgeImg, width - 190, height - 180, 150, 130);
  } catch {
    // Non-fatal if badge fails
  }

  // Comic banner at bottom
  ctx.fillStyle = 'rgba(12, 18, 48, 0.85)';
  ctx.fillRect(0, height - 96, width, 96);
  ctx.fillStyle = '#ffd426';
  ctx.font = '900 34px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DNA LAB • ${(animalConfig?.superpower || animal.power).toUpperCase()}`, width / 2, height - 38);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  canvas.width = 0;
  canvas.height = 0;

  return {
    dataUrl,
    mode: 'local',
    label: 'Local Lab Composite (Offline)',
  };
}

export async function transformWithAi({ photoDataUrl, animal, animalConfig, width, height, config }) {
  const endpoint = config?.aiBackendUrl;
  if (!endpoint || !navigator.onLine) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config?.aiTimeoutMs || 12000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        imageBase64: photoDataUrl,
        animalId: animal.id,
        prompt: animalConfig?.aiPrompt || '',
        width,
        height,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.imageDataUrl) return null;
    return {
      dataUrl: data.imageDataUrl,
      mode: 'ai',
      label: 'AI-Generated Portrait',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function transformPortrait(params) {
  const { consentGiven, config } = params;
  if (consentGiven && config?.aiBackendUrl) {
    const aiResult = await transformWithAi(params);
    if (aiResult) return aiResult;
    const fallback = await transformLocally(params);
    return { ...fallback, label: 'Local Lab Composite (Offline Fallback)' };
  }
  return transformLocally(params);
}
