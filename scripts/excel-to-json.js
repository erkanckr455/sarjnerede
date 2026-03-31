const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const inputPath = path.join(process.cwd(), "data", "sarj-istasyonlari.xlsx");
const outputPath = path.join(process.cwd(), "data", "stations.raw.json");

if (!fs.existsSync(inputPath)) {
  throw new Error(`Excel dosyası bulunamadı: ${inputPath}`);
}

const workbook = XLSX.readFile(inputPath);
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

const raw = XLSX.utils.sheet_to_json(sheet, {
  header: 1,
  defval: "",
  blankrows: false,
});

console.log("Toplam ham satır:", raw.length);
console.log("İlk 5 satır:");
console.log(JSON.stringify(raw.slice(0, 5), null, 2));

fs.writeFileSync(outputPath, JSON.stringify(raw, null, 2), "utf8");

console.log("Ham JSON yazıldı:", outputPath);