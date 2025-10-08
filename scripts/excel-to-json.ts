import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const inputPath = path.resolve(__dirname, '../config/data/testData.xlsx');
const outputDir = path.resolve(__dirname, '../config/data/json');

// Đảm bảo thư mục output tồn tại
fs.mkdirSync(outputDir, { recursive: true });

// Đọc Excel
const workbook = XLSX.readFile(inputPath);

// Duyệt từng sheet
workbook.SheetNames.forEach(sheetName => {
  const sheet = workbook.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  const fileName = `${sheetName}.json`;
  const outputPath = path.join(outputDir, fileName);

  fs.writeFileSync(outputPath, JSON.stringify(json, null, 2), 'utf-8');
  console.log(`✅ Converted sheet "${sheetName}" -> ${fileName}`);
});