# ActionSync — Confluence Tasks to Jira Issues

**Turn Confluence meeting action items into tracked Jira work — without copy-paste.**

Every team has the same leak: decisions get made in meetings, action items get
written into a Confluence page as a native task list… and then nothing. The
tasks sit in the page while the real work is tracked in Jira, so someone has
to re-type them by hand — or they quietly never happen.

ActionSync closes that loop. Open any Confluence page, click the **ActionSync**
byline item, pick a Jira project, and create real Jira issues from the page's
task-list items in one click. Mentions become assignees, due dates carry over,
each issue links back to its source page, and the panel keeps showing the live
Jira status next to every task — so the meeting page itself becomes the single
place to check "did that action item actually get done?"

Built on **Atlassian Forge** for **Codegeist 2026** (category: *Apps for
Business Teams*; also includes a Rovo agent for the *Best Agents* bonus prize).

## Features

- **One-click sync** — reads the page's native Confluence tasks (`<ac:task>`
  items in storage format) and creates one Jira issue per selected task.
- **Context preserved** — `@mentions` become Jira assignees, `<time>` due
  dates become issue due dates, and every created issue gets an `actionsync`
  label, a description naming the source page, and a remote link back to it.
- **Idempotent** — a task→issue mapping is kept in Forge app storage, so
  re-running a sync never creates duplicates.
- **Live status** — synced tasks show their Jira issue key and current status
  (To Do / In Progress / Done) right in the panel, fetched fresh on every open.
- **Two-way visibility** — a Jira issue panel ("ActionSync source") on every
  issue shows the original action-item text and a link to the Confluence page
  it came from.
- **Page summary comment** — optionally posts a comment on the page listing
  the issues that were just created.
- **Rovo agent included** — *ActionSync Assistant* (with a reusable
  `rovo:action`) answers "how many action items on page X are still not in
  Jira?" from any Rovo chat.
- **Forgiving by design** — if a Jira project doesn't expose due date or
  assignee on its create screen, the sync retries without that field instead
  of failing; if Jira isn't reachable, the panel explains exactly what to do.

## How it works

| Piece | Where |
|---|---|
| Confluence byline item (main UI) | `manifest.yml` → `confluence:contentBylineItem` |
| Jira issue panel | `manifest.yml` → `jira:issuePanel` |
| Rovo agent + action | `manifest.yml` → `rovo:agent`, `rovo:action` |
| Backend (resolver + Rovo action handler) | `src/index.js` |
| Confluence task parsing (storage format) | `src/tasks.js` |
| Confluence REST calls | `src/confluence.js` |
| Jira REST calls | `src/jira.js` |
| Task→issue mapping (Forge storage) | `src/store.js` |
| Custom UI (React, bundled with esbuild) | `static/app/src/` → built to `static/app/build/` |

The app runs entirely on Forge — no external servers, no Forge LLM calls, no
cost. It needs to be installed on **both** the Confluence and the Jira of the
same site (the same installation link works for both).

## Local setup & deployment

Prerequisites: Node.js 20+, an Atlassian account, and a free Atlassian Cloud
developer site with Jira and Confluence.

```bash
# 1. Install dependencies and build the frontend bundle
npm install
npm run build:frontend

# 2. Install the Forge CLI and log in (uses your Atlassian email + API token)
npm install -g @forge/cli
forge login

# 3. Register the app (writes the app id into manifest.yml)
forge register

# 4. Validate, deploy, install
forge lint
forge deploy --environment production
forge install --site <your-site>.atlassian.net --product confluence --environment production
forge install --site <your-site>.atlassian.net --product jira --environment production
```

## Trying it out (also the judges' test script)

1. Create a Confluence page (e.g. "Weekly sync — notes") and add a task list:
   type `[]` in the editor, write 3–4 action items, `@mention` a teammate on
   one of them and give one a due date.
2. Open the **ActionSync** byline item under the page title.
3. Choose a Jira project and issue type, keep the pending tasks ticked, and
   click **Create Jira issues**.
4. Watch the panel link each task to its new issue; check the page comments
   for the summary; open an issue in Jira to see its **ActionSync source**
   panel and its link back to this page.
5. Move an issue to *In Progress* in Jira, reopen the ActionSync panel — the
   status pill has updated.
6. (Rovo bonus) Ask Rovo: *"How many action items on page `<page id>` are
   still not in Jira?"* and let ActionSync Assistant answer.

## Permissions used

`storage:app`, `read:confluence-content.all`, `write:confluence-content`
(page comment), `read:jira-work`, `write:jira-work`. All calls run **as the
user**; the app never reads pages or projects the user cannot see.
