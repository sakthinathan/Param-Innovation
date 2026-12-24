/**
 * Deterministic cinematic timeline controller.
 * Sequences video, dialogue beats, delays, and automatic scene progression.
 */

let activeRunId = 0;

export function startTimelineRun() {
  activeRunId += 1;
  return activeRunId;
}

export function isTimelineActive(runId) {
  return runId === activeRunId;
}

export function cancelTimeline() {
  activeRunId += 1;
}

export function delay(ms, runId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(isTimelineActive(runId));
    }, ms);
  });
}
