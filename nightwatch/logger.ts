// Append timestamped entries to logs/nightwatch.log.

import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

/** Append one timestamped line to the log file, creating its directory if needed. */
export async function appendLog(path: string, message: string): Promise<void> {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] ${message}\n`;
  await mkdir(dirname(path), { recursive: true });
  await appendFile(path, line, "utf8");
}
