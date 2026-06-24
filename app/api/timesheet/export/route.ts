import { NextRequest, NextResponse } from 'next/server';
import { generateTimesheet } from '@/lib/excel';

export async function POST(req: NextRequest) {
  try {
    const { month, year, commits } = await req.json();

    if (!month || !year || !commits) {
      return NextResponse.json({ error: 'Month, Year, and Commits are required' }, { status: 400 });
    }

    const buffer = await generateTimesheet(month, year, commits);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=Timesheet_${month}_${year}.xlsx`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
