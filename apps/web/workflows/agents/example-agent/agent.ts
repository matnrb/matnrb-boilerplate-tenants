import type { AgentInput, AgentOutput } from "../../contracts";

export async function runExampleAgent(
  input: AgentInput,
): Promise<AgentOutput> {
  return { requestId: input.requestId, status: "success" };
}
