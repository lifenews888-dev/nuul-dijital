import { router, publicProcedure } from "@/lib/trpc";
import { studioNewsRouter } from "./studio-news";
import { studioAdminRouter } from "./studio-admin";
import { studioAccountRouter } from "./studio-account";

export const appRouter = router({
  health: publicProcedure.query(() => ({ ok: true })),
  studioNews: studioNewsRouter,
  studioAdmin: studioAdminRouter,
  studioAccount: studioAccountRouter,
});

export type AppRouter = typeof appRouter;
