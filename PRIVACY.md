# Privacy Policy — ActionSync

_Last updated: 3 December 2026_

ActionSync is a Forge app for Atlassian Cloud that turns action items in
Confluence pages into Jira issues. This policy explains what data the app
accesses and stores.

## What the app accesses

When you run a sync, ActionSync reads — through the official Atlassian APIs
and only on the site where it is installed:

- the content of the Confluence page you choose to sync (its task list), and
- the Jira issues it creates or updates on your site.

The app acts with the permissions granted at installation time and only on
your own Atlassian site.

## What the app stores

ActionSync stores sync metadata in Atlassian Forge platform storage on your
own site: the Confluence page ID, the Jira issue keys created from it, and
sync timestamps/status. This is used only to avoid creating duplicate issues
on later syncs.

The app does **not**:

- run its own servers or databases;
- send your content or personal data anywhere outside the Atlassian
  platform;
- sell, share, or use your data for advertising or analytics;
- track users.

User account IDs are processed transiently through the Atlassian APIs when
an issue is assigned to a task's owner; they are not exported or stored
outside your site.

## Data retention and deletion

Stored sync metadata lives in Forge storage on your site and is removed when
the app is uninstalled. Atlassian's own data handling for Forge apps is
described in Atlassian's documentation.

## Contact

Questions about this policy: pone0473@gmail.com
