# ActionSync — Demo Video Script (< 5 minutes)

**Goal:** one clean take showing the real flow that already passed testing:
meeting page → one click → Jira issues → status flows back → no duplicates →
Rovo agent. Target length **3:30–4:30**. Hard limit: under 5:00.

## Before you press record (phone, ~5 min setup)

1. Use the existing dev site: **cb619183.atlassian.net** (Confluence + Jira,
   ActionSync already installed on both).
2. In Confluence, create a **fresh** page named `Team Weekly Sync` and add a
   task list (type `[]` then Enter for each item):
   - `Prepare the release checklist`
   - `Review the onboarding draft` — and @mention yourself (Umer) on it
   - `Book the venue for the team offsite` — and give it a due date
   - Leave a 4th line `Order snacks for the demo day` **completed** (tick it)
     so the video can show completed tasks are skipped.
   Publish the page. (This mirrors the verified test that created
   SYNC-1/2/3, so the flow is known to work.)
3. Phone settings: Do Not Disturb ON, brightness up, notifications off.
   Record in **landscape** if the browser allows; otherwise portrait is fine.
   Use the phone's built-in screen recorder. No music (copyright rule) —
   voice narration only, or silent with captions.
4. Speak the narration lines below as written, or record silently and add
   YouTube captions with the same lines afterwards.

---

## Scene 1 — The problem (0:00–0:30)

- **On screen:** Open the `Team Weekly Sync` Confluence page. Slowly scroll
  the task list so all 4 items are visible.
- **Narration:**
  > "Every meeting ends like this — action items written into a Confluence
  > page. And then nothing. The real work is tracked in Jira, so these tasks
  > either get re-typed by hand, or they quietly never happen. This is
  > ActionSync, and it fixes that in one click."

## Scene 2 — The sync (0:30–1:30)

- **On screen:** Tap the **ActionSync** byline item under the page title.
  The panel opens listing the page's tasks. Show the project picker and
  issue-type picker; select the **SYNC** project and **Task**. Show the
  completed item is not offered for sync. Tap **Create Jira issues**.
  Wait for the panel to link each task to its new issue key.
- **Narration:**
  > "Under the page title there's an ActionSync panel. It reads the page's
  > own task list — no copy-paste. I pick the Jira project, keep the pending
  > tasks ticked, and create the issues. Watch: one real Jira issue per
  > task. The mention on the second task became its assignee, and the due
  > date on the third task carried over. The completed task was skipped —
  > it's already done."

## Scene 3 — The connection, Jira side (1:30–2:30)

- **On screen:** Tap one created issue key to open it in Jira. Show the
  `actionsync` label, the assignee and due date fields, then open the
  **ActionSync source** panel on the issue and tap the link back to the
  Confluence page. Briefly show the summary comment ActionSync posted on
  the page.
- **Narration:**
  > "Every issue knows where it came from. It carries the actionsync label,
  > a description naming the source page, and this ActionSync source panel
  > links straight back to the meeting notes. And on the page itself,
  > ActionSync posted a summary comment listing the issues it just created."

## Scene 4 — It stays alive, no duplicates (2:30–3:30)

- **On screen:** In Jira, drag/move the first issue to **In Progress**.
  Go back to the Confluence page, reopen the ActionSync panel — the status
  pill for that task now reads In Progress and the counter shows all tasks
  in Jira. Tap the sync button again (it now offers 0 new issues / reports
  everything already synced).
- **Narration:**
  > "The page stays alive. I moved this issue to In Progress in Jira, and
  > the panel on the Confluence page already shows the new status — fetched
  > live, every time. And if I sync again? Nothing. The mapping is stored,
  > so ActionSync never creates duplicates. The button goes to zero."

## Scene 5 — The Rovo agent (3:30–4:15)

- **On screen:** Open Rovo chat. Ask ActionSync Assistant about the page:
  type `How many action items on this page are still not in Jira?` and give
  it the page ID if it asks. Show its answer with the counts.
  *(If Rovo is unavailable on the day, skip this scene and extend Scene 4 —
  the video still works; the agent is a bonus, not the core.)*
- **Narration:**
  > "ActionSync also ships a Rovo agent — ActionSync Assistant. Ask it
  > about any page and it tells you how many action items it has, how many
  > are done, and how many still aren't in Jira — using the same engine,
  > straight from chat."

## Scene 6 — Close (4:15–4:45)

- **On screen:** Back on the Confluence page with the panel open, all tasks
  linked, statuses visible. Hold for 3 seconds.
- **Narration:**
  > "ActionSync: meeting action items become tracked Jira work in one
  > click — owners, deadlines and live status included, and never a
  > duplicate. Built on Atlassian Forge for Codegeist 2026. Thank you."

---

## After recording

1. Trim any dead air at the start/end; confirm total length **< 5:00**.
2. Upload to **YouTube**, visibility **Public**, title:
   `ActionSync — Confluence Tasks to Jira Issues (Codegeist 2026)`
3. Description on YouTube (one line):
   `ActionSync turns Confluence meeting action items into tracked Jira issues in one click. Built on Atlassian Forge for Codegeist 2026.`
4. Copy the video link into the Devpost submission (see
   `submission-draft.md`, "Video link field").

## Rules check

- [ ] Under 5 minutes
- [ ] Public on YouTube
- [ ] Shows the project actually functioning (real sync, real issues)
- [ ] No copyrighted music, no third-party trademarks on screen
- [ ] All on-screen text in English
