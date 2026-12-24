/**
 * In-scene holographic question & specimen overlay controller.
 * Keeps WATTSON, B.I.T., and the lab visible while visitors interact.
 */

import { canAcceptTap } from './state.js';
import { playUiTone } from './audio.js';
import { touchActivity } from './inactivity.js';

export function renderQuestionOverlay(container, scene, selectedId, onSelect) {
  if (!container) return;
  const styleClass = scene.overlayStyle === 'ethics-warning' ? 'holo-warning' : 'holo-glass';
  const badgeText = scene.overlayStyle === 'ethics-warning' ? '⚠ ETHICS CONSOLE' : '🔬 LAB GLASS';
  const answeredOpt = scene.options.find((o) => o.id === selectedId);

  container.innerHTML = `
    <div class="holo-overlay ${styleClass} scene-enter">
      <div class="holo-header">
        <span class="holo-tag">${badgeText}</span>
        <span class="holo-invite">${selectedId ? 'Evaluating response...' : 'Tap an answer'}</span>
      </div>
      <h2 class="holo-question">${scene.question}</h2>
      <div class="holo-options">
        ${scene.options
          .map((opt) => {
            let cls = '';
            let icon = '';
            if (selectedId) {
              if (opt.correct) {
                cls = 'correct';
                icon = '✓';
              } else if (opt.id === selectedId) {
                cls = 'incorrect';
                icon = 'ℹ';
              }
            }
            return `
              <button class="holo-option-card ${cls}" data-opt-id="${opt.id}" type="button" ${selectedId ? 'disabled' : ''}>
                <span>${opt.text}</span>
                <span class="holo-icon">${icon}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      ${
        answeredOpt
          ? `<div class="holo-feedback ${answeredOpt.correct ? 'correct' : 'nudge'}">
              ${answeredOpt.correct ? '✓ ' : 'ℹ '}${
                answeredOpt.correct ? scene.feedbackTextCorrect : scene.feedbackTextWrong
              }
            </div>`
          : ''
      }
    </div>
  `;

  if (!selectedId) {
    container.querySelectorAll('.holo-option-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!canAcceptTap()) return;
        const optId = btn.dataset.optId;
        const opt = scene.options.find((o) => o.id === optId);
        playUiTone(opt?.correct ? 'correct' : 'nudge');
        touchActivity();
        onSelect(opt);
      });
    });
  }
}

export function renderSpecimenRing(container, scene, visitedSet, onSelectAnimal) {
  if (!container) return;
  container.innerHTML = `
    <div class="holo-overlay holo-glass scene-enter">
      <div class="holo-header">
        <span class="holo-tag">🧬 HOLOGRAPHIC SPECIMENS</span>
        <span class="holo-invite">Explored ${visitedSet.size} of ${scene.animals.length} • Tap any animal</span>
      </div>
      <h2 class="holo-question">${scene.heading}</h2>
      <div class="specimen-ring">
        ${scene.animals
          .map((a) => {
            const visited = visitedSet.has(a.id);
            return `
              <button class="specimen-pod ${visited ? 'visited' : ''}" data-animal-id="${a.id}" type="button">
                <img src="${a.img}" alt="${a.name}" />
                <span class="specimen-name">${a.name}</span>
                <span class="specimen-power">${a.power}</span>
                <span class="specimen-status">${visited ? 'EXPLORED ✓' : 'TAP TO SCAN'}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.specimen-pod').forEach((pod) => {
    pod.addEventListener('click', () => {
      if (!canAcceptTap()) return;
      playUiTone('scan');
      touchActivity();
      const animal = scene.animals.find((a) => a.id === pod.dataset.animalId);
      if (animal) onSelectAnimal(animal);
    });
  });
}

export function renderSpecimenDetail(container, animal) {
  if (!container) return;
  container.innerHTML = `
    <div class="holo-overlay holo-glass scene-enter">
      <div class="holo-header">
        <span class="holo-tag">🧬 SCANNING: ${animal.name.toUpperCase()}</span>
        <span class="holo-invite">Auto-returning to gallery...</span>
      </div>
      <div class="specimen-detail-row">
        <img src="${animal.img}" alt="${animal.name}" class="specimen-detail-img" />
        <div class="specimen-detail-copy">
          <h2 class="holo-question" style="text-align: left; margin-bottom: 12px;">${animal.power}</h2>
          <p class="specimen-explanation">${animal.explanation}</p>
          <div class="holo-feedback nudge" style="margin-top: 16px;">
            <strong>Professor WATTSON:</strong> "${animal.reaction}"
          </div>
        </div>
      </div>
    </div>
  `;
}
