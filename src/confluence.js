// Confluence REST API helpers (called as the installing user via @forge/api).
import api, { route } from '@forge/api';

// Calls go through the viewing user first. If Atlassian refuses the user
// token, retry the same call with the app token: the manifest grants the
// app read:confluence-content.all, read:confluence-user and
// write:confluence-content, so the app itself can do everything here.
// The refusal arrives in TWO shapes and both must fall back:
//   1. an HTTP 401/403 response, and
//   2. a THROWN NEEDS_AUTHENTICATION error — @forge/api throws before any
//      HTTP response exists when the user-consent token cannot be minted.
// Shape 2 is the "User consent was required again after consenting" loop
// (30 Nov–1 Dec 2026): the v2.3.0 fallback only checked the response
// status, so the thrown error escaped fetchPage uncaught and the panel
// never recovered even though the user had accepted consent. When the
// user token works, attribution stays with the user; when it does not,
// the call runs as the app instead of failing. The request is built by
// the caller with the `route` tag, exactly as before, so its path
// validation is unchanged.
async function requestConfluenceWithFallback(makeRequest) {
  let userRes;
  try {
    userRes = await makeRequest(api.asUser());
  } catch (err) {
    console.log(`[actionsync] confluence asUser threw: ${err && err.message}`);
    const appRes = await makeRequest(api.asApp());
    console.log(`[actionsync] confluence asApp status: ${appRes.status}`);
    return appRes;
  }
  console.log(`[actionsync] confluence asUser status: ${userRes.status}`);
  if (userRes.status === 401 || userRes.status === 403) {
    const appRes = await makeRequest(api.asApp());
    console.log(`[actionsync] confluence asApp status: ${appRes.status}`);
    return appRes;
  }
  return userRes;
}

// Fetches a page with its storage-format body and builds its canonical URL
// from the _links block (base + webui), which is reliable across sites.
// Uses the Confluence REST API v2 pages endpoint: the v1 content-by-id
// endpoint (GET /wiki/rest/api/content/{id}) has been REMOVED by Atlassian
// and answers HTTP 410 Gone, so page reads must go through v2. The v2
// response is mapped onto the same return shape the v1 code produced
// ({ id, title, url, storage, version }) so callers are unchanged.
export async function fetchPage(pageId) {
  const res = await requestConfluenceWithFallback((client) =>
    client.requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`, {
      headers: { Accept: 'application/json' },
    }),
  );
  if (!res.ok) {
    throw new Error(`Could not load the Confluence page (HTTP ${res.status}).`);
  }
  const page = await res.json();
  const base = (page._links && page._links.base) || '';
  const webui = (page._links && page._links.webui) || '';
  return {
    id: String(page.id),
    title: page.title || 'Untitled page',
    url: base + webui,
    storage: (page.body && page.body.storage && page.body.storage.value) || '',
    version: page.version ? page.version.number : null,
  };
}

// Best-effort display name lookup for a mentioned user. Returns null on any
// failure — the UI falls back gracefully.
export async function fetchUserDisplayName(accountId) {
  try {
    const res = await requestConfluenceWithFallback((client) =>
      client.requestConfluence(route`/wiki/rest/api/user?accountId=${accountId}`, {
        headers: { Accept: 'application/json' },
      }),
    );
    if (!res.ok) return null;
    const user = await res.json();
    return user.displayName || user.publicName || null;
  } catch {
    return null;
  }
}

// Posts a footer comment on the page (used for the optional sync summary).
// Goes through the same user→app fallback: if the user token is refused,
// the comment is posted as the app rather than not at all. Uses the v2
// footer-comments endpoint — the v1 POST /wiki/rest/api/content comment
// creation belongs to the same removed v1 content API family.
export async function postPageComment(pageId, storageValue) {
  const res = await requestConfluenceWithFallback((client) =>
    client.requestConfluence(route`/wiki/api/v2/footer-comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        pageId: String(pageId),
        body: { representation: 'storage', value: storageValue },
      }),
    }),
  );
  if (!res.ok) {
    throw new Error(`Could not post the page comment (HTTP ${res.status}).`);
  }
  return res.json();
}
