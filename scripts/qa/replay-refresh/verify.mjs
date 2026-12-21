// 本機啟動 Vite 後執行 node scripts/qa/replay-refresh/verify.mjs http://localhost:5173/
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({executablePath: process.env.CHROMIUM})
try {
  for (const speed of [1, 2]) {
    const page = await browser.newPage({viewport: {width: 390, height: 844}})
    await page.goto(new URL('scripts/qa/replay-refresh/', process.argv[2]).href)
    const controls = page.locator('.ink-unified-controls button').first()
    await controls.waitFor({timeout: 15000})
    if (speed === 2) await controls.click()
    await page.getByText('完成', {exact:true}).waitFor({timeout: 14000})
    assert.equal(await page.evaluate(() => window.finished), 1)
    console.log('無跳過，正常結算 ×' + speed)
    await page.close()
  }
} finally {
  await browser.close()
}
