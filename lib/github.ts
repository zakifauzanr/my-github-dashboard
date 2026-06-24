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
  const org = process.env.GITHUB_ORG || 'Petrolog-Indah';
  const username = process.env.GITHUB_USERNAME || 'zakifauzanr';

  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

  // 1. Get all repos in the org
  const { data: repos } = await octokit.rest.repos.listForOrg({
    org,
    type: 'all',
    per_page: 100,
  });

  const allCommits: CommitData[] = [];

  // 2. Fetch commits for each repo within the timeframe
  for (const repo of repos) {
    try {
      const { data: commits } = await octokit.rest.repos.listCommits({
        owner: org,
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
