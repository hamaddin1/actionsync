// ActionSync backend: a Forge resolver used by the Custom UI, plus the Rovo
// action handler. Atlassian calls run as the installing user; Confluence
// reads fall back to the app token if the user token is refused
// (see requestConfluence in confluence.js).
import ResolverModule from '@forge/resolver';
import { extractTasks } from './tasks.js';
import { fetchPage, fetchUserDisplayName, postPageComment } from './confluence.js';
import {
  pingJira,
  getProjects,
  getIssueTypes,
  getIssueSummary,
  createIssue,
  addRemoteLink,
  getRemoteLinks,
} from './jira.js';
import { loadMapping, saveTaskMapping } from './store.js';

// @forge/resolver ships as CJS with the class on .default; under the Forge
// webpack bundler the default import can arrive as the module namespace
// object instead ("namespaceObject is not a constructor"), so unwrap it.
const Resolver = ResolverModule?.default ?? ResolverModule;
const resolver = new Resolver();

const truncate = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function sourceDescriptionAdf(page) {
  return {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Created by ActionSync from an action item on the Confluence page ',
          },
          {
            type: 'text',
            text: page.title,
            marks: [{ type: 'link', attrs: { href: page.url } }],
          },
          { type: 'text', text: '.' },
        ],
      },
    ],
  };
}

// Lists the page's native tasks enriched with sync state, assignee names and
// (when reachable) the live status of already-created Jira issues.
resolver.define('getPageTasks', async ({ payload }) => {
  const pageId = String(payload.pageId || '');
  if (!pageId) throw new Error('Missing Confluence page id.');
  const page = await fetchPage(pageId);
  const tasks = extractTasks(page.storage);
  const mapping = await loadMapping(pageId);

  const accountIds = [...new Set(tasks.map((t) => t.assigneeAccountId).filter(Boolean))];
  const names = {};
  await Promise.all(
    accountIds.map(async (id) => {
      names[id] = await fetchUserDisplayName(id);
    }),
  );

  let jiraConnected = true;
  try {
    await pingJira();
  } catch {
    jiraConnected = false;
  }

  const enriched = [];
  for (const task of tasks) {
    const record = mapping.tasks[task.taskId] || null;
    const item = {
      ...task,
      assigneeName: task.assigneeAccountId ? names[task.assigneeAccountId] || null : null,
      synced: Boolean(record),
      issueKey: record ? record.issueKey : null,
      issueUrl: record ? record.issueUrl : null,
      issueStatus: null,
      issueStatusCategory: null,
    };
    if (record && jiraConnected) {
      try {
        const summary = await getIssueSummary(record.issueKey);
        item.issueStatus = summary.status;
        item.issueStatusCategory = summary.statusCategory;
        item.issueUrl = summary.url || item.issueUrl;
      } catch {
        // The issue may have been deleted; keep the stored link.
      }
    }
    enriched.push(item);
  }

  return {
    page: { id: page.id, title: page.title, url: page.url },
    tasks: enriched,
    jiraConnected,
  };
});

resolver.define('getProjects', async () => {
  const projects = await getProjects();
  return { projects };
});

resolver.define('getIssueTypes', async ({ payload }) => {
  const issueTypes = await getIssueTypes(String(payload.projectKey || ''));
  return { issueTypes };
});

