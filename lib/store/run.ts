import type { Run } from "../engine/types";

const runs = new Map<string, Run>();
const byClientRunId = new Map<string, Run>();

export function saveRun(run: Run): void {
  runs.set(run.id, run);
  byClientRunId.set(run.clientRunId, run);
}

export function getRun(id: string): Run | undefined {
  return runs.get(id);
}

export function getRunByClientRunId(clientRunId: string): Run | undefined {
  return byClientRunId.get(clientRunId);
}

export function countRuns(): number {
  return runs.size;
}
