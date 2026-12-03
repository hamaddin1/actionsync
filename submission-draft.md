# ActionSync — Devpost Submission Draft (Codegeist 2026)

Ready to paste, field by field, into the Devpost submission form on
codegeist2026.devpost.com. Deadline: **23 Dec 2026, 01:00 PKT** — target
submission **20 Dec 2026**.

Placeholders to fill at submit time:
- `[INSTALLATION LINK]` — from the developer-console Distribution page
  (see `installation-link-checklist.md`)
- `[YOUTUBE LINK]` — public demo video (see `demo-script.md`)

---

## Project name

```
ActionSync
```

## Tagline / short description (one line)

```
Turn Confluence meeting action items into tracked Jira issues in one click — owners, due dates and live status included.
```

## Elevator pitch (if the form asks for a short summary)

```
Every meeting ends with action items written into a Confluence page — and
then forgotten, because real work is tracked in Jira. ActionSync adds a
byline panel to every Confluence page that converts the page's native task
list into real Jira issues in one click: @mentions become assignees, due
dates carry over, every issue links back to its source page, and the panel
keeps showing live Jira status next to each task. Re-running a sync never
creates duplicates. A bundled Rovo agent, ActionSync Assistant, answers
"how many action items on this page are still not in Jira?" in chat.
```

## Description (main text field)

```
## Inspiration

Every team has the same leak. Decisions get made in a meeting, action items
get written into a Confluence page as a native task list… and then nothing.
The tasks sit in the page while the real work is tracked in Jira, so someone
has to re-type them by hand — or they quietly never happen.

ActionSync closes that loop. The meeting page stops being a dead record and
becomes the living checklist: one click turns its action items into tracked,
owned, dated Jira work, and the status of that work flows back onto the page
where the decision was made.

## What it does

Open any Confluence page and click the **ActionSync** byline item under the
title. The panel lists every native task-list item on the page. Pick a Jira
project and issue type, keep the tasks you want ticked, and click
**Create Jira issues**. ActionSync:

- creates one real Jira issue per selected task;
- turns @mentions on the page into Jira assignees;
- carries `<time>` due dates on tasks over to issue due dates;
- labels every issue `actionsync`, gives it a description naming the source
  page, and adds a remote link back to that page;
- optionally posts a summary comment on the page listing the issues created;
- shows each task's Jira issue key and **live status** (To Do / In Progress /
  Done) right in the panel, fetched fresh every time it opens;
- adds an **ActionSync source** panel to every Jira issue it creates, showing
  the original action-item text and a link back to the Confluence page.

Syncing is **idempotent**: a task→issue mapping is stored in Forge app
storage, so re-running a sync never creates duplicates — the button simply
reports how many tasks are left to sync.

## How we built it

ActionSync is a native **Atlassian Forge** app (Node.js 22 runtime, Custom UI
in React) with three Forge modules on one shared backend:

- a `confluence:contentBylineItem` — the main panel;
- a `jira:issuePanel` — the source panel on issues;
- a `rovo:agent` with a reusable `rovo:action` — ActionSync Assistant.

The backend parses Confluence tasks directly from the page's storage format
(`<ac:task>` items, mentions and `<time>` dates), reads pages through the
Confluence REST API v2, and creates/issues/links work through the Jira REST
API v3. All API calls run through a user→app fallback layer: if the
user-consent token cannot be minted (Atlassian throws
`NEEDS_AUTHENTICATION` before any HTTP response exists), the call retries as
the app instead of failing — this fixed a real consent loop found during
development. Issue creation is defensive too: if a project does not expose
due date or assignee on its create screen, the sync retries without that
field rather than failing. The app runs entirely on Forge — no external
servers, no Forge LLM calls, no usage cost.

## Challenges we ran into

- Atlassian has removed the Confluence v1 content-by-id endpoint (it now
  returns HTTP 410 Gone) and the content APIs reject classic scopes, so page
  reads had to move to the REST API v2 pages endpoint with granular scopes.
- Forge `asUser()` auth failures **throw** instead of returning an HTTP
  error, so a status-code-only fallback never fired and the panel appeared
  stuck on a consent loop. Wrapping the user attempt in try/catch and
  falling back to `asApp()` on throw fixed it.
- Jira projects differ in which fields their create screens expose, so
  optional fields (due date, assignee) needed retry-without-field logic.

## Accomplishments that we're proud of

- A real end-to-end system, not a demo path: parsing, cross-product REST,
  persistent idempotent mapping, live status reads and back-references.
- The page stays the single place to answer "did that action item actually
  get done?" — with status flowing back from Jira automatically.
- Zero configuration: install it, open a page, sync.

## What we learned

How Forge's consent model actually behaves in failure, how far Confluence's
API v2 + granular scopes have diverged from the classic v1/scopes world, and
how much of a "simple sync" is really defensive design against per-project
Jira configuration differences.

## What's next for ActionSync

A Marketplace listing, optional two-way completion sync (checking the
Confluence task when its issue is Done), and project defaults per space.
```

