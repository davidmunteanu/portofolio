import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: 'chrome' });
const errors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', err => errors.push(err.message));
  page.on('requestfailed', req => errors.push(req.url().slice(0, 60)));
  await page.goto(new URL('../dist/index.html', import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  assert.equal((await page.locator('body').innerText()).replace(/\s+/g,' ').trim(),
    'David-Ioan Munteanu Work in progress');
  assert.equal(await page.locator('a').count(), 4);
  assert.equal(await page.locator('nav svg').count(), 4);
  assert.equal(await page.locator('article, section, button, footer, [data-paint]').count(), 0);
  for (const [name,href] of Object.entries({
    GitHub: 'https://github.com/davidmunteanu',
    LinkedIn: 'https://www.linkedin.com/in/davidmunteanu/',
    Email: 'mailto:davidmunteanu2006@gmail.com'
  })) {
    assert.equal(await page.getByRole('link',{name}).getAttribute('href'), href);
  }
  assert.ok(await page.locator('img').evaluateAll(images => images.every(img => img.naturalWidth > 0)));
  assert.ok(await page.locator('#sky').evaluate(el => {
    const [r,g,b,a] = el.getContext('2d').getImageData(470,95,1,1).data;
    return r < g && g < b && a === 255;
  }));
  const download = page.waitForEvent('download');
  await page.getByRole('link',{name:'Download CV (PDF)'}).click();
  const pdf = await download;
  assert.equal(pdf.suggestedFilename(), 'David-Ioan-Munteanu-CV.pdf');
  assert.deepEqual(await readFile(await pdf.path()), await readFile(new URL('../src/media/cv.pdf', import.meta.url)));

  for (const [width, height] of [[1440,900],[1024,768],[771,620],[770,620],[728,820],[640,360],[390,844],[375,667],[320,640]]) {
    await page.setViewportSize({width,height});
    assert.ok(await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      return document.documentElement.scrollWidth <= innerWidth &&
        box('h1').left >= box('.portrait').right &&
        box('h1').top >= box('.view').bottom &&
        box('p').top >= box('h1').bottom &&
        (box('nav').left >= box('h1').right || box('nav').top >= box('p').bottom);
    }), 'Layout at ' + width);
    console.log('passed',width,height);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
