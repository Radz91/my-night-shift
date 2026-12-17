// Entry point: run a watch cycle on an interval and keep running on errors.

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { detectChanges, extractFields } from "./detect.js";
import { fetchPage } from "./fetch.js";
import { appendLog } from "./logger.js";
import { renderSummary, writeSummary, type SummaryChange } from "./summary.js";
import { loadSnapshot, saveSnapshot } from "./store.js";
import { targets, type BountyTarget } from "./targets.js";

const DEFAULT_INTERVAL_MINUTES = 60;
const TEST_INTERVAL_MINUTES = 1;

const LOG_PATH = join("logs", "nightwatch.log");
const SUMMARY_PATH = "summary.md";
const STATE_PATH = join("nightwatch", "state", "snapshot.json");

export interface WatchConfig {
  intervalMinutes: number;
  logPath: string;
  summaryPath: string;
  statePath: string;
  targets: BountyTarget[];
  /** When true, run a single cycle and exit (used for demos and CI). */
  once: boolean;
}

/** Build the run configuration from CLI args and environment variables. */
export function readConfig(argv: string[], env: NodeJS.ProcessEnv): WatchConfig {
  const testMode = argv.includes("--test") || env.NIGHTWATCH_TEST_MODE === "1";
  const once = argv.includes("--once");
  return {
    intervalMinutes: testMode ? TEST_INTERVAL_MINUTES : DEFAULT_INTERVAL_MINUTES,
    logPath: LOG_PATH,
    summaryPath: SUMMARY_PATH,
    statePath: STATE_PATH,
    targets,
    once
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Run one full pass over every target. Per-target errors are logged, not thrown. */
export async function runCycle(config: WatchConfig): Promise<SummaryChange[]> {
  const state = await loadSnapshot(config.statePath);
  const summaryChanges: SummaryChange[] = [];

  for (const target of config.targets) {
    try {
      const result = await fetchPage(target.url);
      if (!result.ok) {
        await appendLog(config.logPath, `WARN ${target.name}: fetch failed (${result.error ?? "unknown error"})`);
        continue;
      }

      const current = extractFields(result.text);
      const previous = state[target.name];
      if (!previous) {
        await appendLog(config.logPath, `INIT ${target.name}: baseline captured`);
      } else {
        const changes = detectChanges(previous, current);
        if (changes.length > 0) {
          for (const change of changes) {
            await appendLog(
              config.logPath,
              `CHANGE ${target.name} ${change.field}: "${change.before}" -> "${change.after}"`
            );
          }
          summaryChanges.push({ target: target.name, changes });
        } else {
          await appendLog(config.logPath, `OK ${target.name}: no change`);
        }
      }

      state[target.name] = current;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await appendLog(config.logPath, `ERROR ${target.name}: ${message}`);
    }
  }

  await saveSnapshot(config.statePath, state);
  const summary = renderSummary(state, summaryChanges, new Date());
  await writeSummary(config.summaryPath, summary);
  return summaryChanges;
}

/** Run cycles forever (or once), surviving errors so the agent keeps watching. */
export async function runWatch(config: WatchConfig): Promise<void> {
  await appendLog(
    config.logPath,
    `START NightWatch Bounty: interval ${config.intervalMinutes} min, ${config.targets.length} targets`
  );

  for (;;) {
    try {
      await runCycle(config);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await appendLog(config.logPath, `CYCLE ERROR: ${message}`);
    }

    if (config.once) {
      break;
    }
    await delay(config.intervalMinutes * 60 * 1000);
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const config = readConfig(process.argv.slice(2), process.env);
  runWatch(config).catch((error: unknown) => {
    console.error("NightWatch Bounty failed to start:", error);
    process.exitCode = 1;
  });
}
