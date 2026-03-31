const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const URL =
  "https://lisans.epdk.gov.tr/epvys-web/faces/pages/lisans/elektrikSarjAgiIsletmeci/sarjIstasyonuOzetSorgula.xhtml";

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

async function extractRowsFromPage(page) {
  const rows = [];
  const tableRows = page.locator("table tbody tr");
  const count = await tableRows.count();

  for (let i = 0; i < count; i++) {
    const row = tableRows.nth(i);

    const text = clean(await row.innerText().catch(() => ""));
    if (!text) continue;

    console.log("SATIR TEXT:", text);

    rows.push({
      raw: text,
    });
  }

  return rows;
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 60000 });

  console.log("Sayfa açıldı.");
  console.log("Şimdi sen captcha'yı çöz, filtreyi seç, sorgula yap.");
  console.log("Liste ekranda görünce terminale dön ve Enter bas.");

  process.stdin.resume();
  await new Promise((resolve) => process.stdin.once("data", resolve));

  const allStations = [];
  let pageNo = 1;

  while (true) {
    console.log(`Sayfa ${pageNo} okunuyor...`);

    const rows = await extractRowsFromPage(page);
    console.log(`Bulunan kayıt: ${rows.length}`);

    allStations.push(...rows);

    const nextButton = page
      .locator('a[aria-label="Next Page"], a:has-text("Sonraki")')
      .first();

    if ((await nextButton.count()) === 0) {
      console.log("Sonraki butonu bulunamadı.");
      break;
    }

    const className = (await nextButton.getAttribute("class")) || "";
    const disabled =
      className.includes("ui-state-disabled") ||
      (await nextButton.getAttribute("aria-disabled")) === "true";

    if (disabled) {
      console.log("Son sayfaya gelindi.");
      break;
    }

    await nextButton.click().catch(() => {});
    await page.waitForTimeout(2500);
    pageNo += 1;

    if (pageNo > 15000) break;
  }

  const outputPath = path.join(process.cwd(), "data", "stations.list.json");
  fs.writeFileSync(outputPath, JSON.stringify(allStations, null, 2), "utf8");

  console.log("Tamamlandı.");
  console.log("Toplam kayıt:", allStations.length);
  console.log("Dosya:", outputPath);
}

main().catch((err) => {
  console.error("HATA:", err);
  process.exit(1);
});