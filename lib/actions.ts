import { Octokit } from 'octokit';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export interface WorkflowRun {
  id: number;
  name: string;
  repo: string;
  status: string;
  conclusion: string;
  branch: string;
  trigger: string;
  startedAt: string;
  updatedAt: string;
  duration: number;
  url: string;
  runNumber: number;
}

export interface JobStep {
  name: string;
  status: string;
  conclusion: string;
  number: number;
}

export interface Job {
  id: number;
  name: string;
  status: string;
  conclusion: string;
  startedAt: string;
  completedAt: string;
  duration: number;
  steps: JobStep[];
}

export interface ActionsSummary {
  totalRuns: number;
  successCount: number;
  failureCount: number;
  cancelledCount: number;
  otherCount: number;
  successRate: number;
  avgDuration: number;
  activeRepos: number;
  activeWorkflows: number;
}

async function getAllRepos(owner: string, source: string): Promise<string[]> {
  const repos: string[] = [];

  if (source === 'personal') {
    let page = 1;
    while (true) {
      const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        type: 'all',
        per_page: 100,
        page,
      });
      repos.push(...data.map(r => r.name));
      if (data.length < 100) break;
      page++;
    }
  } else {
    const org = process.env.GITHUB_ORG || 'Petrolog-Indah';
    let page = 1;
    while (true) {
      const { data } = await octokit.rest.repos.listForOrg({
        org,
        type: 'all',
        per_page: 100,
        page,
      });
      repos.push(...data.map(r => r.name));
      if (data.length < 100) break;
      page++;
    }
  }

  return repos;
}

export async function fetchWorkflowRuns(month: number, year: number): Promise<WorkflowRun[]> {
  const source = process.env.GITHUB_SOURCE || 'org';
  const owner = source === 'personal'
    ? (process.env.GITHUB_USERNAME || 'zakifauzanr')
    : (process.env.GITHUB_ORG || 'Petrolog-Indah');

  const repos = await getAllRepos(owner, source);
  const allRuns: WorkflowRun[] = [];

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  for (const repoName of repos) {
    try {
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const { data } = await octokit.rest.actions.listWorkflowRunsForRepo({
          owner,
          repo: repoName,
          per_page: 100,
          page,
          created: `>=${startDate.toISOString().split('T')[0]}`,
        });

        for (const run of data.workflow_runs) {
          const runDate = new Date(run.created_at);
          if (runDate >= startDate && runDate <= endDate) {
            const startTime = new Date(run.run_started_at || run.created_at);
            const endTime = run.updated_at ? new Date(run.updated_at) : new Date();
            const duration = Math.max(0, Math.floor((endTime.getTime() - startTime.getTime()) / 1000));

            allRuns.push({
              id: run.id,
              name: run.name || 'unnamed',
              repo: repoName,
              status: run.status || 'unknown',
              conclusion: run.conclusion || 'pending',
              branch: run.head_branch || 'unknown',
              trigger: run.event || 'unknown',
              startedAt: run.run_started_at || run.created_at,
              updatedAt: run.updated_at || run.created_at,
              duration,
              url: run.html_url,
              runNumber: run.run_number,
            });
          }
        }

        hasMore = data.workflow_runs.length === 100;
        page++;
      }
    } catch (error) {
      console.error(`Error fetching actions for ${repoName}:`, error);
    }
  }

  return allRuns.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
}

export async function fetchJobsForRun(owner: string, repo: string, runId: number): Promise<Job[]> {
  const { data } = await octokit.rest.actions.listJobsForWorkflowRun({
    owner,
    repo,
    run_id: runId,
    per_page: 100,
  });

  return data.jobs.map(job => {
    const startTime = new Date(job.started_at);
    const endTime = job.completed_at ? new Date(job.completed_at) : new Date();
    const duration = Math.max(0, Math.floor((endTime.getTime() - startTime.getTime()) / 1000));

    return {
      id: job.id,
      name: job.name,
      status: job.status,
      conclusion: job.conclusion || 'pending',
      startedAt: job.started_at,
      completedAt: job.completed_at || '',
      duration,
      steps: job.steps?.map(step => ({
        name: step.name,
        status: step.status,
        conclusion: step.conclusion || 'pending',
        number: step.number,
      })) || [],
    };
  });
}

export function getSummary(runs: WorkflowRun[]): ActionsSummary {
  const totalRuns = runs.length;
  const successCount = runs.filter(r => r.conclusion === 'success').length;
  const failureCount = runs.filter(r => r.conclusion === 'failure').length;
  const cancelledCount = runs.filter(r => r.conclusion === 'cancelled').length;
  const otherCount = totalRuns - successCount - failureCount - cancelledCount;
  const successRate = totalRuns > 0 ? Math.round((successCount / totalRuns) * 100) : 0;
  const avgDuration = totalRuns > 0
    ? Math.round(runs.reduce((sum, r) => sum + r.duration, 0) / totalRuns)
    : 0;
  const activeRepos = new Set(runs.map(r => r.repo)).size;
  const activeWorkflows = new Set(runs.map(r => r.name)).size;

  return {
    totalRuns,
    successCount,
    failureCount,
    cancelledCount,
    otherCount,
    successRate,
    avgDuration,
    activeRepos,
    activeWorkflows,
  };
}
