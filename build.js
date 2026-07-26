// 用法： node build.js [座位安排匯出的json路徑]
// 沒有指定路徑的話，會自動抓 Downloads 資料夾裡最新的「婚禮座位安排_*.json」
const fs = require('fs');
const path = require('path');

const downloadsDir = path.join(require('os').homedir(), 'Downloads');
const templatePath = path.join(__dirname, 'template.html');
const outputPath = path.join(__dirname, 'index.html');
const labelsPath = path.join(__dirname, 'table-labels.json');

function findLatestExport() {
  const files = fs.readdirSync(downloadsDir)
    .filter(f => /^婚禮座位安排_.*\.json$/.test(f))
    .map(f => ({ f, mtime: fs.statSync(path.join(downloadsDir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  if (files.length === 0) {
    throw new Error('在 Downloads 找不到「婚禮座位安排_*.json」匯出檔，請先從座位安排工具匯出一份');
  }
  return path.join(downloadsDir, files[0].f);
}

const sourcePath = process.argv[2]
  ? path.resolve(process.argv[2])
  : findLatestExport();

console.log('讀取座位資料：', sourcePath);
const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));

// 桌次顯示名稱可在 table-labels.json 自訂，例如 {"1": "主桌"}；沒有設定的話直接顯示「N桌」
let labels = {};
if (fs.existsSync(labelsPath)) {
  labels = JSON.parse(fs.readFileSync(labelsPath, 'utf8'));
}
function displayTable(tableId) {
  if (labels[tableId]) return labels[tableId];
  return `${tableId}桌`;
}

const seatData = [];
for (const guest of raw.guests) {
  const tableId = raw.assignments[String(guest.id)];
  if (tableId === null || tableId === undefined) continue; // 尚未安排座位，先不列入查詢名單
  seatData.push({
    name: guest.name,
    count: guest.count,
    table: displayTable(tableId),
  });
}

console.log(`共 ${seatData.length} 筆有桌次的賓客資料（原始名單 ${raw.guests.length} 筆）`);

const unassigned = raw.guests.filter(g => {
  const t = raw.assignments[String(g.id)];
  return t === null || t === undefined;
});
if (unassigned.length > 0) {
  console.log(`注意：還有 ${unassigned.length} 筆尚未安排桌次，不會出現在查詢頁面：`,
    unassigned.map(g => g.name).join('、'));
}

const template = fs.readFileSync(templatePath, 'utf8');
const dataJson = JSON.stringify(seatData);
const output = template.replace(
  /const SEAT_DATA = \/\*__DATA__\*\/.*?\/\*__DATA__\*\/;/,
  `const SEAT_DATA = /*__DATA__*/${dataJson}/*__DATA__*/;`
);

fs.writeFileSync(outputPath, output, 'utf8');
console.log('已產生：', outputPath);
