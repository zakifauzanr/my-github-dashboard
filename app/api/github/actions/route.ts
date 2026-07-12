import { NextRequest, NextResponse } from 'next/server';
import { fetchWorkflowRuns, fetchJobsForRun, getSummary } from '@/lib/actions';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get('month') || '');
  const year = parseInt(searchParams.get('year') || '');
  const runId = searchParams.get('run_id');
  const repo = searchParams.get('repo');

  if (runId && repo) {
    const source = process.env.GITHUB_SOURCE || 'org';
    const owner = source === 'personal'
      ? (process.env.GITHUB_USERNAME || 'zakifauzanr')
      : (process.env.GITHUB_ORG || 'Petrolog-Indah');

    try {
      const jobs = await fetchJobsForRun(owner, repo, parseInt(runId));
      return NextResponse.json(jobs);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
  }

  if (!month || !year) {
    return NextResponse.json({ error: 'Month and Year are required' }, { status: 400 });
  }

  try {
    const runs = await fetchWorkflowRuns(month, year);
    const summary = getSummary(runs);
    return NextResponse.json({ runs, summary });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
