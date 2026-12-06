// =====================================================================
//  Mubadirati Assistant — ZAI client config resolution
//  Pure module (no side effects, no SDK import) so it is unit-testable.
//
//  The z-ai-web-dev-sdk loads its auth from a `.z-ai-config` FILE only
//  (cwd / home / /etc) and never from env vars. That breaks in any
//  deployed environment where the file is absent. To make the assistant
//  reliable everywhere we let operators provide the same credentials via
//  standard env vars and construct the client with `new ZAI(config)`.
// =====================================================================

export interface ZaiConfig {
  baseUrl: string;
  apiKey: string;
  token: string;
  chatId?: string;
  userId?: string;
}

/**
 * Build a ZAI client config from environment variables.
 * Returns null if any required value is missing — callers should then
 * fall back to `ZAI.create()` (file-based) and, ultimately, to the
 * deterministic local reply.
 *
 * Required env: ZAI_BASE_URL, ZAI_API_KEY, ZAI_TOKEN
 * Optional env: ZAI_CHAT_ID, ZAI_USER_ID
 */
export function resolveZaiConfigFromEnv(
  env: NodeJS.ProcessEnv = process.env
): ZaiConfig | null {
  const baseUrl = env.ZAI_BASE_URL;
  const apiKey = env.ZAI_API_KEY;
  const token = env.ZAI_TOKEN;
  if (!baseUrl || !apiKey || !token) return null;
  return {
    baseUrl,
    apiKey,
    token,
    chatId: env.ZAI_CHAT_ID || undefined,
    userId: env.ZAI_USER_ID || undefined,
  };
}
