# Codegeist 2026 — ActionSync: Plan & Status

**Hackathon:** Codegeist 2026 (Atlassian) on Devpost
**Deadline:** Tuesday 22 Dec 2026, 12:00 pm PT = **Wed 23 Dec 2026, 01:00 PKT**
**Prizes:** $120,000 pool — per category 1st $15,000 / 2nd $8,000 / 3rd $5,000, plus 4 bonus
tracks of 6 × $1,500. One submission can win at most one grand prize + one bonus prize.
**Judging:** 5 Jan – 3 Feb 2027 · **Winners:** on/around 15 Feb 2027

## The app

**ActionSync** turns a Confluence page's native task-list items (the action
items every meeting leaves behind) into real Jira issues in one click —
mentions become assignees, due dates carry over, issues link back to the page,
the panel shows live Jira status next to each task, and a Jira-side panel
shows where each issue came from. A bundled Rovo agent answers "how many
action items on this page are still not in Jira?"

- **Category:** **Apps for Business Teams** — the audience is anyone who runs
  meetings (ops, HR, marketing, support, leads), the problem is universal, and
  the category is less crowded with dev-tool entries than Software Teams.
- **Bonus target:** **Best Agents** (6 × $1,500) via the `rovo:agent` +
  reusable `rovo:action` modules. Stretch bonus: *Best Marketplace published
  app* if we later submit for a Marketplace listing (needs a listing +
  privacy policy — optional, decide after the core submission is in).
- **Theme fit:** Codegeist 2026's brief is "build with context" — ActionSync
  literally moves context (decisions + owners + deadlines) from where it is
  written (Confluence) to where work is tracked (Jira), and keeps both sides
  visibly connected.

## Requirements extracted from the official pages (verified 30 Nov 2026)

- Forge is **mandatory**: the project must run on Forge, have a Forge manifest
  and ≥ 1 Forge module, and integrate ≥ 1 of Jira / Confluence / JSM /
  Bitbucket / Teamwork Graph / Rovo. → ActionSync uses Forge + Confluence +
  Jira + Rovo. ✔
- Project must be newly created during the submission period (27 Oct – 22 Dec
  2026). ✔ (built Nov–Dec 2026)
- Judges test via an **installation link**; the app must install and run in
  the judges' environment and behave as shown in the video. → Testing
  instructions (README) must say: install the link on a site that has **both
  Confluence and Jira** (same link, both products).
- **Demo video:** < 5 minutes, **public on YouTube**, link on the submission
  form; must show the project actually functioning; no third-party
  trademarks/copyrighted music without permission.
- **Devpost submission fields:** text description of features/functionality;
  explanation of how the project meets the technology requirement; category +
  bonus prize selection (+ any bonus write-up); installation link + detailed
  testing instructions; YouTube video link. All materials in English.
  **No public code repo is required** by the rules.
- Registration: free **Devpost account** + "Join Hackathon"; free **Atlassian
  Cloud Developer License** / developer site for Forge.
- Eligibility: age of majority; Pakistan is **not** on the exclusion list
  (Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria,
  Sudan, Myanmar + OFAC-sanctioned). "NO PURCHASE NECESSARY."
- Originality: submission must be the entrant's original work; contracting a
  third party for *technical assistance* is expressly allowed provided the
  work product is the entrant's and results from the entrant's ideas.
- **Post-win paperwork (flagged, not a blocker):** winner affidavit +
  Required Forms within **10 business days**; non-US residents provide a
  **W-8BEN**; identity verification of winners; prize paid electronically to
  a bank account within 60 days of forms.
- Forge LLMs are optional and **not used** — no usage cost anywhere.

## Judging-criteria mapping (Stage Two, 20% each)

