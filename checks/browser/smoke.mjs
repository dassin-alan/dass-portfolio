import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({viewport: {width: 960, height: 600}})
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('requestfailed', request => errors.push(request.url().slice(0, 128)))
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 256)) })
const open = path => page.goto(new URL('../../' + path, import.meta.url).href)
const hit = selector => page.locator(selector).first().evaluate(el => el.click())
async function frame(selector, label) {
  const colors = await page.locator(selector).evaluate(canvas => new Promise(resolve => {
    requestAnimationFrame(() => {
      const gl = canvas.getContext('webgl2')
      if (!gl || gl.isContextLost()) return resolve(0)
      const sample = document.createElement('canvas')
      sample.width = 64
      sample.height = 40
      const ctx = sample.getContext('2d')
      ctx.drawImage(canvas, 0, 0, 64, 40)
      resolve(new Set(new Uint32Array(ctx.getImageData(0, 0, 64, 40).data.buffer)).size)
    })
  }))
  console.log(label, colors, 'sample colors')
  assert.ok(colors > 16, 'Expected a nonblank WebGL frame')
  if (process.env.CAPTURE_DIR) await page.screenshot({path: process.env.CAPTURE_DIR + '/' + label + '.png'})
}
try {
  await open('site/index.html')
  assert.ok(await page.locator('a[href*="world.html"]').count())
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({width, height: 844})
    const summaries = page.locator('#exhibits summary')
    assert.equal(await summaries.count(), 6)
    for (const summary of await summaries.all()) {
      await summary.focus()
      await page.keyboard.press('Enter')
      const active = page.locator('#exhibits details[open]')
      assert.equal(await active.count(), 1)
      assert.equal(await active.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true)
      const link = active.locator('article a')
      assert.match(await link.getAttribute('href'), /^https:\/\/github\.com\/dassin-alan\/[a-z-]+$/)
      await active.locator('article button').focus()
      await page.keyboard.press('Enter')
      assert.equal(await active.count(), 0)
      assert.ok(await summary.evaluate(el => document.activeElement === el))
    }
    console.log('PASS casebook keyboard and content width', width)
  }
  await page.setViewportSize({width: 960, height: 600})
  await open('site/world.html?lite=1')
  const ready = () => page.waitForSelector('body[data-ready="true"]', {state:'attached'})
  await ready()
  assert.equal(await page.locator('#welcome .walk-home').getAttribute('href'), 'index.html')
  await hit('#ignition')
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(() => Number(document.querySelector('#velocity').textContent) > 0)
  await page.keyboard.up('ArrowUp')
  await frame('#valley', 'driving')
  for (let i = 0; i < 6; ++i) {
    await hit('#radar')
    await hit('.index [data-place="' + i + '"]')
    if (i === 1) assert.equal(await page.locator('#inside .casebook summary').count(), 2)
    if (i === 3) assert.equal(await page.locator('#case-agentdeck').count(), 1)
    await hit('[data-room]')
    await page.locator('.room-shelf [data-spot]').first().waitFor()
    if (i === 1) {
      await hit('.room-shelf [data-spot=p0]')
      await page.locator('[data-demo=p0]').first().waitFor()
      await hit('#back')
    }
    await hit('#close')
  }
  await page.reload()
  await ready()
  assert.match(await page.locator('#ignition').textContent(), /继续旅行/)
  await hit('#ignition')
  await page.evaluate(() => {
    window.loss = document.querySelector('#valley').getContext('webgl2').getExtension('WEBGL_lose_context')
    window.loss.loseContext()
  })
  await page.locator('#fail').waitFor()
  assert.match(await page.locator('#flat-fallback').getAttribute('href'), /^index\.html/)
  await page.evaluate(() => window.loss.restoreContext())
  await ready()
  await page.waitForFunction(() => !document.querySelector('#valley').getContext('webgl2').isContextLost())
  await frame('#valley', 'restored')
  await page.reload()
  await ready()
  await hit('#welcome .walk-home')
  await page.waitForURL('**/index.html')
  await page.setViewportSize({width: 390, height: 844})
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {get() { throw Error('disabled') }}))
  await open('site/world.html?lite=1#matpilot/3')
  await ready()
  await page.locator('#dw-sec-2').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'dw-sec-2')
  console.log('PASS movement, six interiors, storage, context loss and reader')
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
