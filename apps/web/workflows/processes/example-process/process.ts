import type { ProcessState } from "../../contracts";

export async function runExampleProcess(): Promise<ProcessState> {
  return { step: "start", updatedAt: new Date().toISOString() };
}
