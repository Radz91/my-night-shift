// Read and write the last-seen snapshot as local JSON state.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { BountyFields } from "./detect.js";

/** Snapshot of every target's last-seen fields, keyed by target name. */
export type SnapshotState = Record<string, BountyFields>;

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

/** Load the stored snapshot, returning an empty state on first run. */
export async function loadSnapshot(path: string): Promise<SnapshotState> {
  try {
    const raw = await readFile(path, "utf8");
    return JSON.parse(raw) as SnapshotState;
  } catch (error) {
    if (isMissingFileError(error)) {
      return {};
    }
    throw error;
  }
}

/** Persist the snapshot, creating the parent directory if needed. */
export async function saveSnapshot(path: string, state: SnapshotState): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(state, null, 2), "utf8");
}