// Creates one Jira issue per selected task, links each issue back to the
// Confluence page with a remote link, records the mapping, and optionally
// posts a summary comment on the page.
resolver.define('syncTasks', async ({ payload }) => {
  const pageId = String(payload.pageId || '');
  const projectKey = String(payload.projectKey || '');
  const issueTypeId = String(payload.issueTypeId || '');
  const taskIds = Array.isArray(payload.taskIds) ? payload.taskIds.map(String) : [];
  if (!pageId || !projectKey || !issueTypeId || taskIds.length === 0) {
    throw new Error('Choose a project, an issue type and at least one task first.');
  }

  const page = await fetchPage(pageId);
  const tasksById = new Map(extractTasks(page.storage).map((t) => [t.taskId, t]));
  const mapping = await loadMapping(pageId);

  const results = [];
  const created = [];
  for (const taskId of taskIds) {
    const existing = mapping.tasks[taskId];
    if (existing) {
      results.push({ taskId, ok: true, alreadySynced: true, issueKey: existing.issueKey, issueUrl: existing.issueUrl });
      continue;
    }
    const task = tasksById.get(taskId);
    if (!task) {
      results.push({ taskId, ok: false, error: 'Task no longer exists on the page.' });
      continue;
    }
    try {
      const issue = await createIssue({
        projectKey,
        issueTypeId,
        summary: truncate(task.text, 250),
        descriptionAdf: sourceDescriptionAdf(page),
        assigneeAccountId: task.assigneeAccountId,
        dueDate: task.dueDate,
      });
      try {
        await addRemoteLink(issue.key, {
          globalId: `actionsync-${pageId}-${taskId}`,
          url: page.url,
          title: truncate(`Confluence task: ${task.text}`, 200),
        });
      } catch {
        // The issue exists; a missing back-link must not fail the sync.
      }
      const record = {
        issueKey: issue.key,
        issueUrl: issue.url,
        text: task.text,
        createdAt: new Date().toISOString(),
      };
      await saveTaskMapping(pageId, taskId, record);
      mapping.tasks[taskId] = record;
      created.push({ task, issue });
      results.push({ taskId, ok: true, issueKey: issue.key, issueUrl: issue.url });
    } catch (err) {
      results.push({ taskId, ok: false, error: err.message || 'Unknown error' });
    }
  }

  let commentPosted = false;
  if (payload.postComment && created.length > 0) {
    const items = created
      .map(
        ({ task, issue }) =>
          `<li><a href="${issue.url || '#'}">${escapeHtml(issue.key)}</a> — ${escapeHtml(truncate(task.text, 140))}</li>`,
      )
      .join('');
    try {
      await postPageComment(
        pageId,
        `<p><strong>ActionSync</strong> created Jira issues from this page's action items:</p><ul>${items}</ul>`,
      );
      commentPosted = true;
    } catch {
      commentPosted = false;
    }
  }

  return { results, commentPosted };
});

// Jira issue panel: finds the ActionSync remote link on the issue and reports
// the source Confluence page and original task text.
resolver.define('getIssueSource', async ({ payload }) => {
  const idOrKey = String(payload.issueKey || payload.issueId || '');
  if (!idOrKey) return { found: false };
  const links = await getRemoteLinks(idOrKey);
  const link = links.find(
    (l) =>
      (l.globalId && l.globalId.startsWith('actionsync-')) ||
      (l.object && l.object.url && l.object.url.includes('/wiki/')),
  );
  if (!link) return { found: false };
  let status = null;
  try {
    const summary = await getIssueSummary(idOrKey);
    status = summary.status;
  } catch {
    // status is decorative here
  }
  const title = (link.object && link.object.title) || '';
  return {
    found: true,
    pageUrl: link.object ? link.object.url : null,
    taskText: title.replace(/^Confluence task:\s*/, ''),
    status,
  };
});

export const handler = resolver.getDefinitions();

// Rovo action handler ("Page task summary"). The payload shape is defensive:
// inputs may arrive nested under `inputs` or at the top level.
export const rovoAction = async (payload) => {
  const pageId = String(
    (payload && payload.inputs && payload.inputs.pageId) || (payload && payload.pageId) || '',
  );
  if (!pageId) {
    return { error: 'A Confluence page ID is required.' };
  }
  try {
    const page = await fetchPage(pageId);
    const tasks = extractTasks(page.storage);
    const mapping = await loadMapping(pageId);
    const synced = tasks.filter((t) => mapping.tasks[t.taskId]).length;
    return {
      pageId,
      pageTitle: page.title,
      pageUrl: page.url,
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === 'complete').length,
      syncedTasks: synced,
      pendingTasks: tasks.length - synced,
    };
  } catch (err) {
    return { error: err.message || 'Could not read that page.' };
  }
};
