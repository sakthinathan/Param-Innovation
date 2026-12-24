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
} from './audio.js';
import { initInactivityMonitor, setInactivityPaused, touchActivity } from './inactivity.js';

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

let contentData = null;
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

function applyCharacterStates(wattsonState, bitState) {
  const wSvg = document.querySelector('#wattson-slot svg');
  const bSvg = document.querySelector('#bit-slot svg');
  if (wSvg && wattsonState) {
    wSvg.setAttribute('class', `char-wattson state-${wattsonState}`);
  }
  if (bSvg && bitState) {
    bSvg.setAttribute('class', `char-bit state-${bitState}`);
  }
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

function goToScene(index) {
  const state = getState();
  if (!contentData || index < 0 || index >= contentData.scenes.length) return;

  stopVoice();
  state.sceneIndex = index;
  state.selectedAnimalId = null;

  renderCurrentScene();
}

function resetToAttract(fullReset = true) {
  stopAllAudio();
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
  if (stage && scene.env) {
    stage.style.backgroundImage = `url("${scene.env}")`;
    stage.style.backgroundSize = 'cover';
  } else if (stage) {
    stage.style.backgroundImage = `url("assets/env/env_lab_bg_main.svg")`;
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
  buttons.forEach(({ label, variant = 'primary', disabled = false, onClick }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = variant === 'secondary' ? 'btn-secondary' : 'btn-primary';
    btn.textContent = label;
    btn.disabled = disabled;
    btn.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      playUiTone('tap');
      onClick();
    });
    actionBar.appendChild(btn);
  });
}

async function mountCharacterStage(wattsonSvg, bitSvg, propPath) {
  return `
    <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: flex-end; justify-content: space-between; padding: 16px 48px;">
      <div id="wattson-slot" style="width: 340px; height: 490px;">${wattsonSvg}</div>
      <div id="prop-slot" style="width: 520px; height: 420px; display: flex; align-items: center; justify-content: center;">
        ${propPath ? `<img src="${propPath}" alt="" style="max-width: 100%; max-height: 100%; object-fit: contain;" />` : ''}
      </div>
      <div id="bit-slot" style="width: 260px; height: 280px; align-self: center;">${bitSvg}</div>
    </div>
  `;
}

async function playSceneBeats(beats, onDone) {
  if (!beats?.length) return onDone?.();
  const steps = beats.map((b) => ({
    voId: b.voId,
    onStart: () => {
      applyCharacterStates(b.wattson, b.bit);
      if (b.sfx) {
        playSfx(b.sfx);
        if (b.sfx === 'sfx_confetti') showConfettiBurst(32);
      }
    },
  }));
  await playVoiceSequence(steps, setCaption, onDone);
}

