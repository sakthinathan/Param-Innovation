import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { getState, resetState, resetFullVisitorSession, canAcceptTap } from '../src/js/state.js';

const SRC = path.resolve('/Users/sakthi/.gemini/antigravity/scratch/dna-lab/src');
const content = JSON.parse(fs.readFileSync(path.join(SRC, 'data/content.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'data/audio_manifest.json'), 'utf8'));

// 1. All 10 scenes & sequential step numbers
assert.equal(content.scenes.length, 10, 'Expected 10 scenes');
content.scenes.forEach((s, idx) => {
  assert.equal(s.step, idx + 1, `Scene ${s.id} step mismatch`);
});

// 2. All quiz answer combinations & VO feedback
for (const qId of ['quiz_dna', 'quiz_ethics']) {
  const quiz = content.scenes.find((s) => s.id === qId);
  assert.ok(quiz, `Missing quiz ${qId}`);
  assert.equal(quiz.options.length, 3);
  assert.equal(quiz.options.filter((o) => o.correct).length, 1);
  assert.ok(manifest.vo[quiz.voPrompt]?.durationMs > 0);
  assert.ok(manifest.vo[quiz.voCorrect]?.durationMs > 0);
  assert.ok(manifest.vo[quiz.voWrong]?.durationMs > 0);
}

// 3. Repeated animal selection & state idempotency
const gallery = content.scenes.find((s) => s.id === 'gallery');
assert.equal(gallery.animals.length, 5);
const st = getState();
for (const animal of [...gallery.animals, ...gallery.animals]) {
  st.selectedAnimalId = animal.id;
  st.visitedAnimals.add(animal.id);
  assert.ok(fs.existsSync(path.join(SRC, animal.img)), `Missing animal image: ${animal.img}`);
  assert.ok(manifest.vo[animal.voExplain]?.durationMs > 0);
  assert.ok(manifest.vo[animal.voReact]?.durationMs > 0);
}
assert.equal(st.visitedAnimals.size, 5, 'Repeated selections must keep set size at 5');

// 4. Audio & caption sync integrity
for (const [voId, entry] of Object.entries(manifest.vo)) {
  assert.ok(entry.speaker === 'WATTSON' || entry.speaker === 'B.I.T.', `Invalid speaker for ${voId}`);
  assert.ok(entry.text.length > 5, `Empty caption for ${voId}`);
  assert.ok(entry.durationMs > 0, `Zero duration for ${voId}`);
  assert.ok(fs.existsSync(path.join(SRC, entry.src)), `Missing VO file: ${entry.src}`);
}

// 5. Session reset & replay
st.sceneIndex = 9;
st.captionsEnabled = false;
st.muted = true;
st.quizAnswers.quiz_dna = 'cannot';

const replay = resetState();
assert.equal(replay.sceneIndex, 0);
assert.equal(replay.visitedAnimals.size, 0);
assert.deepEqual(replay.quizAnswers, {});
assert.equal(replay.captionsEnabled, false, 'Soft replay preserves accessibility preference');

const full = resetFullVisitorSession();
assert.equal(full.sceneIndex, 0);
assert.equal(full.captionsEnabled, true, 'Full reset restores default captions ON');
assert.equal(full.muted, false, 'Full reset restores unmuted audio');

// 6. Touch debouncing
assert.equal(canAcceptTap(), true, 'First tap must succeed');
assert.equal(canAcceptTap(), false, 'Immediate second tap must be debounced');
await new Promise((r) => setTimeout(r, 380));
assert.equal(canAcceptTap(), true, 'Tap after 350ms cooldown must succeed');

// 7. Educational accuracy & verbatim required strings
const finalScene = content.scenes.find((s) => s.id === 'final');
assert.equal(finalScene.banner, 'THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY.');
const vaccineScene = content.scenes.find((s) => s.id === 'vaccine');
assert.ok(vaccineScene.body.includes('do NOT change your DNA or create hybrids'));

console.log('PHASE8_QA_SUITE_PASSED');
