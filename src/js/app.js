import { getState, resetState, resetFullVisitorSession, canAcceptTap } from './state.js';
import {
  loadAudioManifest,
  playBgm,
  playSfx,
  playUiTone,
  playVoiceSequence,
  setMuted,
  stopAllAudio,
  stopVoice,
  unlockAudio,
} from './audio.js';
import { initInactivityMonitor, setInactivityPaused } from './inactivity.js';
import { initVideoController, playSceneVideo, stopVideo } from './video.js';
import { renderQuestionOverlay, renderSpecimenDetail, renderSpecimenRing } from './overlays.js';
import { cancelTimeline, delay, isTimelineActive, startTimelineRun } from './timeline.js';
import { openSuperpowerBooth } from './superpower-booth.js';

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

let contentData = null;
let galleryIdleTimer = null;
const svgCache = new Map();

const el = (id) => document.getElementById(id);

function scaleStageToViewport() {
  const stage = el('stage');
  if (!stage) return;
  const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
  stage.style.transform = `scale(${scale})`;
}

function showError(message) {
  const banner = el('error-banner');
  const msgEl = el('error-message');
  if (msgEl) msgEl.textContent = message;
  banner?.classList.remove('hidden');
}

async function fetchSvgText(path) {
  if (svgCache.has(path)) return svgCache.get(path);
  try {
    const res = await fetch(path);
    if (!res.ok) return '';
    const txt = await res.text();
    svgCache.set(path, txt);
    return txt;
  } catch {
    return '';
  }
}

function applyCharacterStates(wattsonState, bitState, activeSpeaker = null) {
  const wSlot = el('wattson-slot');
  const bSlot = el('bit-slot');
  const wSvg = document.querySelector('#wattson-slot svg');
  const bSvg = document.querySelector('#bit-slot svg');
  if (wSvg && wattsonState) {
    wSvg.setAttribute('class', `char-wattson state-${wattsonState}`);
  }
  if (bSvg && bitState) {
    bSvg.setAttribute('class', `char-bit state-${bitState}`);
  }
  wSlot?.classList.toggle('speaking-wattson', activeSpeaker === 'WATTSON');
  bSlot?.classList.toggle('speaking-bit', activeSpeaker === 'B.I.T.');
}

function showConfettiBurst(count = 36) {
  const stage = el('stage');
  if (!stage) return;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  const colors = ['#ffd426', '#00d4ff', '#ff7a1a', '#2ee59d', '#a78bfa'];
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${(i / count) * 100 + (Math.random() * 4 - 2)}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    layer.appendChild(piece);
  }
  stage.appendChild(layer);
  setTimeout(() => layer.remove(), 3200);
}

function clearGalleryTimer() {
  if (galleryIdleTimer) {
    clearTimeout(galleryIdleTimer);
    galleryIdleTimer = null;
  }
}

function goToScene(index) {
  const state = getState();
  if (!contentData || index < 0 || index >= contentData.scenes.length) return;

  cancelTimeline();
  clearGalleryTimer();
  stopVoice();
  stopVideo();
  state.sceneIndex = index;
  state.selectedAnimalId = null;

  renderCurrentScene();
}

function resetToAttract(fullReset = true) {
  cancelTimeline();
  clearGalleryTimer();
  stopAllAudio();
  stopVideo();
  if (fullReset) {
    resetFullVisitorSession();
  } else {
    resetState();
  }
  el('restart-modal')?.classList.add('hidden');
  renderCurrentScene();
}

function updateChrome(scene) {
  const state = getState();
  const isAttract = scene.type === 'attract';
  el('utility-bar')?.classList.toggle('hidden', isAttract);
  el('bottom-bar')?.classList.toggle('hidden', isAttract);
  el('scene-root')?.classList.toggle('attract-full', isAttract);

  const stage = el('stage');
  if (stage) {
    const envUrl = scene.env || 'assets/env/env_lab_bg_main.svg';
    stage.style.backgroundImage = `url("${envUrl}")`;
    stage.style.backgroundSize = 'cover';
  }

  const dots = el('progress-dots');
  if (dots && contentData) {
    dots.innerHTML = contentData.scenes
      .map((s, idx) => {
        const cls = idx === state.sceneIndex ? 'active' : idx < state.sceneIndex ? 'done' : '';
        return `<span class="progress-dot ${cls}" title="Step ${s.step}"></span>`;
      })
      .join('');
  }

  el('caption-bar')?.classList.toggle('hidden', !state.captionsEnabled);
}

