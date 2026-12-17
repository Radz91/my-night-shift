// Fetch a public page with graceful network-error handling and a timeout.

export interface FetchResult {
  ok: boolean;
  text: string;
  error?: string;
}

const DEFAULT_TIMEOUT_MS = 15000;
const USER_AGENT = "NightWatchBounty/1.0 (public bug bounty page monitor)";

/** Fetch page text. Never throws: failures come back as { ok: false, error }. */
export async function fetchPage(url: string, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<FetchResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": USER_AGENT }
    });
    if (!response.ok) {
      return { ok: false, text: "", error: `HTTP ${response.status}` };
    }
    const text = await response.text();
    return { ok: true, text };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, text: "", error: message };
  } finally {
    clearTimeout(timer);
  }
}
