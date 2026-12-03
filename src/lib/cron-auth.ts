/**
 * Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Without a secret the
 * job endpoints would be callable by anyone, so in production a missing secret
 * now fails closed (the job does not run) instead of open.
 */
export function cronAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[cron] CRON_SECRET is not set — refusing to run the job");
      return false;
    }
    return true; // local development
  }
  return req.headers.get("authorization") === `Bearer ${secret}`;
}