function setCaption(speaker, text) {
  const speakerEl = el('caption-speaker');
  const textEl = el('caption-text');
  if (speakerEl) {
    speakerEl.textContent = speaker ? `${speaker}:` : '';
    speakerEl.classList.toggle('bit', speaker === 'B.I.T.');
  }
  if (textEl) {
    textEl.textContent = text || '';
  }
}

function setActions(buttons) {
  const actionBar = el('action-bar');
  if (!actionBar) return;
  actionBar.innerHTML = '';
  actionBar.classList.toggle('hidden', buttons.length === 0);
  buttons.forEach(({ label, variant = 'primary', onClick }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = variant === 'secondary' ? 'btn-secondary' : 'btn-primary';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      playUiTone('tap');
      onClick();
    });
    actionBar.appendChild(btn);
  });
}

function buildCinematicStage(wattsonSvg, bitSvg, centerHtml = '') {
  return `
    <div class="cinematic-stage scene-enter">
      <div id="wattson-slot" class="char-slot-left" title="Tap Professor Wattson">${wattsonSvg}</div>
      <div id="center-stage" class="center-stage-area">${centerHtml}</div>
      <div id="bit-slot" class="char-slot-right" title="Tap B.I.T.">${bitSvg}</div>
    </div>
  `;
}

function wireCharacterTapReactions() {
  el('wattson-slot')?.addEventListener('click', () => {
    if (!canAcceptTap()) return;
    playUiTone('tap');
    showConfettiBurst(14);
    applyCharacterStates('celebrate_wave', null, 'WATTSON');
  });
  el('bit-slot')?.addEventListener('click', () => {
    if (!canAcceptTap()) return;
    playUiTone('scan');
    applyCharacterStates(null, 'happy_sparkle', 'B.I.T.');
  });
}

function playSceneBeats(beats, runId) {
  return new Promise((resolve) => {
    if (!beats?.length) return resolve();
    const steps = beats.map((b) => ({
      voId: b.voId,
      onStart: (entry) => {
        if (!isTimelineActive(runId)) return;
        applyCharacterStates(b.wattson, b.bit, entry?.speaker || null);
        const propImg = document.getElementById('stage-prop-img');
        if (propImg) {
          propImg.className = b.propAnim || 'prop-kinetic';
        }
        if (b.sfx) {
          playSfx(b.sfx);
          if (b.sfx === 'sfx_confetti') showConfettiBurst(36);
        }
      },
    }));
    playVoiceSequence(steps, setCaption, () => {
      applyCharacterStates(null, null, null);
      resolve();
    });
  });
}

