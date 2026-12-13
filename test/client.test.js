import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'

test('client registers matching panel and main IDs, footer, row, icon and session action', () => {
  let plugin, menu, dict
  const slots = new Map()
  const window = {
    __ModuleLoader__: {
      load({ factory }) {
        plugin = factory((name) => {
          assert.equal(name, 'react')
          return {}
        })
      },
    },
  }
  vm.runInNewContext(fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), {
    window,
    EventTarget,
  })
  plugin.apply({
    effect: (f) => f(),
    slots: { inject: (name, f) => f(), register: (opts) => slots.set(opts.name, opts) },
    locale: { register: (ns, d) => (dict = d), bind: () => (key) => dict.zh[key] },
    contextMenus: { register: (m) => (menu = m) },
  })
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort())
  assert.equal(slots.get('main').key, slots.get('sidebar.panellist').id)
  assert.ok(slots.has('sidebar.footer.action'))
  assert.ok(slots.has('sidebar.workspaces.session.row.action'))
  assert.equal(menu.target, 'session')
  const [action] = menu.resolve({ sessionId: 'a' })
  assert.equal(action.icon.key, slots.get('contextMenu.icon').key)
  assert.equal(action.label, dict.zh.remove)
  assert.equal(action.danger, true)
})
