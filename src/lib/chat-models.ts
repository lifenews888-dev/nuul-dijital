/**
 * Anthropic models the site chat tries, in order: the configured one, then
 * current Haiku/Sonnet. A retired model id answers 404, which used to drop
 * every chat silently to the canned fallback.
 */
export const ANTHROPIC_MODELS = [
  ...(process.env.ANTHROPIC_MODEL ? [process.env.ANTHROPIC_MODEL] : []),
  "claude-haiku-5-5",
  "claude-sonnet-5-5",
];
