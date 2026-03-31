const { chromium } = require("playwright");

const URL =
  "https://lisans.epdk.gov.tr/epvys-web/faces/pages/lisans/elektrikSarjAgiIsletmeci/sarjIstasyonuOzetSorgula.xhtml";

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

async function main() {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 60000 });

  console.log("Sayfa açıldı.");
  console.log("Captcha çöz, filtreyi seç, sorgula yap.");
  console.log("Liste görünce bu pencereye dön ve Enter bas.");

  process.stdin.resume();
  await new Promise((resolve) => process.stdin.once("data", resolve));

  const tableRows = page.locator("table tbody tr");
  const rowCount = await tableRows.count();
  console.log("Satır sayısı:", rowCount);

  const firstRow = tableRows.nth(0);
  const firstRowText = clean(await firstRow.innerText().catch(() => ""));
  console.log("İlk satır metni:", firstRowText);

  const buttons = firstRow.locator("button, a, img, span");
  const buttonCount = await buttons.count();
  console.log("İlk satırdaki buton/icon sayısı:", buttonCount);

  for (let i = 0; i < buttonCount; i++) {
    const el = buttons.nth(i);
    const txt = clean(await el.innerText().catch(() => ""));
    const title = clean(await el.getAttribute("title").catch(() => ""));
    const aria = clean(await el.getAttribute("aria-label").catch(() => ""));
    const alt = clean(await el.getAttribute("alt").catch(() => ""));
    console.log(`BTN ${i}: text="${txt}" title="${title}" aria="${aria}" alt="${alt}"`);
  }

  if (buttonCount > 0) {
    try {
      await buttons.nth(buttonCount - 1).click({ timeout: 3000 });
      await page.waitForTimeout(2000);

      const bodyText = clean(await page.locator("body").innerText().catch(() => ""));
      console.log("Tıklama sonrası ilk metin:");
      console.log(bodyText.slice(0, 2500));
    } catch (e) {
      console.log("Tıklama olmadı.");
    }
  }

  console.log("Test bitti.");
}

main().catch((err) => {
  console.error("HATA:", err);
  process.exit(1);
});