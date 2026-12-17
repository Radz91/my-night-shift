// Render the morning summary and write it to summary.md.

import { writeFile } from "node:fs/promises";
import type { FieldChange } from "./detect.js";
import type { SnapshotState } from "./store.js";

export interface SummaryChange {
  target: string;
  changes: FieldChange[];
}

/** Build the Markdown summary text from current state and this run's changes. */
export function renderSummary(
  state: SnapshotState,
  recentChanges: SummaryChange[],
  generatedAt: Date
): string {
  const lines: string[] = [];
  lines.push("# NightWatch Bounty — Morning Summary");
  lines.push("");
  lines.push(`Generated: ${generatedAt.toISOString()}`);
  lines.push("");
  lines.push("## Changes since last check");
  lines.push("");
  if (recentChanges.length === 0) {
    lines.push("No changes detected.");
    lines.push("");
  } else {
    for (const entry of recentChanges) {
      lines.push(`### ${entry.target}`);
      for (const change of entry.changes) {
        lines.push(`- **${change.field}**: "${change.before}" → "${change.after}"`);
      }
      lines.push("");
    }
  }
  lines.push("## Current snapshot");
  lines.push("");
  const names = Object.keys(state).sort((a, b) => a.localeCompare(b));
  if (names.length === 0) {
    lines.push("No targets captured yet.");
    lines.push("");
  } else {
    for (const name of names) {
      const fields = state[name];
      lines.push(`### ${name}`);
      lines.push(`- reward: ${fields.reward || "(none found)"}`);
      lines.push(`- scope: ${fields.scope || "(none found)"}`);
      lines.push(`- status: ${fields.status || "(none found)"}`);
      lines.push("");
    }
  }
  return lines.join("\n");
}

/** Write the rendered summary to disk. */
export async function writeSummary(path: string, content: string): Promise<void> {
  await writeFile(path, content, "utf8");
}