async function renderCurrentScene() {
  const state = getState();
  const scene = contentData.scenes[state.sceneIndex];
  const root = el('scene-root');
  if (!root || !scene) return;

  updateChrome(scene);
  if (scene.bgm) playBgm(scene.bgm);

  const [wattsonSvg, bitSvg] = await Promise.all([
    fetchSvgText('assets/characters/char_wattson.svg'),
    fetchSvgText('assets/characters/char_bit.svg'),
  ]);

  if (scene.type === 'attract') {
    setInactivityPaused(true);
    setCaption('', '');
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
    const stageHtml = await mountCharacterStage(wattsonSvg, bitSvg, scene.prop);
    root.innerHTML = `
      <div class="placeholder-stage-card" style="background: rgba(12, 18, 48, 0.55); padding: 28px 36px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="scene-badge">Scene ${scene.step} of 10 • Animated Story</span>
          <h2 class="scene-heading" style="margin: 0; font-size: 38px;">${scene.heading}</h2>
        </div>
        ${stageHtml}
      </div>
    `;
    setActions([
      {
        label: 'CONTINUE →',
        variant: 'primary',
        onClick: () => goToScene(state.sceneIndex + 1),
      },
    ]);
    playSceneBeats(scene.beats, () => {
      setInactivityPaused(false);
    });
    return;
  }

  setInactivityPaused(false);

  if (scene.type === 'quiz') {
    await renderQuizScene(scene, root, bitSvg);
  } else if (scene.type === 'gallery') {
    await renderGalleryScene(scene, root);
  } else if (scene.type === 'info') {
    const stageHtml = await mountCharacterStage(wattsonSvg, bitSvg, scene.prop);
    root.innerHTML = `
      <div class="placeholder-stage-card" style="background: rgba(12, 18, 48, 0.65); padding: 28px 36px;">
        <span class="scene-badge">Scene ${scene.step} of 10 • Discovery</span>
        <h2 class="scene-heading" style="margin: 8px 0;">${scene.heading}</h2>
        <p class="scene-body" style="margin: 0; font-size: 28px;">${scene.body}</p>
        ${stageHtml}
      </div>
    `;
    setActions([{ label: 'CONTINUE →', onClick: () => goToScene(state.sceneIndex + 1) }]);
    playSceneBeats(scene.beats);
  } else if (scene.type === 'final') {
    playUiTone('celebrate');
    showConfettiBurst(48);
    const stageHtml = await mountCharacterStage(wattsonSvg, bitSvg, null);
    root.innerHTML = `
      <div class="placeholder-stage-card" style="text-align: center; background: rgba(12, 18, 48, 0.65); padding: 28px 36px;">
        <span class="scene-badge" style="align-self: center;">Scene 10 of 10 • Complete</span>
        <h2 class="scene-heading" style="font-size: 48px; margin: 12px 0;">${scene.banner}</h2>
        ${stageHtml}
      </div>
    `;
    setActions([{ label: scene.cta, onClick: () => resetToAttract(false) }]);
    playSceneBeats(scene.beats);
  }
}

async function renderQuizScene(scene, root, bitSvg, skipPrompt = false) {
  const state = getState();
  const answeredId = state.quizAnswers[scene.id];
  const answeredOpt = scene.options.find((o) => o.id === answeredId);

  root.innerHTML = `
    <div class="placeholder-stage-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span class="scene-badge">Scene ${scene.step} of 10 • Interactive Question</span>
        <div id="bit-slot" style="width: 110px; height: 110px;">${bitSvg}</div>
      </div>
      <h2 class="scene-heading">${scene.question}</h2>
      <div class="quiz-options" id="quiz-options">
        ${scene.options
      .map((opt) => {
        let cls = '';
        let badge = '';
        if (answeredId) {
          if (opt.correct) {
            cls = 'correct';
            badge = '✓';
          } else if (opt.id === answeredId) {
            cls = 'incorrect';
            badge = 'ℹ';
          }
        }
        return `
              <button class="quiz-option-btn ${cls}" data-opt-id="${opt.id}" type="button" ${answeredId ? 'disabled' : ''}>
                <span>${opt.text}</span>
                <span>${badge}</span>
              </button>
            `;
      })
      .join('')}
      </div>
      ${answeredOpt
      ? `<div class="feedback-banner ${answeredOpt.correct ? 'correct' : 'nudge'}">
              ${answeredOpt.correct
        ? '✓ Great thinking! '
        : 'ℹ Good guess! '
      }${scene.id === 'quiz_dna'
        ? answeredOpt.correct
          ? 'Real genetics does not work like mixing ingredients.'
          : 'Simply combining DNA cannot magically create wings or feathers.'
        : answeredOpt.correct
          ? 'Scientific breakthroughs require safety testing, evidence, and ethical responsibility.'
          : 'Responsible science always checks safety, research evidence, unintended consequences, and ethics first.'
      }
            </div>`
      : ''
    }
    </div>
  `;

  if (!answeredId && !skipPrompt && scene.voPrompt) {
    playVoiceSequence([{ voId: scene.voPrompt, onStart: () => applyCharacterStates(null, 'address_visitor') }], setCaption);
  } else if (answeredOpt) {
    const voId = answeredOpt.correct ? scene.voCorrect : scene.voWrong;
    playVoiceSequence([{ voId, onStart: () => applyCharacterStates(null, answeredOpt.correct ? 'happy_sparkle' : 'skeptical_stare') }], setCaption);
  }

  root.querySelectorAll('.quiz-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      const optId = btn.dataset.optId;
      const opt = scene.options.find((o) => o.id === optId);
      state.quizAnswers[scene.id] = optId;
      playUiTone(opt?.correct ? 'correct' : 'nudge');
      touchActivity();
      renderQuizScene(scene, root, bitSvg, true);
    });
  });

  setActions([
    {
      label: state.sceneIndex === 8 ? 'SEE FINAL MESSAGE →' : 'CONTINUE →',
      disabled: !answeredId,
      onClick: () => goToScene(state.sceneIndex + 1),
    },
  ]);
}

