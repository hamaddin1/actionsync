import React from 'react';
import { createRoot } from 'react-dom/client';
import { view } from '@forge/bridge';
import App from './App.jsx';
import JiraPanel from './JiraPanel.jsx';
import './styles.css';

async function main() {
  const context = await view.getContext();
  const extension = (context && context.extension) || {};
  const root = createRoot(document.getElementById('root'));
  if (extension.moduleKey === 'actionsync-issue-panel') {
    const issue = extension.issue || {};
    root.render(<JiraPanel issueKey={issue.key || null} issueId={issue.id || null} />);
  } else {
    const content = extension.content || {};
    root.render(<App pageId={content.id || null} />);
  }
}

main();
