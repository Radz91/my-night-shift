// The small, fixed list of PUBLIC bug bounty pages NightWatch Bounty watches.
// Public pages only: no login, no secrets, no private data.

export interface BountyTarget {
  /** Human-friendly name used in logs and the summary. */
  name: string;
  /** Public URL of the bounty program page. */
  url: string;
}

export const targets: BountyTarget[] = [
  { name: "Mozilla Bug Bounty", url: "https://www.mozilla.org/en-US/security/bug-bounty/" },
  { name: "GitHub Bug Bounty", url: "https://bounty.github.com/" },
  { name: "Internet Bug Bounty", url: "https://hackerone.com/ibb" }
];
