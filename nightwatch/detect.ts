// Pure change-detection logic. No network, no files: this is the tested core.
// It extracts reward/scope/status text from page content and diffs two snapshots.

export interface BountyFields {
  reward: string;
  scope: string;
  status: string;
}

export interface FieldChange {
  field: keyof BountyFields;
  before: string;
  after: string;
}

// Keywords we look for, per field. Matching is case-insensitive.
const FIELD_KEYWORDS: Record<keyof BountyFields, string[]> = {
  reward: ["reward", "bounty", "payout", "award"],
  scope: ["scope", "in scope", "targets"],
  status: ["status", "state"]
};

const FIELD_ORDER: (keyof BountyFields)[] = ["reward", "scope", "status"];

/** Split page text into trimmed, whitespace-collapsed, non-empty lines. */
function normalizeLines(pageText: string): string[] {
  return pageText
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0);
}

/**
 * Return the value of the first "Label: value" line whose label mentions one of
 * the keywords. Only the label (text before the colon) is matched, so a keyword
 * appearing in a page title or body does not produce a false field match.
 */
function findField(lines: string[], keywords: string[]): string {
  for (const line of lines) {
    const colonIndex = line.indexOf(":");
    if (colonIndex < 0) {
      continue;
    }
    const label = line.slice(0, colonIndex).toLowerCase();
    if (keywords.some((keyword) => label.includes(keyword))) {
      return line.slice(colonIndex + 1).trim();
    }
  }
  return "";
}

/** Extract reward, scope, and status text from raw page content. */
export function extractFields(pageText: string): BountyFields {
  const lines = normalizeLines(pageText);
  return {
    reward: findField(lines, FIELD_KEYWORDS.reward),
    scope: findField(lines, FIELD_KEYWORDS.scope),
    status: findField(lines, FIELD_KEYWORDS.status)
  };
}

/** Compare two field snapshots and report every field whose text changed. */
export function detectChanges(before: BountyFields, after: BountyFields): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const field of FIELD_ORDER) {
    if (before[field] !== after[field]) {
      changes.push({ field, before: before[field], after: after[field] });
    }
  }
  return changes;
}
