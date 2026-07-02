import { Octokit } from 'octokit';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export interface CommitData {
  date: string;
  message: string;
  repo: string;
  sha?: string;
  additions?: number;
  deletions?: number;
  changedFiles?: number;
}

export async function fetchUserCommits(month: number, year: number) {
  const source = process.env.GITHUB_SOURCE || 'org';
  const username = process.env.GITHUB_USERNAME || 'zakifauzanr';

  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

  // 1. Get repos based on source
  let repos: { name: string }[] = [];

  if (source === 'personal') {
    // Fetch all repos the authenticated user has access to
    let page = 1;
    while (true) {
      const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        type: 'all',
        per_page: 100,
        page,
      });
      repos = repos.concat(data);
      if (data.length < 100) break;
      page++;
    }
  } else {
    // Fetch repos from organization
    const org = process.env.GITHUB_ORG || 'Petrolog-Indah';
    const { data } = await octokit.rest.repos.listForOrg({
      org,
      type: 'all',
      per_page: 100,
    });
    repos = data;
  }

  // 2. Fetch commits for each repo within the timeframe
  const allCommits: CommitData[] = [];
  const owner = source === 'personal' ? username : (process.env.GITHUB_ORG || 'Petrolog-Indah');

  for (const repo of repos) {
    try {
      const { data: commits } = await octokit.rest.repos.listCommits({
        owner,
        repo: repo.name,
        author: username,
        since: startDate,
        until: endDate,
      });

      for (const commit of commits) {
        allCommits.push({
          date: commit.commit.author?.date || '',
          message: commit.commit.message,
          repo: repo.name,
        });
      }
    } catch (error) {
      console.error(`Error fetching commits for ${repo.name}:`, error);
    }
  }

  // 3. Sort by date
  return allCommits.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
