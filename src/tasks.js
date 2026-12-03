// Extraction of native Confluence task-list items (<ac:task>) from a page's
// storage-format XHTML. Pure string processing — no external dependencies —
// so it can be unit-tested outside the Forge runtime.

const NAMED_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'",
  '&nbsp;': ' ',
};

export function decodeEntities(text) {
  if (!text) return '';
  let out = text;
  for (const [entity, ch] of Object.entries(NAMED_ENTITIES)) {
    out = out.split(entity).join(ch);
  }
  // Numeric entities, decimal (&#233;) and hex (&#x1F600;)
  out = out.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
  out = out.replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)));
  return out;
}

function firstMatch(text, regex) {
  const m = text.match(regex);
  return m ? m[1] : null;
}

// Reduces a task body to readable plain text. User mentions carry no visible
// text in storage format (they are resolved at render time), so they drop
// out; page links fall back to their target title when they have no body.
function bodyToText(bodyHtml) {
  let html = bodyHtml;
  html = html.replace(/<ac:link>([\s\S]*?)<\/ac:link>/g, (_, inner) => {
    const plainBody = firstMatch(inner, /<ac:plain-text-link-body>([\s\S]*?)<\/ac:plain-text-link-body>/);
    if (plainBody) return ` ${plainBody} `;
    const title = firstMatch(inner, /ri:content-title="([^"]+)"/);
    if (title) return ` ${decodeEntities(title)} `;
    return ' ';
  });
  html = html.replace(/<time[^>]*>[\s\S]*?<\/time>/g, ' ');
  html = html.replace(/<[^>]+>/g, ' ');
  return decodeEntities(html).replace(/\s+/g, ' ').trim();
}

function parseTaskBody(bodyHtml) {
  // Newer pages use ri:account-id; very old ones only have ri:userkey, which
  // cannot be mapped to a Jira assignee, so it is kept for display only.
  const accountId = firstMatch(bodyHtml, /ri:account-id="([^"]+)"/);
  const userkey = firstMatch(bodyHtml, /ri:userkey="([^"]+)"/);
  const dueDate = firstMatch(bodyHtml, /<time[^>]*datetime="([0-9]{4}-[0-9]{2}-[0-9]{2})"/);
  return {
    text: bodyToText(bodyHtml),
    assigneeAccountId: accountId || null,
    assigneeUserkey: userkey || null,
    dueDate: dueDate || null,
  };
}

// Returns [{ taskId, status, text, assigneeAccountId, assigneeUserkey, dueDate }]
export function extractTasks(storageHtml) {
  if (!storageHtml) return [];
  const tasks = [];
  const taskRegex = /<ac:task>([\s\S]*?)<\/ac:task>/g;
  let match;
  while ((match = taskRegex.exec(storageHtml)) !== null) {
    const block = match[1];
    const taskId = firstMatch(block, /<ac:task-id>(\d+)<\/ac:task-id>/);
    const statusRaw = firstMatch(block, /<ac:task-status>([^<]+)<\/ac:task-status>/);
    const bodyMatch = block.match(/<ac:task-body>([\s\S]*?)<\/ac:task-body>/);
    const parsed = parseTaskBody(bodyMatch ? bodyMatch[1] : '');
    if (!taskId || !parsed.text) continue;
    tasks.push({
      taskId,
      status: (statusRaw || 'incomplete').trim().toLowerCase(),
      ...parsed,
    });
  }
  return tasks;
}
