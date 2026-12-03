import React, { useCallback, useEffect, useState } from 'react';
import { getPageTasks, getProjects, getIssueTypes, syncTasks } from './api.js';

function statusClass(category) {
  if (category === 'done') return 'pill pill-done';
  if (category === 'indeterminate') return 'pill pill-progress';
  return 'pill pill-todo';
}

export default function App({ pageId }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectKey, setProjectKey] = useState('');
  const [issueTypes, setIssueTypes] = useState([]);
  const [issueTypeId, setIssueTypeId] = useState('');
  const [selected, setSelected] = useState([]);
  const [postComment, setPostComment] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPageTasks(pageId);
      setData(res);
      setSelected(
        res.tasks.filter((t) => !t.synced && t.status !== 'complete').map((t) => t.taskId),
      );
    } catch (err) {
      setError(err.message || 'Something went wrong loading this page.');
    } finally {
      setLoading(false);
    }
  }, [pageId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (data && data.jiraConnected) {
      getProjects()
        .then((res) => setProjects(res.projects || []))
        .catch(() => setProjects([]));
    }
  }, [data]);

  useEffect(() => {
    if (!projectKey) {
      setIssueTypes([]);
      setIssueTypeId('');
      return;
    }
    getIssueTypes(projectKey)
      .then((res) => {
        const types = (res.issueTypes || []).filter((t) => !t.subtask);
        setIssueTypes(types);
        const preferred = types.find((t) => /^task$/i.test(t.name)) || types[0];
        setIssueTypeId(preferred ? preferred.id : '');
      })
      .catch(() => setIssueTypes([]));
  }, [projectKey]);

  const toggle = (taskId) =>
    setSelected((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );

  const onSync = async () => {
    setSyncing(true);
    setResult(null);
    try {
      const res = await syncTasks({
        pageId,
        projectKey,
        issueTypeId,
        taskIds: selected,
        postComment,
      });
      setResult(res);
      await load();
    } catch (err) {
      setResult({ error: err.message || 'Sync failed.' });
    } finally {
      setSyncing(false);
    }
  };

  if (loading) return <div className="card muted">Loading action items…</div>;
  if (error) {
    return (
      <div className="card">
        <p className="error-text">{error}</p>
        <button className="btn" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  const tasks = data.tasks || [];
  const syncedCount = tasks.filter((t) => t.synced).length;
  const canSync = projectKey && issueTypeId && selected.length > 0 && !syncing;
  const createdCount = result && result.results ? result.results.filter((r) => r.ok).length : 0;
  const failedCount = result && result.results ? result.results.filter((r) => !r.ok).length : 0;

  return (
    <div className="wrap">
      <header className="header">
        <div>
          <h1>ActionSync</h1>
          <p className="subtitle">
            Action items on{' '}
            <a href={data.page.url} target="_blank" rel="noreferrer">
              {data.page.title}
            </a>
          </p>
        </div>
        <span className="count">
          {syncedCount}/{tasks.length} in Jira
        </span>
      </header>

      {!data.jiraConnected && (
        <div className="banner banner-warn">
          Jira could not be reached from this app. Install ActionSync on this site's Jira as well
          (the same installation link works for both products), then reopen this panel.
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="card muted">
          This page has no Confluence task-list items yet. Add a task list to the page (type{' '}
          <code>[]</code> in the editor) and reopen ActionSync.
        </div>
      ) : (
        <>
          <div className="controls">
            <label>
              Jira project
              <select value={projectKey} onChange={(e) => setProjectKey(e.target.value)}>
                <option value="">Select a project…</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.key}>
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Issue type
              <select
                value={issueTypeId}
                onChange={(e) => setIssueTypeId(e.target.value)}
                disabled={!projectKey}
              >
                <option value="">Select a type…</option>
                {issueTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <ul className="tasks">
            {tasks.map((task) => (
              <li key={task.taskId} className="task">
                <input
                  type="checkbox"
                  checked={selected.includes(task.taskId)}
                  disabled={task.synced || syncing}
                  onChange={() => toggle(task.taskId)}
                />
                <div className="task-main">
                  <span className={task.status === 'complete' ? 'task-text done' : 'task-text'}>
                    {task.text}
                  </span>
                  <span className="task-meta">
                    {task.assigneeName && <span>👤 {task.assigneeName}</span>}
                    {!task.assigneeName && task.assigneeAccountId && <span>👤 Assigned</span>}
                    {task.dueDate && <span>📅 {task.dueDate}</span>}
                    {task.status === 'complete' && <span>✓ Done in Confluence</span>}
                  </span>
                </div>
                {task.synced ? (
                  <span className="task-side">
                    <a href={task.issueUrl || '#'} target="_blank" rel="noreferrer">
                      {task.issueKey}
                    </a>
                    {task.issueStatus && (
                      <span className={statusClass(task.issueStatusCategory)}>{task.issueStatus}</span>
                    )}
                  </span>
                ) : (
                  <span className="task-side muted">Not in Jira</span>
                )}
              </li>
            ))}
          </ul>

          <label className="comment-toggle">
            <input
              type="checkbox"
              checked={postComment}
              onChange={(e) => setPostComment(e.target.checked)}
            />
            Post a summary comment on this page after syncing
          </label>

          <div className="actions">
            <button className="btn btn-primary" onClick={onSync} disabled={!canSync}>
              {syncing ? 'Creating issues…' : `Create Jira issues (${selected.length})`}
            </button>
            <button className="btn" onClick={load} disabled={syncing}>
              Refresh
            </button>
          </div>

          {result && result.error && <div className="banner banner-error">{result.error}</div>}
          {result && result.results && (
            <div className="banner banner-ok">
              Created {createdCount} issue{createdCount === 1 ? '' : 's'}
              {failedCount > 0 ? `, ${failedCount} failed` : ''}
              {result.commentPosted ? ' · Summary comment posted on the page.' : ''}
            </div>
          )}
        </>
      )}
    </div>
  );
}