| Criterion | How ActionSync addresses it |
|---|---|
| **Technological Implementation** | Real end-to-end system, not a demo path: storage-format task parsing, cross-product REST (Confluence read + Jira write), Forge-storage mapping with idempotent re-syncs, live status reads, remote-link back-references, a Rovo agent action reusing the same engine, and defensive retries for project-specific Jira field configs. |
| **Design** | A coherent two-sided product: polished panel UI (project/type pickers, per-task state, status pills, progress count, inline guidance when Jira isn't installed), a matching Jira issue panel, and zero configuration required. |
| **Potential Impact** | A specific, universal pain — meeting action items dying in Confluence pages — with a named audience (every team that meets) and a measurable outcome (tasks tracked, owned, dated, visibly progressing). |
| **Innovation / Idea** | Most sync tools are one-way exports; ActionSync keeps the *page* as the living checklist (live Jira status inline, no duplicates ever) and adds a conversational Rovo surface on the same data. |
| **Presentation** | The demo writes itself as a story: messy meeting page → one click → tracked issues → status flows back. Video script below; keep it under 5 minutes and show, don't tell. |

## Build status (Phase 1 — local, complete)

- [x] Requirements + rules researched from the official Devpost pages
- [x] Concept chosen, category + bonus fit decided (above)
- [x] `manifest.yml` — byline item, Jira issue panel, Rovo agent + action, functions, scopes
- [x] Backend complete: `src/index.js` (resolver + Rovo handler), `src/tasks.js`
      (storage-format parser), `src/confluence.js`, `src/jira.js`, `src/store.js`
- [x] Frontend complete: React Custom UI (`static/app/src/`) — Confluence panel + Jira panel
- [x] Frontend bundle builds locally with esbuild (`npm run build:frontend`)
- [x] Task parser unit-tested locally against realistic storage-format samples
- [x] README with setup, deploy and judges' test instructions
- [ ] Everything in the "user steps" below (accounts, deploy, video, submission)

## Steps that need the user (in order)

1. **Atlassian account + developer site (phone, ~10 min).** Sign up at
   id.atlassian.com if needed, then create a free developer site at
   developer.atlassian.com (a `*.atlassian.net` site with **Jira + Confluence**
   — both products are needed to test and demo).
2. **Devpost account.** The stranger-created account on pone0473@gmail.com
   should be deleted via the support request already drafted; then create his
   own free Devpost account and click **Join Hackathon** on
   codegeist2026.devpost.com. (Registration can happen any time before the
   deadline, but do it early.)
3. **Forge login (together, in the VM).** Create an Atlassian **API token**
   (id.atlassian.com → Security → API tokens) and hand it over **only via a
   Secure Vault card — never in chat**. With email + token, run `forge login`,
   then `forge register` (sets app name/id), `forge lint`, `forge deploy`,
   and `forge install` for both products on the dev site.
4. **End-to-end test on the dev site.** Create the sample meeting page from
   the README test script, run a sync, verify issues/assignees/due dates/
   back-links/status pills, try the Rovo agent. Fix anything that misbehaves.
5. **Create the installation link** for judges (Forge "share app" /
   developer-console distribution link) and confirm it installs cleanly on a
   fresh site with both products.
6. **Demo video (phone).** Screen-record the flow on the dev site following
   the script below (keep under 5 min, no copyrighted music), upload to
   **YouTube as public**. A laptop/desktop browser view of the dev site looks
   best if available; phone recording is acceptable.
7. **Submit on Devpost** — description, technology-requirement explanation,
   category (Apps for Business Teams), bonus selection (Best Agents),
   installation link + testing instructions, video link. **Target: submit by
   20 Dec 2026** to keep a 3-day buffer before the 23 Dec 01:00 PKT deadline.
8. **Optional stretch:** submit the app for a Marketplace listing (needs a
   privacy policy page) to also qualify for the *Best Marketplace published
   app* bonus. Decide after step 7 is safely in.
9. **If it wins:** complete the affidavit + **W-8BEN** within 10 business
   days; prize lands by bank transfer within ~60 days of the forms.

## Demo video script (< 5 min)

1. **0:00–0:30 — The problem.** Show a realistic meeting-notes page full of
   task-list items. "These action items live only on this page. Nothing is
   tracked, nobody is reminded."
2. **0:30–1:30 — The sync.** Open ActionSync, pick the project + issue type,
   click *Create Jira issues*. Show issues appearing with assignees and due
   dates carried over.
3. **1:30–2:30 — The connection.** Open one issue in Jira: ActionSync source
   panel + link back to the page. Show the summary comment the app posted on
   the page.
4. **2:30–3:30 — It stays alive.** Drag the Jira issue to *In Progress*,
   reopen the Confluence panel — the status pill updated; the counter reads
   "4/4 in Jira". Re-run the sync to show no duplicates are created.
5. **3:30–4:30 — The agent.** Ask Rovo about another page's pending action
   items; ActionSync Assistant answers with the counts.
6. **4:30–5:00 — Close.** Who it's for, what it saves, one line on what's next
   (Marketplace listing).

## Risks / flags

- **No hard blockers found.** Nothing in the rules requires anything we
  cannot do: no fees, no repo requirement, Pakistan eligible, Forge-only is
  satisfied, no LLM costs.
- **Cross-product install** is the one operational risk: judges must install
  on a site with both Jira and Confluence. Mitigated by explicit testing
  instructions and by the panel's built-in guidance message when Jira is
  unreachable.
- **Rovo availability:** the bonus agent needs Rovo enabled on the judges'
  site; the core app does not depend on Rovo, so this only affects the bonus
  track, never eligibility.
- **Manifest risk:** the app cannot be deployed from this VM (no account), so
  `forge lint` in step 3 is the first full manifest validation. If the
  `rovo:agent` block needs adjustment, it can be dropped without touching the
  core app (only the bonus entry is affected).
- **Sequencing:** the Reddit hackathon (deadline 9 Dec) is being built next;
  this Codegeist build is complete and parked until its user steps, so it
  consumes no further build time.
