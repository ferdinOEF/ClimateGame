import puppeteer from 'puppeteer-core';
const shots = process.argv.slice(2); // each: name=querystring
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'],
});
for (const s of shots) {
  const i = s.indexOf('='); const name = s.slice(0, i), qs = s.slice(i + 1);
  const page = await browser.newPage();
  const w = +(new URLSearchParams(qs).get('w') || 1920), h = +(new URLSearchParams(qs).get('h') || 1200);
  await page.setViewport({ width: w, height: h });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  const t0 = Date.now();
  await page.goto('http://localhost:' + (process.env.PORT || 8765) + '/index.html?' + qs, { waitUntil: 'load' });
  await page.waitForFunction('window.__done === true', { timeout: 600000, polling: 1000 });
  await page.screenshot({ path: `out/${name}.png` });
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await page.close();
}
await browser.close();
