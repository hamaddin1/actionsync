// Jira REST API helpers (called as the installing user via @forge/api).
// Every function throws an Error with a readable message on HTTP failure;
// callers decide whether that is fatal or degrades gracefully (e.g. when the
// app is installed on Confluence but not yet on the site's Jira).
import api, { route } from '@forge/api';

// Same user→app fallback as confluence.js, for the same reason: when the
// user-consent token cannot be minted, @forge/api THROWS a
// NEEDS_AUTHENTICATION error instead of returning an HTTP response (the
// "User consent was required again after consenting" loop), so the
// fallback must catch thrown errors as well as 401/403 responses. The
// manifest grants the app read:jira-work, write:jira-work and
// read:jira-user, so every call here can run as the app when the user
// token is refused. Safe for the POST calls too: a NEEDS_AUTHENTICATION
// throw happens while acquiring the token, before the request is sent,
// so retrying as the app cannot duplicate an issue or a link.
async function requestJiraWithFallback(makeRequest) {
  let userRes;
  try {
    userRes = await makeRequest(api.asUser());
  } catch (err) {
    console.log(`[actionsync] jira asUser threw: ${err && err.message}`);
    const appRes = await makeRequest(api.asApp());
    console.log(`[actionsync] jira asApp status: ${appRes.status}`);
    return appRes;
  }
  console.log(`[actionsync] jira asUser status: ${userRes.status}`);
  if (userRes.status === 401 || userRes.status === 403) {
    const appRes = await makeRequest(api.asApp());
    console.log(`[actionsync] jira asApp status: ${appRes.status}`);
    return appRes;
  }
  return userRes;
}

async function jiraJson(res, what) {
  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      const messages = []
        .concat(body.errorMessages || [])
        .concat(Object.values(body.errors || {}));
      if (messages.length) detail = ` ${messages.join('; ')}`;
    } catch {
      // keep the generic message
    }
    throw new Error(`${what} failed (HTTP ${res.status}).${detail}`);
  }
  return res.json();
}

export function browseUrl(self, key) {
  try {
    const origin = new URL(self).origin;
    return `${origin}/browse/${key}`;
  } catch {
    return null;
  }
}

// Lightweight reachability check used to detect whether the app can talk to
// Jira on this site at all.
export async function pingJira() {
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/myself`, { headers: { Accept: 'application/json' } }),
  );
  if (!res.ok) throw new Error(`Jira is not reachable (HTTP ${res.status}).`);
  return true;
}

export async function getProjects() {
  try {
    const res = await requestJiraWithFallback((client) =>
      client.requestJira(route`/rest/api/3/project/search?maxResults=200`, {
        headers: { Accept: 'application/json' },
      }),
    );
    const data = await jiraJson(res, 'Loading projects');
    const values = data.values || [];
    if (values.length) {
      return values.map((p) => ({ id: String(p.id), key: p.key, name: p.name }));
    }
  } catch {
    // fall through to the classic endpoint below
  }
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/project`, { headers: { Accept: 'application/json' } }),
  );
  const list = await jiraJson(res, 'Loading projects');
  return (list || []).map((p) => ({ id: String(p.id), key: p.key, name: p.name }));
}

export async function getIssueTypes(projectKey) {
  try {
    const res = await requestJiraWithFallback((client) =>
      client.requestJira(route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes?maxResults=100`, {
        headers: { Accept: 'application/json' },
      }),
    );
    const data = await jiraJson(res, 'Loading issue types');
    const values = data.values || data.issueTypes || [];
    if (values.length) {
      return values.map((t) => ({ id: String(t.id), name: t.name, subtask: Boolean(t.subtask) }));
    }
  } catch {
    // fall through to the global issue type list
  }
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/issuetype`, { headers: { Accept: 'application/json' } }),
  );
  const list = await jiraJson(res, 'Loading issue types');
  return (list || []).map((t) => ({ id: String(t.id), name: t.name, subtask: Boolean(t.subtask) }));
}

export async function getIssueSummary(issueKey) {
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/issue/${issueKey}?fields=status,summary`, {
      headers: { Accept: 'application/json' },
    }),
  );
  const data = await jiraJson(res, `Loading issue ${issueKey}`);
  const status = data.fields && data.fields.status;
  return {
    key: data.key,
    summary: (data.fields && data.fields.summary) || '',
    status: status ? status.name : null,
    statusCategory:
      status && status.statusCategory ? status.statusCategory.key : null,
    url: browseUrl(data.self, data.key),
  };
}

// Creates an issue. Some projects do not expose duedate or assignee on their
// create screens; if Jira rejects the request for one of those fields, retry
// once without it so a sync never fails over an optional field.
export async function createIssue(input) {
  const fields = {
    project: { key: input.projectKey },
    issuetype: { id: input.issueTypeId },
    summary: input.summary,
    description: input.descriptionAdf,
    labels: ['actionsync'],
  };
  if (input.assigneeAccountId) fields.assignee = { accountId: input.assigneeAccountId };
  if (input.dueDate) fields.duedate = input.dueDate;

  const attempt = async (f) =>
    requestJiraWithFallback((client) =>
      client.requestJira(route`/rest/api/3/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ fields: f }),
      }),
    );

  let res = await attempt(fields);
  if (!res.ok) {
    let errors = {};
    try {
      errors = (await res.clone().json()).errors || {};
    } catch {
      errors = {};
    }
    const reduced = { ...fields };
    let changed = false;
    if (errors.duedate && reduced.duedate) {
      delete reduced.duedate;
      changed = true;
    }
    if (errors.assignee && reduced.assignee) {
      delete reduced.assignee;
      changed = true;
    }
    if (changed) res = await attempt(reduced);
  }
  const data = await jiraJson(res, 'Creating the Jira issue');
  return { id: String(data.id), key: data.key, url: browseUrl(data.self, data.key) };
}

export async function addRemoteLink(issueKey, link) {
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        globalId: link.globalId,
        object: { url: link.url, title: link.title },
      }),
    }),
  );
  if (!res.ok) {
    throw new Error(`Adding the source link to ${issueKey} failed (HTTP ${res.status}).`);
  }
  return true;
}

export async function getRemoteLinks(issueIdOrKey) {
  const res = await requestJiraWithFallback((client) =>
    client.requestJira(route`/rest/api/3/issue/${issueIdOrKey}/remotelink`, {
      headers: { Accept: 'application/json' },
    }),
  );
  const data = await jiraJson(res, 'Loading issue links');
  return Array.isArray(data) ? data : [];
}
