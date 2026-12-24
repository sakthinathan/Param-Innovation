/**
 * Isolated orchestrator for the AI Animal Superpower Transformation Booth.
 * Preserves existing DNA LAB state, pauses gallery/inactivity timers while open,
 * and deletes all captured/generated portraits on exit.
 */

import { captureStillFrame, createDemoAvatarDataUrl, startCameraPreview, stopCameraStream } from './camera-controller.js';
import { transformPortrait } from './image-transformer.js';
import {
  renderCaptureView,
  renderGuardianConsentView,
  renderResultView,
  renderTransformingView,
  renderWelcomeView,
} from './transformation-ui.js';
import { playUiTone } from './audio.js';

let boothConfig = null;
let capturedPhotoUrl = null;
let generatedResult = null;
let selectedAnimalId = 'eagle';
let guardianConsentGiven = false;
let isCountingDown = false;

async function loadConfig() {
  if (boothConfig) return boothConfig;
  const res = await fetch('data/superpower-config.json');
  if (!res.ok) throw new Error('Failed to load superpower-config.json');
  boothConfig = await res.json();
  return boothConfig;
}

function wipeEphemeralImages() {
  capturedPhotoUrl = null;
  generatedResult = null;
  isCountingDown = false;
  stopCameraStream();
}

export async function openSuperpowerBooth({ animals, onPauseExisting, onResumeExisting }) {
  const root = document.getElementById('superpower-booth-root');
  if (!root) return;

  onPauseExisting?.();
  wipeEphemeralImages();
  selectedAnimalId = animals[0]?.id || 'eagle';

  try {
    await loadConfig();
  } catch {
    onResumeExisting?.();
    return;
  }

  const closeBooth = () => {
    guardianConsentGiven = false;
    wipeEphemeralImages();
    root.innerHTML = '';
    root.classList.add('hidden');
    onResumeExisting?.();
  };

  const openCaptureStep = async () => {
    wipeEphemeralImages();
    let cameraError = null;

    const drawCapture = async (skipCameraStart = false) => {
      renderCaptureView(root, {
        animals,
        selectedAnimalId,
        cameraError,
        onSelectAnimal: (id) => {
          playUiTone('tap');
          selectedAnimalId = id;
          root.querySelectorAll('.booth-animal-btn').forEach((b) => {
            b.classList.toggle('selected', b.dataset.animalId === id);
          });
        },
        onCapture: async () => {
          if (isCountingDown) return;
          isCountingDown = true;
          const cdEl = root.querySelector('#booth-countdown');
          const videoEl = root.querySelector('#booth-video');
          if (cdEl) {
            cdEl.classList.remove('hidden');
            for (const n of ['3', '2', '1']) {
              cdEl.textContent = n;
              playUiTone('tap');
              await new Promise((r) => setTimeout(r, 900));
            }
          }
          capturedPhotoUrl = captureStillFrame(videoEl, boothConfig.portraitWidth, boothConfig.portraitHeight);
          stopCameraStream();
          isCountingDown = false;
          if (!capturedPhotoUrl) {
            capturedPhotoUrl = createDemoAvatarDataUrl(boothConfig.portraitWidth, boothConfig.portraitHeight);
          }
          await runTransformation();
        },
        onUseDemo: async () => {
          playUiTone('tap');
          capturedPhotoUrl = createDemoAvatarDataUrl(boothConfig.portraitWidth, boothConfig.portraitHeight);
          await runTransformation();
        },
        onRetryCamera: () => {
          cameraError = null;
          drawCapture(false);
        },
        onClose: closeBooth,
      });

      if (!skipCameraStart && !cameraError) {
        const videoEl = root.querySelector('#booth-video');
        const cam = await startCameraPreview(videoEl);
        if (!cam.ok) {
          cameraError = cam.message;
          drawCapture(true);
        }
      }
    };

    await drawCapture(false);
  };

  const runTransformation = async () => {
    const animal = animals.find((a) => a.id === selectedAnimalId) || animals[0];
    const animalConfig = boothConfig.animals?.[animal.id];
    renderTransformingView(root, animal);
    playUiTone('scan');

    await new Promise((r) => setTimeout(r, 900));
    const [wattsonSvg, bitSvg, transformed] = await Promise.all([
      fetch('assets/characters/char_wattson.svg').then((r) => (r.ok ? r.text() : '')).catch(() => ''),
      fetch('assets/characters/char_bit.svg').then((r) => (r.ok ? r.text() : '')).catch(() => ''),
      transformPortrait({
        photoDataUrl: capturedPhotoUrl,
        animal,
        animalConfig,
        width: boothConfig.portraitWidth,
        height: boothConfig.portraitHeight,
        consentGiven: guardianConsentGiven,
        config: boothConfig,
      }),
    ]);
    generatedResult = transformed;
    playUiTone('celebrate');

    renderResultView(root, {
      result: generatedResult,
      animal,
      animalConfig,
      wattsonSvg,
      bitSvg,
      onRetake: () => {
        playUiTone('tap');
        openCaptureStep();
      },
      onPrint: () => {
        playUiTone('tap');
        window.print();
      },
      onClose: () => {
        playUiTone('tap');
        closeBooth();
      },
    });
  };

  root.classList.remove('hidden');
  renderWelcomeView(root, {
    hasAiConfigured: Boolean(boothConfig.aiBackendUrl),
    onStartLocal: () => {
      playUiTone('tap');
      guardianConsentGiven = false;
      openCaptureStep();
    },
    onRequestAiConsent: () => {
      playUiTone('tap');
      renderGuardianConsentView(root, {
        onApprove: () => {
          playUiTone('tap');
          guardianConsentGiven = true;
          openCaptureStep();
        },
        onDecline: () => {
          playUiTone('tap');
          guardianConsentGiven = false;
          openCaptureStep();
        },
      });
    },
    onClose: closeBooth,
  });
}
