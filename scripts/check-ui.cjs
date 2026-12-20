// Optional browser regression suite. Resolve test tools outside the plugin bundle.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
fs.mkdirSync('.test-tmp', { recursive: true })
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 790 } })
    p.setDefaultTimeout(3500)
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e)
      console.log(e.message)
    })
    p.on('console', (msg) => console.log(msg.text().slice(0, 140)))
    await p.setContent(
      `<style>body{margin:0;--dsw-alias-label-primary:#0f1115;--dsw-alias-brand-primary:#0f1115;--dsw-alias-label-primary-inverted:white;--dsw-alias-bg-base:white;--dsw-alias-bg-layer-1:white;--dsw-alias-border-l2:rgba(0,0,0,.10);--dsw-alias-interactive-bg-hover:rgba(38,49,72,.06);--dsw-alias-label-secondary:#61666b;--dsw-alias-state-error-primary:#ec1313;--dsw-alias-state-success-primary:#22c55e;--dsw-alias-state-warn-primary:#f59e0b;--dsw-radius-md:12px;--dsw-radius-lg:16px;--dsw-font-family:system-ui,"Microsoft YaHei"}body.dark{color-scheme:dark;--dsw-alias-bg-base:#151517;--dsw-alias-bg-layer-1:#232325;--dsw-alias-label-primary:#f9fafb;--dsw-alias-label-secondary:#cfd3d6;--dsw-alias-border-l2:rgba(255,255,255,.12);--dsw-alias-interactive-bg-hover:rgba(255,255,255,.08);--dsw-alias-brand-primary:#f9fafb;--dsw-alias-label-primary-inverted:#232325}#main{height:100vh}</style><div id="main"></div>`,
    )
    for (const name of ['react', 'react-dom'])
      await p.addScriptTag({
        path: require('node:path').join(
          require.resolve(name + '/package.json'),
          '..',
          'umd',
          name + '.development.js',
        ),
      })
    await p.evaluate(() => {
      const slots = {}
      const titles = [
        '优化会话管理页面布局与交互体验',
        '排查任务调度中的时区问题',
        '更新插件发布流程',
        '梳理缓存策略与索引结构',
        '生成项目周报',
        '审查配置文件变更与兼容性测试结果',
        '设计工具栏和键盘快捷键',
        '修复导出丢失的标题',
      ]
      const rows = Array.from({ length: 28 }, (_, i) => ({
        id: 'session-' + i,
        fileBacked: true,
        title: titles[i % 8],
        project: ['dsh-session-manager', 'task-scheduler', 'dsh-plugin', 'workspace'][i % 4],
        state: i >= 24 ? 'deleted' : i % 5 === 2 ? 'archived' : 'active',
        createdAt: Date.now() - 8000000000,
        lastActiveAt:
          Date.now() -
          [600000, 19000000, 80000000, 180000000, 280000000, 560000000, 880000000, 3200000000][i % 8] -
          Math.floor(i / 8) * 4000000000,
        origin: i % 5 === 3 ? 'subagent' : undefined,
        live: i === 0,
        pinned: i === 0,
        orphan: i === 5,
        deletedAt: i >= 24 ? Date.now() - 500000 : undefined,
        purgedAt: i === 27 ? Date.now() : undefined,
        tokensIn: [72166, 54328, 19486, 8343, 27804, 7741][i % 6],
        tokensOut: 1000 * (9 - (i % 8)),
        turns: Math.floor((30 - i) / 2),
        messages: 30 - i,
        events: 68 - i,
        sizeBytes: 1400000 - i * 38000,
        duration: 600000,
      }))
      window.fetch = async (_, o) => {
        let b = JSON.parse(o.body),
          { action } = b
        if (action === 'running') return Response.json({ value: window.runningIds ?? ['session-0'] })
        if (action === 'previewEmpty') return Response.json({ value: { count: 2, token: 'test' } })
        if (action === 'cleanEmpty') {
          window.cleaned = b
          return Response.json({ value: { removed: 1, skipped: 1, failed: 0 } })
        }
        if (action === 'purge') {
          window.purged = b
          return Response.json({ value: { done: b.ids, failed: [] } })
        }
        const sum = (key) => rows.reduce((n, r) => n + r[key], 0),
          bytes = rows.slice(0, 24).reduce((n, r) => n + r.sizeBytes, 0)
        return Response.json({
          value:
            action === 'detail'
              ? [
                  '能否让会话列表在窄窗口也能看到标题、时间和用量？',
                  '把高级筛选收起来，保留常用的搜索和项目筛选。',
                ]
              : action === 'search'
                ? ['session-0']
                : {
                    summary: {
                      insights: {
                        days: Object.fromEntries([12030, 54100, 29000, 30100, 4200, 89000, 21200].map((n, i) => {
                          const d = new Date()
                          d.setDate(d.getDate() + i - 6)
                          return [d.toLocaleDateString('sv-SE'), n]
                        })),
                        models: [['Model A', 740000], ['Model B', 335793]],
                        projects: [['dsh-plugin', 501225], ['workspace', 302110], ['task-scheduler', 272458]],
                      },
                      count: 24,
                      bytes,
                      disk: bytes,
                      extra: window.cleaned ? 0 : 2,
                      empty: window.cleaned ? 0 : 2,
                      orphans: 1,
                      deleted: 4,
                      deletedBytes: 1000000,
                      trash: 3,
                      tokensIn: sum('tokensIn'),
                      tokensOut: sum('tokensOut'),
                      turns: sum('turns'),
                      duration: 16800000,
                    },
                    rows: window.large ? Array.from({ length: 1200 }, (_, i) => ({
                      ...rows[0], id: 'item-' + i, title: 'Item ' + i, lastActiveAt: 1700000000000 - i,
                    })) : rows,
                  },
        })
      }
      window.lang = 'zh'
      window.__ModuleLoader__ = {
        load({ factory }) {
          factory(() => React).apply({
            slots: { register: ({ name }, c) => (slots[name] = c), inject: (_, f) => f() },
            locale: { register: (_, d) => (window.dict = d), bind: () => (k) => dict[lang][k] },
            effect: (f) => f(),
            contextMenus: {
              register() {},
              notify: (text) => {
                window.lastNotice = text
              },
            },
            uiWorkspace: { openSession: (id) => (window.opened = id) },
          })
          ReactDOM.createRoot(document.querySelector('#main')).render(React.createElement(slots.main))
        },
      }
    })
    await p.addScriptTag({ path: 'lib/client.js' })
    await p.locator('tbody tr').first().waitFor()
    const snap = async (name) => p.screenshot({ path: '.test-tmp/' + name + '.png' })
    await snap('desktop')
    await p.getByLabel('用量分析').click()
    assert.equal(await p.locator('.rank').count(), 12)
    await snap('insights')
    await p.getByLabel('用量分析').click()
    await p.locator('button[aria-label="收起统计"]').click()
    assert.equal(await p.locator('.metrics').count(), 0)
    await p.locator('button[aria-label="显示统计"]').click()
    await p.locator('.go button').first().click()
    assert.equal(await p.evaluate(() => window.opened), 'session-0')
    const name = p.locator('tbody .name').first()
    await name.click()
    await p.getByText(/高级筛选/).waitFor()
    await snap('drawer')
    await p.locator('aside .running').waitFor()
    await p.evaluate(() => {
      window.runningIds = []
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await p.locator('aside .active').waitFor()
    assert.equal(await p.locator('tbody .running').count(), 0)
    await p.keyboard.press('Escape')
    await p.locator('aside').waitFor({ state: 'hidden' })
    await p.locator('.tabs .main').click()
    await p.getByText('筛选', { exact: true }).click()
    await p.getByLabel('清理候选').click()
    assert(await p.locator('tbody tr').count() > 0)
    assert.equal(await p.locator('tbody .running').count(), 0)
    await p.getByLabel('清理候选').click()
    await p.getByText('超过 30 天未活跃').click()
    await p.locator('input[type=number]').first().fill('1')
    assert.equal(await p.locator('tbody tr').count(), 2)
    await p.getByLabel('全选').check()
    await p.getByText('移入回收站').click()
    await p.getByText('取消', { exact: true }).click()
    await p.getByText('重置', { exact: true }).click()
    await p.locator('.tools button[aria-expanded]').click()
    await p.locator('.tabs .all').click()
    await p.locator('tbody input').first().check()
    assert(await p.locator('thead input').evaluate((n) => n.indeterminate))
    await p.evaluate(() => document.body.classList.add('dark'))
    await snap('dark')
    assert.equal(
      await p
        .locator('td')
        .first()
        .evaluate((e) => getComputedStyle(e).color),
      'rgb(249, 250, 251)',
    )
    for (const width of [900, 760, 690, 581, 480, 390]) {
      await p.setViewportSize({ width, height: 790 })
      const dim = await p.evaluate(() =>
        ['.body', '.list', '.batch'].map((k) => {
          const e = document.querySelector(k)
          return [k, e.scrollWidth - e.clientWidth]
        }),
      )
      assert(
        dim.every((d) => d[1] === 0),
        JSON.stringify(dim),
      )
      assert(await p.locator('.tabs').evaluate((t) => t.scrollWidth <= t.clientWidth))
      console.log(width, 'ok')
      if (width === 390) await snap('narrow')
    }
    await p.locator('.tools button[aria-expanded]').click()
    await p.locator('.filters select').first().selectOption('dsh-session-manager')
    await p.locator('.tools button[aria-expanded]').click()
    const cleanup = p.locator('.head button[aria-label="清理空目录"]')
    await cleanup.click()
    await p
      .locator('dialog')
      .getByText(/清理空目录 · 2/)
      .waitFor()
    await p.locator('dialog').getByText('取消').click()
    assert.equal(await p.evaluate(() => window.cleaned), undefined)
    await cleanup.click()
    await p.locator('dialog button.destructive').click()
    await cleanup.waitFor({ state: 'hidden' })
    assert.deepEqual(await p.evaluate(() => window.cleaned), {
      action: 'cleanEmpty',
      token: 'test',
      confirmed: true,
    })
    assert.equal(await p.evaluate(() => window.lastNotice), '已清理 1 · 已跳过 1 · 失败 0')
    await p.locator('.tabs .bin').click()
    await p.getByText('清空回收站', { exact: true }).click()
    const submit = p.locator('dialog button').last()
    await submit.waitFor()
    if (!(await submit.isDisabled())) throw Error('purge enabled')
    await snap('confirm')
    await p.locator('dialog input').fill('DELETE')
    await submit.click()
    await p.waitForFunction(() => window.purged?.confirmed === true)
    assert.equal(await p.evaluate(() => window.purged.ids.length), 3)
    await p.evaluate(() => (window.lang = 'en'))
    await p.locator('.tabs .all').click()
    await p.locator('input[type=search]').fill('XYZ')
    await p.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1)
    await snap('english')
    await p.locator('input[type=search]').fill('')
    await p.evaluate(() => { window.large = true })
    await p.locator('.head button[aria-label="Refresh"]').click()
    await p.getByText('Item 0', { exact: true }).waitFor()
    assert.equal(await p.locator('tbody .name').count(), 100)
    await p.locator('.list').evaluate((el) => { el.scrollTop = el.scrollHeight })
    await p.getByText('Item 1199', { exact: true }).waitFor()
    await p.locator('thead input').check()
    assert.match(await p.locator('.batch strong').innerText(), /1200/)
    assert.deepEqual(errors, [])
    console.log('UI PASS')
  } finally {
    await browser.close()
  }
})()
