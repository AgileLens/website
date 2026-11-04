# Saved Lab website draft

## Current Status

Alex approved publication of the three prepared pages and accepted the pilot
terms on November 3, 2026. The parent verified the restricted collector with 42
passing tests on Sam and installed its hourly cleanup job. Publication is authorized
and proceeding through Git; live production verification is the remaining gate.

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
- [x] Aligned all three public pages and descriptions with the restricted-pilot
  copy on 2026-11-03: private local metadata snapshot, disabled analysis paths,
  fresh replacement, 28-day expiry, hourly maintenance, authorization-failure purge
  and offline deletion. Kept `Draft reviewed` pending approval.

## Failed Approaches (DO NOT RETRY)

- The standard ESLint command stops because the baseline has no ESLint flat
  config. Scoped validation passed using the installed
  `eslint-config-next/dist/core-web-vitals.js` configuration directly. No global
  lint configuration was added.

## Next Up

- [x] Parent verified the pilot implementation against the public copy.
- [x] Parent reviewed the desktop overview/privacy pages and navigation; mobile-specific QA was not part of this bounded setup.
- [x] Alex explicitly approved pages and pilot terms.
- [ ] Verify all three production URLs after the Git deployment.

## Needs Human Input

- Publication and pilot terms are approved. The separate Google account consent
  remains an owner action after the production configuration is complete.

## Test Status

- Baseline: `npm run build` passed; log `build-baseline.local`.
- Modified: `npm run build` passed; log `build-saved-lab.local`.
- Final build/lint repeated successfully after adding website-visit disclosure;
  the updated paragraph and provider links also passed an HTTP content check.
- Scoped ESLint: passed with the installed Next.js core-web-vitals config.
- HTML/HTTP checks: passed for all three routes and static exports.
- Existing build warning: Node `module.register()` deprecation occurs in both
  baseline and modified builds.
- Parent visual review: overview and privacy pages passed. No mobile-specific acceptance claim.
- Restricted-pilot copy revision: final build and scoped lint passed. All 19
  intended public paragraphs match the canonical draft in both static HTML and
  localhost responses. Internal review gates remain excluded.

- Approved final copy uses Effective: 2026-11-03; data handling wording is unchanged from the reviewed pages.
