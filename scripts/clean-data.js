const fs = require("fs");
const path = require("path");

const inputPath = path.join(process.cwd(), "data", "stations.raw.json");
const outputPath = path.join(process.cwd(), "data", "stations.cleaned.json");

const raw = JSON.parse(fs.readFileSync(inputPath, "utf8"));

const stations = [];
let current = null;

for (let i = 1; i < raw.length; i++) {
  const row = raw[i];

  const isMain = row[1]; // İstasyon No varsa ana satır

  if (isMain) {
    current = {
      istasyonNo: row[1],
      istasyonAdi: row[2],
      marka: row[4],
      adres: row[8],
      soketler: [],
    };

    stations.push(current);
  } else if (current) {
    const soketNo = row[9];
    const tip = row[10];
    const tur = row[11];
    const guc = row[12];

    if (soketNo) {
      current.soketler.push({
        soketNo,
        tip,
        tur,
        guc,
      });
    }
  }
}

fs.writeFileSync(outputPath, JSON.stringify(stations, null, 2));

console.log("Temizlendi");
console.log("Toplam istasyon:", stations.length);
console.log("İlk kayıt:", stations[0]);