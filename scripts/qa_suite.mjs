import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { getState, resetState, resetFullVisitorSession, canAcceptTap } from '../src/js/state.js';
import { startTimelineRun, isTimelineActive, cancelTimeline } from '../src/js/timeline.js';

const SRC = path.resolve('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src');
const content = JSON.parse(fs.readFileSync(path.join(SRC, 'data/content.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'data/audio_manifest.json'), 'utf8'));

// 1. All 10 scenes, video assets, and sequential step numbers
assert.equal(content.scenes.length, 10, 'Expected 10 scenes');
content.scenes.forEach((s, idx) => {
  assert.equal(s.step, idx + 1, `Scene ${s.id} step mismatch`);
  const vidPath = path.join(SRC, s.video);
  assert.ok(fs.existsSync(vidPath) && fs.statSync(vidPath).size > 10000, `Missing/empty MP4: ${s.video}`);
});

// 2. Video precedes major questions & questions emerge in-scene (lab-glass / ethics-warning)
const s3 = content.scenes.find((s) => s.id === 'experiment');
const s4 = content.scenes.find((s) => s.id === 'quiz_dna');
assert.ok(s3.video && s4.overlayStyle === 'lab-glass');
const s8 = content.scenes.find((s) => s.id === 'vaccine');
const s9 = content.scenes.find((s) => s.id === 'quiz_ethics');
assert.ok(s8.video && s9.overlayStyle === 'ethics-warning');

// 3. Zero CONTINUE / BACK TO GALLERY buttons in app code or data
for (const rel of ['js/app.js', 'js/overlays.js', 'data/content.json']) {
  const txt = fs.readFileSync(path.join(SRC, rel), 'utf8');
  assert.ok(!txt.includes('CONTINUE'), `Unexpected CONTINUE in ${rel}`);
  assert.ok(!txt.includes('BACK TO GALLERY'), `Unexpected BACK TO GALLERY in ${rel}`);
}

// 4. All quiz answer combinations & VO feedback
for (const qId of ['quiz_dna', 'quiz_ethics']) {
  const quiz = content.scenes.find((s) => s.id === qId);
  assert.equal(quiz.options.length, 3);
  assert.equal(quiz.options.filter((o) => o.correct).length, 1);
  assert.ok(manifest.vo[quiz.voPrompt]?.durationMs > 0);
  assert.ok(manifest.vo[quiz.voCorrect]?.durationMs > 0);
  assert.ok(manifest.vo[quiz.voWrong]?.durationMs > 0);
}

// 5. Animal exploration & auto-advance config
const gallery = content.scenes.find((s) => s.id === 'gallery');
assert.equal(gallery.animals.length, 5);
assert.ok(gallery.galleryAutoAdvanceMs >= 30000);
const st = getState();
for (const animal of [...gallery.animals, ...gallery.animals]) {
  st.visitedAnimals.add(animal.id);
  assert.ok(fs.existsSync(path.join(SRC, animal.img)));
  assert.ok(manifest.vo[animal.voExplain]?.durationMs > 0);
  assert.ok(manifest.vo[animal.voReact]?.durationMs > 0);
}
assert.equal(st.visitedAnimals.size, 5);

// 6. Timeline cancellation & automatic progression run-ID isolation
const r1 = startTimelineRun();
assert.equal(isTimelineActive(r1), true);
const r2 = startTimelineRun();
assert.equal(isTimelineActive(r1), false);
assert.equal(isTimelineActive(r2), true);
cancelTimeline();
assert.equal(isTimelineActive(r2), false);

// 7. Session reset & replay
st.sceneIndex = 9;
st.captionsEnabled = false;
st.muted = true;
const replay = resetState();
assert.equal(replay.sceneIndex, 0);
assert.equal(replay.visitedAnimals.size, 0);
const full = resetFullVisitorSession();
assert.equal(full.captionsEnabled, true);
assert.equal(full.muted, false);

// 8. Touch debouncing
assert.equal(canAcceptTap(), true);
assert.equal(canAcceptTap(), false);
await new Promise((r) => setTimeout(r, 380));
assert.equal(canAcceptTap(), true);

// 9. Offline-only & educational accuracy checks
for (const p of fs.readdirSync(path.join(SRC, 'js'))) {
  const txt = fs.readFileSync(path.join(SRC, 'js', p), 'utf8');
  assert.ok(!txt.includes('http://') && !txt.includes('https://'), `External URL in ${p}`);
}
const finalScene = content.scenes.find((s) => s.id === 'final');
assert.equal(finalScene.banner, 'THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY.');
assert.ok(manifest.vo.vo_s8_02.text.includes('do not change your DNA or create animal hybrids'));

// 10. Superpower Booth config & privacy checks (zero regression)
const boothConfig = JSON.parse(fs.readFileSync(path.join(SRC, 'data/superpower-config.json'), 'utf8'));
assert.equal(boothConfig.aiBackendUrl, '', 'AI backend URL must be empty by default for offline safety');
for (const animalId of ['eagle', 'cheetah', 'dolphin', 'gecko', 'bat']) {
  const ac = boothConfig.animals[animalId];
  assert.ok(ac?.superpower && ac?.wattsonLine && ac?.bitLine && ac?.scienceFact && ac?.aiPrompt, `Incomplete booth config for ${animalId}`);
}
for (const rel of ['superpower-booth.js', 'camera-controller.js', 'image-transformer.js', 'transformation-ui.js']) {
  const txt = fs.readFileSync(path.join(SRC, 'js', rel), 'utf8');
  assert.ok(!txt.includes('API_KEY') && !txt.includes('Bearer '), `Sensitive credential string in ${rel}`);
}

console.log('PHASE_E_CINEMATIC_QA_PASSED');
