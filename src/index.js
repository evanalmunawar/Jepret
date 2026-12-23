import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './server.js';

const FORMATS = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.pdf': 'pdf' };

export async function render(options) {
  const {
    input, output, width = 1280, height = 720, scale = 1,
    fullPage = false, waitFor, delay = 0, timeout = 30000,
  } = options ?? {};
  if (!input) throw new Error('input wajib diisi (file HTML, folder, atau URL)');
  if (!output) throw new Error('output wajib diisi (.png, .jpg, atau .pdf)');
  const format = FORMATS[path.extname(output).toLowerCase()];
  if (!format) throw new Error(`format output tidak didukung: ${output} (pakai .png, .jpg, atau .pdf)`);
  for (const [name, value, min] of [['width', width, 1], ['height', height, 1], ['scale', scale, 0.1], ['delay', delay, 0], ['timeout', timeout, 1]]) {
    if (!Number.isFinite(value) || value < min) throw new Error(`${name} tidak valid: ${value}`);
  }

  let server, browser;
  try {
    let url = input;
    if (!/^https?:\/\//i.test(input)) {
      const info = await stat(input).catch(() => null);
      if (!info) throw new Error(`input tidak ditemukan: ${input}`);
      const isDir = info.isDirectory();
      if (isDir && !(await stat(path.join(input, 'index.html')).catch(() => null))) {
        throw new Error(`folder ${input} tidak punya index.html`);
      }
      server = await serve(isDir ? input : path.dirname(path.resolve(input)));
      url = isDir ? `${server.url}/` : `${server.url}/${encodeURIComponent(path.basename(input))}`;
    }

    browser = await chromium.launch().catch((error) => {
      throw new Error(`Chromium gagal dibuka. Jalankan: npx playwright install chromium\n${error.message}`);
    });
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    page.setDefaultTimeout(timeout);

    const response = await page.goto(url, { waitUntil: 'load', timeout });
    if (response && !response.ok()) throw new Error(`halaman membalas status ${response.status()}: ${input}`);
    // Beri kesempatan data dimuat; halaman dengan koneksi terus-menerus tetap dilanjutkan
    await page.waitForLoadState('networkidle', { timeout: Math.min(timeout, 5000) }).catch(() => {});
    if (waitFor) await page.waitForSelector(waitFor);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    if (delay) await page.waitForTimeout(delay);

    await mkdir(path.dirname(path.resolve(output)), { recursive: true });
    if (format === 'pdf') {
      await page.pdf({ path: output, format: 'A4', printBackground: true, preferCSSPageSize: true });
    } else {
      await page.screenshot({ path: output, type: format, fullPage });
    }
    return { output: path.resolve(output), format };
  } finally {
    await browser?.close();
    server?.close();
  }
}