async function renderCurrentScene() {
  const state = getState();
  const scene = contentData.scenes[state.sceneIndex];
  const root = el('scene-root');
  if (!root || !scene) return;

  const runId = startTimelineRun();
  updateChrome(scene);
  setActions([]);
  if (scene.bgm) playBgm(scene.bgm);

  const [wattsonSvg, bitSvg] = await Promise.all([
    fetchSvgText('assets/characters/char_wattson.svg'),
    fetchSvgText('assets/characters/char_bit.svg'),
  ]);
  if (!isTimelineActive(runId)) return;

  if (scene.type === 'attract') {
    setInactivityPaused(true);
    setCaption('', '');
    playSceneVideo(scene.video, { loop: true });
    root.innerHTML = `
      <div class="attract-screen" id="attract-tap-area">
        <div>
          <h1 class="attract-title">${scene.title}</h1>
          <p class="attract-tagline">${scene.tagline}</p>
        </div>
        <div style="display: flex; align-items: center; justify-content: center; gap: 64px; width: 100%;">
          <div id="wattson-slot" style="width: 300px; height: 430px;">${wattsonSvg}</div>
          <img src="assets/props/prop_holo_dna.svg" alt="DNA Helix" class="prop-holo-dna" style="height: 360px;" />
          <div id="bit-slot" style="width: 240px; height: 240px;">${bitSvg}</div>
        </div>
        <button class="btn-primary" id="btn-attract-start" type="button" style="min-width: 480px; height: 124px; font-size: 38px;">
          ${scene.cta}
        </button>
      </div>
    `;
    applyCharacterStates('idle_confident', 'hover_idle');
    el('attract-tap-area')?.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      unlockAudio();
      playUiTone('tap');
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      if (screen.orientation?.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
      goToScene(1);
    });
    return;
  }

  if (scene.type === 'story') {
    setInactivityPaused(true);
    const propHtml = scene.prop
      ? `<img id="stage-prop-img" class="prop-kinetic" src="${scene.prop}" alt="" style="max-width: 560px; max-height: 440px; object-fit: contain;" />`
      : '';
    root.innerHTML = buildCinematicStage(wattsonSvg, bitSvg, propHtml);
    wireCharacterTapReactions();
    setActions([
      { label: 'NEXT ⏭', variant: 'secondary', onClick: () => goToScene(state.sceneIndex + 1) },
    ]);

    playSceneVideo(scene.video, { loop: true });
    await playSceneBeats(scene.beats, runId);
    if (!isTimelineActive(runId)) return;

    const ok = await delay(500, runId);
    if (ok) goToScene(state.sceneIndex + 1);
    return;
  }

  if (scene.type === 'quiz') {
    setInactivityPaused(false);
    playSceneVideo(scene.video, { loop: true });
    root.innerHTML = buildCinematicStage(wattsonSvg, bitSvg, '<div id="holo-mount" style="width: 100%; display: flex; justify-content: center;"></div>');
    wireCharacterTapReactions();
    applyCharacterStates('idle_confident', 'address_visitor');

    const mount = el('holo-mount');
    const handleAnswer = async (opt) => {
      state.quizAnswers[scene.id] = opt.id;
      setInactivityPaused(true);
      renderQuestionOverlay(mount, scene, opt.id, () => {});
      const voId = opt.correct ? scene.voCorrect : scene.voWrong;
      applyCharacterStates(opt.correct ? 'celebrate_wave' : 'thoughtful_teach', opt.correct ? 'happy_sparkle' : 'skeptical_stare');

      await new Promise((resolve) => {
        playVoiceSequence([{ voId }], setCaption, resolve);
      });
      if (!isTimelineActive(runId)) return;

      const ok = await delay(600, runId);
      if (ok) goToScene(state.sceneIndex + 1);
    };

    renderQuestionOverlay(mount, scene, null, handleAnswer);
    setActions([
      { label: 'NEXT ⏭', variant: 'secondary', onClick: () => goToScene(state.sceneIndex + 1) },
    ]);
    if (scene.voPrompt) {
      playVoiceSequence([{ voId: scene.voPrompt }], setCaption);
    }
    return;
  }

  if (scene.type === 'gallery') {
    setInactivityPaused(false);
    playSceneVideo(scene.video, { loop: true });
    root.innerHTML = buildCinematicStage(wattsonSvg, bitSvg, '<div id="holo-mount" style="width: 100%; display: flex; justify-content: center;"></div>');
    wireCharacterTapReactions();
    applyCharacterStates('excited_explain', 'hover_idle');

    const mount = el('holo-mount');

    const scheduleGalleryAutoAdvance = () => {
      clearGalleryTimer();
      galleryIdleTimer = setTimeout(() => {
        if (isTimelineActive(runId)) goToScene(state.sceneIndex + 1);
      }, scene.galleryAutoAdvanceMs || 35000);
    };

    const showRing = (playIntro = false) => {
      if (!isTimelineActive(runId)) return;
      if (state.visitedAnimals.size >= scene.animals.length) {
        delay(800, runId).then((ok) => {
          if (ok) goToScene(state.sceneIndex + 1);
        });
        return;
      }
      applyCharacterStates('idle_confident', 'hover_idle');
      renderSpecimenRing(mount, scene, state.visitedAnimals, selectAnimal);
      scheduleGalleryAutoAdvance();
      if (playIntro && scene.voIntro) {
        playVoiceSequence([{ voId: scene.voIntro }], setCaption);
      }
    };

    const selectAnimal = async (animal) => {
      clearGalleryTimer();
      setInactivityPaused(true);
      state.visitedAnimals.add(animal.id);
      applyCharacterStates('excited_explain', 'scan_beam');
      renderSpecimenDetail(mount, animal);

      await new Promise((resolve) => {
        playVoiceSequence(
          [
            { voId: animal.voExplain, onStart: () => applyCharacterStates('thoughtful_teach', 'scan_beam') },
            { voId: animal.voReact, onStart: () => applyCharacterStates('celebrate_wave', 'happy_sparkle') },
          ],
          setCaption,
          resolve
        );
      });
      if (!isTimelineActive(runId)) return;

      setInactivityPaused(false);
      const ok = await delay(600, runId);
      if (ok) showRing(false);
    };

    showRing(true);
    setActions([
      {
        label: '🦸 UNLOCK YOUR ANIMAL SUPERPOWER',
        variant: 'primary',
        onClick: () => {
          openSuperpowerBooth({
            animals: scene.animals,
            onPauseExisting: () => {
              clearGalleryTimer();
              setInactivityPaused(true);
              stopVoice();
            },
            onResumeExisting: () => {
              if (isTimelineActive(runId)) {
                setInactivityPaused(false);
                scheduleGalleryAutoAdvance();
              }
            },
          });
        },
      },
      { label: 'NEXT ⏭', variant: 'secondary', onClick: () => goToScene(state.sceneIndex + 1) },
    ]);
    return;
  }

  if (scene.type === 'final') {
    setInactivityPaused(true);
    playUiTone('celebrate');
    showConfettiBurst(52);
    playSceneVideo(scene.video, { loop: true });
    const bannerHtml = `
      <div class="holo-overlay holo-glass" style="text-align: center;">
        <h2 class="scene-heading" style="font-size: 46px; margin: 0;">${scene.banner}</h2>
      </div>
    `;
    root.innerHTML = buildCinematicStage(wattsonSvg, bitSvg, bannerHtml);
    setActions([{ label: scene.cta, onClick: () => resetToAttract(false) }]);

    await playSceneBeats(scene.beats, runId);
    if (!isTimelineActive(runId)) return;

    const ok = await delay(20000, runId);
    if (ok) resetToAttract(true);
  }
}

