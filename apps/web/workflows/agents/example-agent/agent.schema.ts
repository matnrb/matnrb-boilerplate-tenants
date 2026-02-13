import { z } from "zod";

export const exampleAgentSchema = z.object({
  requestId: z.string(),
});
