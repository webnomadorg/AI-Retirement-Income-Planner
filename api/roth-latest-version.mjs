/* Version feed for the Roth Conversion Optimizer — GET /api/roth-latest-version

   Tells an installed copy of the optimizer (v26 onward) whether a newer version exists. The
   optimizer asks at most once a day and shows an "Update available" chip when the version here is
   higher than its own ROTH_BUILD.

   ⚠ DELIBERATELY SEPARATE FROM api/latest-version.mjs, which is the PLANNER's feed. The two
   products are versioned on different numbers (planner ~v669, optimizer ~v26), and the planner's
   update chip is the more important of the two. Keeping the optimizer out of that file means no
   change to the optimizer can ever alter what the planner is told, and tools/stripe/upload-blobs.mjs
   (which rewrites the planner's LATEST by regex) never sees this file.

   Carries NO personal data in either direction, same as the planner's feed: a public constant.
   Downloads go through the existing api/update-download.mjs, which is product-agnostic (it returns
   every product an address bought, the optimizer's ZIP and the bundles included).

   NOTE: classic Node (req, res) signature — the web-standard handler(request) form crashes this
   project's runtime with FUNCTION_INVOCATION_FAILED. Same constraint as api/download.mjs. */

// ↓ The newest optimizer version customers can actually DOWNLOAD.
//
//   ⚠ This MUST match the optimizer inside the delivery ZIPs (Roth-Conversion-Optimizer.zip and
//   both v7 bundles), not the working copy on the developer's disk. Set it too high and every
//   optimizer customer is told an update exists and handed the file they already have.
//
//   Rewritten by `node tools/admin/roth-release.mjs --upload` (or the Owner Console's Release tab),
//   which refuses unless all three staging folders hold that version, all three ZIPs contain it, and
//   the delivery store holds those ZIPs. It writes the headline from ROTH_RELEASE_NOTE as a
//   double-quoted string. Safe to hand-edit; keep the line shape (the script matches it by regex).
const LATEST = { build: 26, released: '2026-11-30', headline: "Married couples: each spouse’s own IRA, RMDs and the survivor years, with the 2027 tax figures" }; /* __ROTH_LATEST__ */

const SITE = 'https://airetirementincomeplanner.com';

export default async function handler(req, res) {
  // The optimizer is a file:// page, so its Origin is "null" — allow any origin.
  // Nothing here is private or user-specific, so there is nothing to protect.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
    return res.status(204).end();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Half an hour at the edge; the optimizer only asks once a day anyway.
  res.setHeader('Cache-Control', 'public, max-age=1800, s-maxage=1800');
  return res.status(200).json({
    build: LATEST.build,
    released: LATEST.released,
    headline: LATEST.headline,
    notesUrl: `${SITE}/updates.html`,
  });
}