function wireUtilityControls() {
  el('btn-cc')?.addEventListener('click', () => {
    if (!canAcceptTap()) return;
    const state = getState();
    state.captionsEnabled = !state.captionsEnabled;
    const btn = el('btn-cc');
    btn?.classList.toggle('active', state.captionsEnabled);
    btn?.setAttribute('aria-pressed', String(state.captionsEnabled));
    el('caption-bar')?.classList.toggle('hidden', !state.captionsEnabled);
    playUiTone('tap');
  });

  el('btn-mute')?.addEventListener('click', () => {
    if (!canAcceptTap()) return;
    const state = getState();
    state.muted = !state.muted;
    setMuted(state.muted);
    const icon = el('mute-icon');
    if (icon) icon.textContent = state.muted ? '🔇' : '🔊';
    el('btn-mute')?.setAttribute('aria-pressed', String(state.muted));
  });

  el('btn-home')?.addEventListener('click', () => {
    if (!canAcceptTap()) return;
    playUiTone('tap');
    el('restart-modal')?.classList.remove('hidden');
  });

  el('btn-restart-cancel')?.addEventListener('click', () => {
    el('restart-modal')?.classList.add('hidden');
  });

  el('btn-restart-confirm')?.addEventListener('click', () => {
    playUiTone('tap');
    resetToAttract(true);
  });

  el('btn-error-reset')?.addEventListener('click', () => {
    el('error-banner')?.classList.add('hidden');
    resetToAttract(true);
  });
}

async function bootstrap() {
  scaleStageToViewport();
  window.addEventListener('resize', scaleStageToViewport);
  window.addEventListener('error', () => showError('Unexpected error detected. Tap Restart to recover.'));
  window.addEventListener('unhandledrejection', () => showError('Data loading issue detected. Tap Restart to recover.'));

  initVideoController();
  wireUtilityControls();
  initInactivityMonitor(() => resetToAttract(true));

  try {
    const [contentRes] = await Promise.all([
      fetch('data/content.json'),
      loadAudioManifest(),
      fetchSvgText('assets/characters/char_wattson.svg'),
      fetchSvgText('assets/characters/char_bit.svg'),
    ]);
    if (!contentRes.ok) throw new Error(`HTTP ${contentRes.status}`);
    contentData = await contentRes.json();
    renderCurrentScene();
  } catch (err) {
    showError(`Unable to load offline content (${err.message}).`);
  }
}

bootstrap();
