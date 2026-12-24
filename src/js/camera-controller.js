/**
 * Privacy-first camera controller using MediaDevices.getUserMedia.
 * Never activates automatically; stops all tracks immediately on cleanup.
 */

let activeStream = null;

export async function startCameraPreview(videoEl) {
  stopCameraStream();
  if (!navigator.mediaDevices?.getUserMedia) {
    return { ok: false, reason: 'unavailable', message: 'Camera API is not available in this browser context.' };
  }

  try {
    activeStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 960 },
        height: { ideal: 720 },
      },
      audio: false,
    });
    if (videoEl) {
      videoEl.srcObject = activeStream;
      await videoEl.play().catch(() => {});
    }
    return { ok: true };
  } catch (err) {
    const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
    return {
      ok: false,
      reason: denied ? 'denied' : 'unavailable',
      message: denied
        ? 'Camera permission was declined. You can retry or use our Demo Explorer portrait.'
        : 'No camera was detected. You can still try the transformation using our Demo Explorer portrait.',
    };
  }
}

export function captureStillFrame(videoEl, width = 960, height = 720) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx || !videoEl || !videoEl.videoWidth) {
    canvas.width = 0;
    return null;
  }

  // Mirror horizontally to match natural front-camera preview
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(videoEl, 0, 0, width, height);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}

export function createDemoAvatarDataUrl(width = 960, height = 720) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(width / 2, height * 0.4, 40, width / 2, height / 2, width * 0.6);
  grad.addColorStop(0, '#3b1d7a');
  grad.addColorStop(1, '#0c1230');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Friendly explorer silhouette
  ctx.fillStyle = '#00d4ff';
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.36, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f7c89c';
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.36, 94, 0, Math.PI * 2);
  ctx.fill();

  // Smile & eyes
  ctx.fillStyle = '#0c1230';
  ctx.beginPath();
  ctx.arc(width / 2 - 32, height * 0.34, 11, 0, Math.PI * 2);
  ctx.arc(width / 2 + 32, height * 0.34, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(width / 2, height * 0.38, 36, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Explorer suit shoulders
  ctx.fillStyle = '#ffd426';
  ctx.beginPath();
  ctx.ellipse(width / 2, height * 0.72, 190, 140, 0, Math.PI, 0);
  ctx.fill();

  const dataUrl = canvas.toDataURL('image/png');
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}

export function stopCameraStream() {
  if (activeStream) {
    activeStream.getTracks().forEach((t) => t.stop());
    activeStream = null;
  }
}
