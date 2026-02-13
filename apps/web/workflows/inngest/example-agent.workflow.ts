import { runExampleAgent } from "../agents/example-agent";

export async function exampleAgentWorkflow(requestId: string) {
  return runExampleAgent({ requestId });
}
