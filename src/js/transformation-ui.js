/**
 * Isolated UI renderer for the Superpower Transformation Booth.
 */

export function renderWelcomeView(root, { hasAiConfigured, onStartLocal, onRequestAiConsent, onClose }) {
  root.innerHTML = `
    <div class="booth-overlay scene-enter">
      <div class="booth-topbar">
        <h1 class="booth-title">🦸 BECOME A SUPERHUMAN!</h1>
        <span class="booth-privacy-pill">🔒 Privacy-First • Photos Not Stored</span>
      </div>
      <div class="booth-body">
        <div class="booth-card">
          <h2>Unlock Your Animal Superpower</h2>
          <p>Stand in front of the camera, pick an animal from Nature's Lab, and see yourself transformed into an animal-inspired superhero portrait!</p>
          <p style="font-size: 22px; color: var(--text-muted);">
            <strong>Child Privacy Notice:</strong> By default, your photograph stays 100% offline on this device and is deleted automatically when you finish. No face recognition or photo database is used.
          </p>
          <div class="booth-actions">
            <button id="booth-start-local" class="btn-primary" type="button">START CAMERA (LOCAL OFFLINE)</button>
            ${
              hasAiConfigured
                ? `<button id="booth-start-ai" class="btn-secondary" type="button">AI PORTRAIT (GUARDIAN CONSENT)</button>`
                : ''
            }
            <button id="booth-exit" class="btn-secondary" type="button">← BACK TO DNA LAB</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('#booth-start-local')?.addEventListener('click', onStartLocal);
  root.querySelector('#booth-start-ai')?.addEventListener('click', onRequestAiConsent);
  root.querySelector('#booth-exit')?.addEventListener('click', onClose);
}

export function renderGuardianConsentView(root, { onApprove, onDecline }) {
  root.innerHTML = `
    <div class="booth-overlay scene-enter">
      <div class="booth-topbar">
        <h1 class="booth-title">🛡 GUARDIAN CONSENT</h1>
        <span class="booth-privacy-pill">External AI Processing Notice</span>
      </div>
      <div class="booth-body">
        <div class="booth-card" style="max-width: 1020px;">
          <h2>Supervising Adult Consent Required</h2>
          <p>To generate an AI-enhanced superhero portrait, one still photograph will be sent to the configured AI image service for transformation only.</p>
          <p style="font-size: 22px; color: var(--text-muted);">
            No biometric profiling, face database, or permanent storage is used. If offline or unavailable, the booth will automatically use Local Offline Compositing instead.
          </p>
          <div class="booth-actions">
            <button id="consent-approve" class="btn-primary" type="button">I AM A GUARDIAN &amp; CONSENT</button>
            <button id="consent-decline" class="btn-secondary" type="button">USE LOCAL OFFLINE ONLY</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('#consent-approve')?.addEventListener('click', onApprove);
  root.querySelector('#consent-decline')?.addEventListener('click', onDecline);
}

