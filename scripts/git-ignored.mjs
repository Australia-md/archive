// scripts/git-ignored.mjs — paths git ignores are not part of the site.
//
// The page scanners walk the disk, so a local-only folder (a handoff package, a scratch copy)
// used to be treated as published pages: `australia-md-sydney-bus/`, listed in .git/info/exclude,
// failed the release gate and put a non-existent URL into sitemap.xml (Dec 2026).
// Shared by build-sitemap.mjs, seo-postprocess.mjs and seo-validate.mjs so they cannot drift.
//
// Only untracked ignored paths count: a tracked page is always scanned, even if a pattern
// matches it. Untracked pages that are NOT ignored are still scanned, because new pages are
// checked before they are committed. Without git, nothing is skipped (the stricter behaviour).
import { execFileSync } from 'node:child_process';

function ignoredPaths() {
  try {
    const out = execFileSync('git', ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z'],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    return new Set(out.split('\0').filter(Boolean).map((p) => p.replace(/\/$/, '')));
  } catch {
    return new Set();
  }
}

const ignored = ignoredPaths();

/** True when git ignores this path (relative to the repository root). */
export const isGitIgnored = (rel) => ignored.has(rel);