async function renderGalleryScene(scene, root, skipIntro = false) {
  const state = getState();
  const selected = scene.animals.find((a) => a.id === state.selectedAnimalId);

  if (selected) {
    root.innerHTML = `
      <div class="placeholder-stage-card">
        <span class="scene-badge">Animal Superpower • ${selected.name}</span>
        <div class="character-placeholder-row" style="gap: 48px;">
          <div class="char-box" style="max-width: 440px;">
            <img src="${selected.img}" alt="${selected.name}" style="width: 240px; height: 200px; object-fit: contain;" />
            <h3>${selected.name}</h3>
            <p>${selected.power}</p>
          </div>
          <div style="flex: 1.5; text-align: left;">
            <h2 class="scene-heading">${selected.power}</h2>
            <p class="scene-body">${selected.explanation}</p>
            <div class="reaction-card">
              <strong>Professor WATTSON:</strong> "${selected.reaction}"
            </div>
          </div>
        </div>
      </div>
    `;
    setActions([
      {
        label: '← BACK TO GALLERY',
        variant: 'secondary',
        onClick: () => {
          playUiTone('whoosh');
          state.selectedAnimalId = null;
          renderGalleryScene(scene, root, true);
        },
      },
      {
        label: 'CONTINUE →',
        onClick: () => goToScene(state.sceneIndex + 1),
      },
    ]);
    playVoiceSequence([{ voId: selected.voExplain }, { voId: selected.voReact }], setCaption);
    return;
  }

  root.innerHTML = `
    <div class="placeholder-stage-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span class="scene-badge">Scene 6 of 10 • Animal Superpower Gallery</span>
        <span class="scene-badge">Explored ${state.visitedAnimals.size} of ${scene.animals.length}</span>
      </div>
      <h2 class="scene-heading">${scene.heading}</h2>
      <div class="animal-grid">
        ${scene.animals
      .map((a) => {
        const visited = state.visitedAnimals.has(a.id);
        return `
              <button class="animal-card ${visited ? 'visited' : ''}" data-animal-id="${a.id}" type="button">
                <img src="${a.img}" alt="${a.name}" style="width: 170px; height: 145px; object-fit: contain;" />
                <span class="animal-name">${a.name}</span>
                <span class="animal-power">${a.power}</span>
                <span class="scene-badge" style="align-self: center; font-size: 18px;">
                  ${visited ? 'EXPLORED ✓' : 'TAP TO EXPLORE'}
                </span>
              </button>
            `;
      })
      .join('')}
      </div>
    </div>
  `;

  if (!skipIntro && scene.voIntro) {
    playVoiceSequence([{ voId: scene.voIntro }], setCaption);
  }

  root.querySelectorAll('.animal-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      playUiTone('tap');
      const id = card.dataset.animalId;
      state.selectedAnimalId = id;
      state.visitedAnimals.add(id);
      touchActivity();
      renderGalleryScene(scene, root, true);
    });
  });

  setActions([{ label: 'CONTINUE →', onClick: () => goToScene(state.sceneIndex + 1) }]);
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

  wireUtilityControls();
  initInactivityMonitor(() => resetToAttract(true));

  try {
    const [contentRes] = await Promise.all([fetch('data/content.json'), loadAudioManifest()]);
    if (!contentRes.ok) throw new Error(`HTTP ${contentRes.status}`);
    contentData = await contentRes.json();
    renderCurrentScene();
  } catch (err) {
    showError(`Unable to load offline content (${err.message}).`);
  }
}

bootstrap();
