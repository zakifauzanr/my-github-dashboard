import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { CommitData } from './github';

export async function generateTimesheet(month: number, year: number, commits: CommitData[]) {
  const templateName = process.env.EXCEL_TEMPLATE_PATH || 'Timesheet_Magang Januari_Farras.xlsx';
  const templatePath = path.join(process.cwd(), templateName);
  
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template file not found at ${templatePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(templatePath);
  
  const worksheet = workbook.getWorksheet('Sheet1') || workbook.worksheets[0];
  
  if (!worksheet) {
    throw new Error("Worksheet not found");
  }

  const groupedCommits: Record<number, string[]> = {};
  commits.forEach(c => {
    const dateObj = new Date(c.date);
    const day = dateObj.getDate();
    if (!groupedCommits[day]) groupedCommits[day] = [];
    const cleanMsg = c.message.split('\n')[0].trim();
    if (!groupedCommits[day].includes(cleanMsg)) {
      groupedCommits[day].push(cleanMsg);
    }
  });

  let dateColIndex = 2; 
  let catatanColIndex = 17; 

  for (let i = 1; i <= 15; i++) {
    const row = worksheet.getRow(i);
    row.eachCell((cell, colNumber) => {
      const val = cell.value?.toString().toUpperCase() || '';
      if (val.includes('TGL')) dateColIndex = colNumber;
      if (val.includes('CATATAN')) catatanColIndex = colNumber;
    });
  }

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber < 15) return; 

    let day: number | null = null;
    const dateCell = row.getCell(dateColIndex); 
    const val = dateCell.value;

    let possibleDay: number | null = null;
    if (typeof val === 'number') {
      possibleDay = val;
    } else if (typeof val === 'string') {
      possibleDay = parseInt(val);
    } else if (val && typeof val === 'object' && 'result' in val) {
      const result = (val as { result: unknown }).result;
      possibleDay = typeof result === 'number' ? result : parseInt(String(result));
    } else if (val instanceof Date) {
      possibleDay = val.getDate();
    }

    if (possibleDay && possibleDay >= 1 && possibleDay <= 31) {
      day = possibleDay;
    }

    if (day && groupedCommits[day]) {
      const catatanCell = row.getCell(catatanColIndex);
      catatanCell.value = groupedCommits[day].join('; ');
    }
  });

  return await workbook.xlsx.writeBuffer();
}