export function renderCaptureView(root, { animals, selectedAnimalId, cameraError, onSelectAnimal, onCapture, onUseDemo, onRetryCamera, onClose }) {
  root.innerHTML = `
    <div class="booth-overlay scene-enter">
      <div class="booth-topbar">
        <h1 class="booth-title">📸 STEP 1: CHOOSE ANIMAL & POSE</h1>
        <button id="booth-exit" class="btn-secondary" type="button" style="min-width: 220px; height: 76px; font-size: 24px;">← EXIT BOOTH</button>
      </div>
      <div class="booth-body">
        <div class="camera-stage">
          ${
            cameraError
              ? `<div style="padding: 48px; text-align: center; display: flex; flex-direction: column; justify-content: center; height: 100%; gap: 20px;">
                  <h3 style="font-size: 34px; color: var(--accent-yellow); margin: 0;">Camera Unavailable</h3>
                  <p style="font-size: 24px; margin: 0;">${cameraError}</p>
                  <div class="booth-actions">
                    <button id="booth-retry-cam" class="btn-secondary" type="button">RETRY CAMERA</button>
                    <button id="booth-use-demo" class="btn-primary" type="button">USE DEMO EXPLORER</button>
                  </div>
                </div>`
              : `<video id="booth-video" class="camera-video" playsinline muted></video>
                 <div class="camera-silhouette">
                   <svg viewBox="0 0 400 300" width="600" height="450" opacity="0.55">
                     <ellipse cx="200" cy="115" rx="68" ry="82" fill="none" stroke="#00d4ff" stroke-width="4" stroke-dasharray="12 8"/>
                     <path d="M90 290 Q200 200 310 290" fill="none" stroke="#ffd426" stroke-width="4" stroke-dasharray="12 8"/>
                   </svg>
                 </div>
                 <div id="booth-countdown" class="camera-countdown hidden">3</div>`
          }
        </div>
        <div class="booth-side-panel">
          <div class="booth-card" style="padding: 24px;">
            <h2 style="font-size: 30px; margin-bottom: 10px;">Select Your Animal Inspiration</h2>
            <div class="booth-animal-grid">
              ${animals
                .map(
                  (a) => `
                  <button class="booth-animal-btn ${a.id === selectedAnimalId ? 'selected' : ''}" data-animal-id="${a.id}" type="button">
                    <img src="${a.img}" alt="${a.name}" />
                    <span style="font-size: 20px; font-weight: 800;">${a.name}</span>
                  </button>`
                )
                .join('')}
            </div>
            ${
              !cameraError
                ? `<div class="booth-actions" style="margin-top: 22px;">
                    <button id="booth-snap" class="btn-primary" type="button" style="min-width: 380px;">📷 CAPTURE (3s COUNTDOWN)</button>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll('.booth-animal-btn').forEach((btn) => {
    btn.addEventListener('click', () => onSelectAnimal(btn.dataset.animalId));
  });
  root.querySelector('#booth-snap')?.addEventListener('click', onCapture);
  root.querySelector('#booth-use-demo')?.addEventListener('click', onUseDemo);
  root.querySelector('#booth-retry-cam')?.addEventListener('click', onRetryCamera);
  root.querySelector('#booth-exit')?.addEventListener('click', onClose);
}

export function renderTransformingView(root, animal) {
  root.innerHTML = `
    <div class="booth-overlay scene-enter">
      <div class="booth-body">
        <div class="booth-card" style="max-width: 860px;">
          <div class="reveal-holo-stage">
            <div class="reveal-dna-ring">
              <img src="${animal.img}" alt="${animal.name}" class="reveal-animal-holo" />
            </div>
            <h2>Holographic ${animal.name} DNA Emerging...</h2>
            <p>Activating ${animal.power} transformation effects!</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderResultView(root, { result, animal, animalConfig, wattsonSvg, bitSvg, onRetake, onPrint, onClose }) {
  root.innerHTML = `
    <div class="booth-overlay scene-enter">
      <div class="booth-topbar">
        <h1 class="booth-title">⚡ ${animal.name}: ${animalConfig?.superpower || animal.power}</h1>
        <span class="booth-privacy-pill">🔒 Temporary Portrait • Auto-Deletes on Exit</span>
      </div>
      <div class="booth-body">
        <div class="portrait-frame">
          <img src="${result.dataUrl}" alt="${animal.name} Superpower Portrait" />
        </div>
        <div class="booth-side-panel">
          <span class="mode-badge">${result.label}</span>
          <div class="booth-reaction-box">
            <div class="booth-char-row">
              <div class="booth-mini-char speaking-wattson">${wattsonSvg || ''}</div>
              <div><strong style="color: var(--accent-yellow);">Professor WATTSON:</strong> "${animalConfig?.wattsonLine || 'Incredible transformation!'}"</div>
            </div>
            <div class="booth-char-row" style="margin-top: 12px;">
              <div class="booth-mini-char speaking-bit" style="height: 100px;">${bitSvg || ''}</div>
              <div><strong style="color: var(--electric-blue);">B.I.T.:</strong> "${animalConfig?.bitLine || 'Ready to explore!'}"</div>
            </div>
          </div>
          <div class="booth-reaction-box" style="border-color: var(--electric-blue); background: rgba(12, 18, 48, 0.9);">
            <strong style="color: var(--electric-blue);">Science Fact:</strong> ${animalConfig?.scienceFact || animal.explanation}
          </div>
          <div class="booth-actions" style="justify-content: flex-start;">
            <button id="booth-retake" class="btn-secondary" type="button" style="min-width: 200px; font-size: 24px;">🔄 RETAKE</button>
            <button id="booth-print" class="btn-secondary" type="button" style="min-width: 200px; font-size: 24px;">🖨 PRINT</button>
            <button id="booth-return" class="btn-primary" type="button" style="min-width: 260px; font-size: 24px;">RETURN TO LAB</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('#booth-retake')?.addEventListener('click', onRetake);
  root.querySelector('#booth-print')?.addEventListener('click', onPrint);
  root.querySelector('#booth-return')?.addEventListener('click', onClose);
}
