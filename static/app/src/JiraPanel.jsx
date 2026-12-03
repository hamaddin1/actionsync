import React, { useEffect, useState } from 'react';
import { getIssueSource } from './api.js';

export default function JiraPanel({ issueKey, issueId }) {
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState(null);

  useEffect(() => {
    getIssueSource({ issueKey, issueId })
      .then(setSource)
      .catch(() => setSource({ found: false }))
      .finally(() => setLoading(false));
  }, [issueKey, issueId]);

  if (loading) return <div className="card muted">Checking source…</div>;
  if (!source || !source.found) {
    return (
      <div className="card muted">
        This issue was not created by ActionSync. Issues created from Confluence action items show
        their source page here.
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="panel-title">📋 Created from a Confluence action item</h2>
      {source.taskText && <blockquote className="quote">“{source.taskText}”</blockquote>}
      {source.pageUrl && (
        <p>
          Source page:{' '}
          <a href={source.pageUrl} target="_blank" rel="noreferrer">
            Open in Confluence
          </a>
        </p>
      )}
      <p className="muted small">
        Synced by ActionSync. Edit the task on the Confluence page to change the original wording.
      </p>
    </div>
  );
}
