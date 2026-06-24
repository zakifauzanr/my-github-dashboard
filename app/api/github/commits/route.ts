import { NextRequest, NextResponse } from 'next/server';
import { fetchUserCommits } from '@/lib/github';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get('month') || '');
  const year = parseInt(searchParams.get('year') || '');

  if (!month || !year) {
    return NextResponse.json({ error: 'Month and Year are required' }, { status: 400 });
  }

  try {
    const commits = await fetchUserCommits(month, year);
    return NextResponse.json(commits);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
