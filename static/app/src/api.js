import { invoke } from '@forge/bridge';

export const getPageTasks = (pageId) => invoke('getPageTasks', { pageId });
export const getProjects = () => invoke('getProjects');
export const getIssueTypes = (projectKey) => invoke('getIssueTypes', { projectKey });
export const syncTasks = (args) => invoke('syncTasks', args);
export const getIssueSource = (args) => invoke('getIssueSource', args);