## Built with (tags field)

```
Atlassian Forge, Node.js, React, Confluence REST API v2, Jira REST API v3, Rovo Agents, Forge Storage (KVS)
```

## Category

```
Apps for Business Teams
```

## Bonus prize selection

```
Best Agents
```

## Bonus write-up — Best Agents / Rovo angle (paste if the form asks)

```
ActionSync ships a Rovo agent, **ActionSync Assistant**, backed by a
reusable `rovo:action` ("Page task summary") that runs on the same engine
as the app itself. Give the agent a Confluence page ID in any Rovo chat and
it reports how many native task-list items the page contains, how many are
complete, how many are already synced to Jira by ActionSync, and how many
are still pending — and points the user to the ActionSync byline item to
create the missing issues in one click. The agent never invents numbers:
it only reports what the action returns, and asks for a page ID when none
is given. This gives teams a conversational surface over the exact problem
ActionSync solves — meeting action items silently falling out of Jira —
without opening the page at all.
```

## How the project meets the technology requirement (paste if asked separately)

```
ActionSync is built entirely on Atlassian Forge (manifest.yml with
confluence:contentBylineItem, jira:issuePanel and rovo:agent/rovo:action
modules) and integrates Confluence, Jira and Rovo. It was created during
the Codegeist 2026 submission period and runs only on Forge — no external
backend.
```

## Installation link field

```
[INSTALLATION LINK]
```

## Testing instructions (paste into the testing / access instructions field)

```
IMPORTANT: ActionSync must be installed on a site that has BOTH Confluence
and Jira — use the installation link above on such a site (the same app
covers both products).

1. Install ActionSync from the installation link.
2. In Confluence, create a page (e.g. "Weekly sync — notes") and add a task
   list: type [] in the editor and write 3–4 action items. @mention a
   teammate on one item and give one item a due date. Publish the page.
3. Open the **ActionSync** byline item under the page title.
4. Choose a Jira project and issue type, keep the pending tasks ticked, and
   click **Create Jira issues**.
5. Each task is linked to its new issue in the panel. Check the page
   comments for the summary comment, and open an issue in Jira to see its
   **ActionSync source** panel and its link back to this page.
6. Move an issue to *In Progress* in Jira, reopen the ActionSync panel —
   the task's status pill has updated.
7. Click sync again — no duplicates are created; already-synced tasks stay
   linked to the same issues.
8. (Best Agents bonus) In Rovo chat, ask ActionSync Assistant: "How many
   action items on page <page id> are still not in Jira?" — it answers from
   the live page data. (Requires Rovo enabled on the site; the core app
   does not depend on Rovo.)
```

## Video link field

```
[YOUTUBE LINK]
```

## Final checks before pressing Submit

- [ ] Installation link pasted and tested (installs on a site with both
      Confluence and Jira)
- [ ] YouTube video is **Public** (not unlisted/private) and under 5 minutes
- [ ] Category = Apps for Business Teams; bonus = Best Agents
- [ ] Submitting from the user's own Devpost account (pone0473)
- [ ] Submitted by **20 Dec 2026** (hard deadline 23 Dec 2026, 01:00 PKT)
