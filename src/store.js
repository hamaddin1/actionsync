// Persistence of the task -> issue mapping in Forge KVS storage.
// One record per Confluence page: { tasks: { [taskId]: record }, updatedAt }
import { kvs } from '@forge/kvs';

const keyFor = (pageId) => `actionsync.page.${pageId}`;

export async function loadMapping(pageId) {
  const existing = await kvs.get(keyFor(pageId));
  if (existing && typeof existing === 'object' && existing.tasks) return existing;
  return { tasks: {}, updatedAt: null };
}

export async function saveTaskMapping(pageId, taskId, record) {
  const mapping = await loadMapping(pageId);
  mapping.tasks[taskId] = record;
  mapping.updatedAt = new Date().toISOString();
  await kvs.set(keyFor(pageId), mapping);
  return mapping;
}
