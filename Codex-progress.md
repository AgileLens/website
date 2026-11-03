# Saved Lab website draft

## Current Status

Local-only review draft on `codex/saved-lab-policy-draft`. Do not push, deploy,
open a public pull request or enable Google OAuth production before Alex approves
the policy statements and the parent resolves the data-handling review gates.

## Preflight

- Repository: `https://github.com/AgileLens/website.git`.
- Worktree: `/Users/alex/worktrees/website-saved-lab-20261103`.
- Baseline: `f8fe80032b0e1887eb93e4121754f0f0fc97963a`, matching fetched `origin/main`.
- Canonical `/Users/alex/GitHub/website` remains untouched.
- References: KB `projects/website/overview.md` and
  `intelligence/techniques/vercel-nested-static-page-trailing-slash.md`.
- Followed existing static export, pinned Turbopack root, theme tokens and root
  navigation/footer. New pages are App Router server components using root-relative
  links; no asset or configuration changes.
- Copy source: KB `intelligence/research/2026-11-03-saved-lab-oauth-pages-draft.md`.
  Only intended public copy is rendered; internal review gates are excluded.
- Dependencies installed with `npm ci --ignore-scripts`; cache and logs stay in
  this worktree under ignored `.local` names.

## Completed

- [x] Read required machine, repository, brand and style instructions.
- [x] Passed the unchanged baseline production build on 2026-11-03.
- [x] Added `/saved-lab`, `/saved-lab/privacy` and `/saved-lab/terms` with shared
  page layout, contact links, metadata and Google access-revocation link.
- [x] Kept saved research data and credentials out of the site.
- [x] Passed the new production build and scoped Next.js lint on 2026-11-03.
- [x] Verified all three routes return HTTP 200 and export static HTML with one
  main landmark and one h1, working internal policy targets, contact and revocation
  links, and no internal policy-review notes.
- [x] Started localhost preview at `http://127.0.0.1:3217/saved-lab` for parent QA.
  Listener PID: `17752`; unified exec session: `82641`; bound to `127.0.0.1` only.
- [x] Parent confirmed homepage visual QA passed.
- [x] Added website-visit disclosure at parent's request: production response
  headers identify Vercel; root layout requests Fontshare and Google Fonts.
  Linked verified [Vercel privacy](https://vercel.com/legal/privacy-notice) and
  [Google privacy](https://policies.google.com/privacy) pages. No unverified
  Fontshare policy link or no-cookies/logging claim was added.

## Failed Approaches (DO NOT RETRY)

- The standard ESLint command stops because the baseline has no ESLint flat
  config. Scoped validation passed using the installed
  `eslint-config-next/dist/core-web-vitals.js` configuration directly. No global
  lint configuration was added.

## Next Up

- [ ] Parent browser review of policy pages, mobile layouts and navigation.
- [ ] Resolve policy review gates and receive Alex's publication approval.

## Needs Human Input

- Policy wording, operator attribution, publication date, retention/deletion
  handling, optional analysis, authorized readers and site visitor disclosures
  require review. The canonical copy draft holds the detailed review gates.

## Test Status

- Baseline: `npm run build` passed; log `build-baseline.local`.
- Modified: `npm run build` passed; log `build-saved-lab.local`.
- Final build/lint repeated successfully after adding website-visit disclosure;
  the updated paragraph and provider links also passed an HTTP content check.
- Scoped ESLint: passed with the installed Next.js core-web-vitals config.
- HTML/HTTP checks: passed for all three routes and static exports.
- Existing build warning: Node `module.register()` deprecation occurs in both
  baseline and modified builds.
- Parent visual review: homepage passed; policy/mobile review pending.
