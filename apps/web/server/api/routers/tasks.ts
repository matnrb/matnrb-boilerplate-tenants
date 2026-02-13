import { protectedProcedure } from "@/server/api/trpc";
import { TRPCRouterRecord } from "@trpc/server";

/**
 * 🌐 EXTERNAL ROUTER
 */
export const tasksRouter = {
  // 🔹 LIST TASKS
  list: protectedProcedure.query(async ({ ctx }) => {
    console.log(ctx.user)
    return {
      message: "Hello World",
    }
  }),
  
} satisfies TRPCRouterRecord;
