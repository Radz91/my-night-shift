// A model provider that runs ONE NightWatch Bounty cycle instead of echoing.
// Registering it under the id "nightwatch" makes the Omega run path
// (`omega run` / `npm start` -> quickstart.ts) execute a real monitoring cycle
// and return a short summary of what changed, rather than echoing the input.

import type { ModelProvider, ModelRequest, ModelResponse, Modality } from "@future-agi/omega-core";
import { readConfig, runCycle, type WatchConfig } from "./watch.js";
import type { SummaryChange } from "./summary.js";

/** Build a short, human-readable report of one cycle's result. */
function describeCycle(config: WatchConfig, changes: SummaryChange[]): string {
  const lines: string[] = [];
  lines.push(`NightWatch Bounty: checked ${config.targets.length} public bounty page(s).`);
  if (changes.length === 0) {
    lines.push("No reward, scope, or status changes since the last check.");
  } else {
    lines.push(`${changes.length} target(s) changed:`);
    for (const entry of changes) {
      const fields = entry.changes.map((change) => change.field).join(", ");
      lines.push(`- ${entry.target}: ${fields}`);
    }
  }
  lines.push(`Log: ${config.logPath}`);
  lines.push(`Summary: ${config.summaryPath}`);
  return lines.join("\n");
}

export class NightWatchModelProvider implements ModelProvider {
  /** Agents select this provider with "model": "nightwatch" in the agent spec. */
  readonly id = "nightwatch";
  /** Text only: the cycle result is returned as plain text. */
  readonly supports: readonly Modality[] = ["text"];

  /** Run a single NightWatch cycle and report what it found. The request text is not used. */
  async generate(_request: ModelRequest): Promise<ModelResponse> {
    const config: WatchConfig = { ...readConfig(process.argv.slice(2), process.env), once: true };
    const changes = await runCycle(config);
    return { content: describeCycle(config, changes) };
  }
}
