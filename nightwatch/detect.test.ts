// Change-detection tests using sample text (no network, no files).

import assert from "node:assert/strict";
import { test } from "node:test";
import { detectChanges, extractFields } from "./detect.js";

const BEFORE_PAGE = `
Example Bug Bounty Program
Reward: up to $5,000
Scope: *.example.com
Status: open
`;

const AFTER_PAGE = `
Example Bug Bounty Program
Reward: up to $10,000
Scope: *.example.com and api.example.com
Status: open
`;

test("extractFields pulls reward, scope, and status", () => {
  const fields = extractFields(BEFORE_PAGE);
  assert.equal(fields.reward, "up to $5,000");
  assert.equal(fields.scope, "*.example.com");
  assert.equal(fields.status, "open");
});

test("detectChanges reports only the fields that changed", () => {
  const before = extractFields(BEFORE_PAGE);
  const after = extractFields(AFTER_PAGE);
  const changes = detectChanges(before, after);

  assert.equal(changes.length, 2);
  const changedFields = changes.map((change) => change.field).sort();
  assert.deepEqual(changedFields, ["reward", "scope"]);

  const reward = changes.find((change) => change.field === "reward");
  assert.equal(reward?.before, "up to $5,000");
  assert.equal(reward?.after, "up to $10,000");
});

test("detectChanges reports nothing when fields are identical", () => {
  const fields = extractFields(BEFORE_PAGE);
  const changes = detectChanges(fields, { ...fields });
  assert.equal(changes.length, 0);
});

test("extractFields returns empty strings when fields are missing", () => {
  const fields = extractFields("A page with no relevant fields at all.");
  assert.equal(fields.reward, "");
  assert.equal(fields.scope, "");
  assert.equal(fields.status, "");
});
