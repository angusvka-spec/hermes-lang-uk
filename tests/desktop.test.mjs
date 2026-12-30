import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import plugin, {translations} from '../desktop/plugin.js'

const reference = JSON.parse(readFileSync(new URL('./reference/desktop.json', import.meta.url), 'utf8'))
const get = (parts) => parts.reduce((node, key) => node?.[key], translations)

test('all upstream Desktop keys preserve usable types', () => {
  for (const [key, item] of Object.entries(reference)) {
    const value = get(item.path)
    if (item.type === 'array') {
      assert.ok(Array.isArray(value), key)
      assert.ok(value.length > 0 && value.every(v => typeof v === 'string' || typeof v === 'function'), key)
    } else if (item.type === 'function') {
      assert.ok(typeof value === 'function' || typeof value === 'string', key)
    } else assert.equal(typeof value, item.type, key)
    if (typeof value === 'string' && item.text) assert.ok(value.trim(), key)
  }
  function walk(node, path = []) {
    for (const [key, value] of Object.entries(node)) {
      const parts = [...path, key]
      if (value && typeof value === 'object' && !Array.isArray(value)) walk(value, parts)
      else if (parts.join('.') !== 'intro.stock.none') {
        assert.ok(Object.hasOwn(reference, parts.join('.')), `Unknown key ${parts.join('.')}`)
      }
    }
  }
  walk(translations)
})

test('registers Ukrainian through the official SDK without capabilities', () => {
  const registrations = []
  plugin.register({i18n: {registerAppLocale: (...args) => registrations.push(args)}})
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0][0], 'uk')
  assert.equal(registrations[0][1].translations, translations)
  assert.equal(registrations[0][1].rtl, false)
  assert.deepEqual(plugin.capabilities, [])
})

test('conditional labels reflect both states', () => {
  assert.match(translations.desktop.yoloSystem(true), /увімкнено/)
  assert.match(translations.desktop.yoloSystem(false), /вимкнено/)
  assert.equal(translations.ui.sidebar.toggle(true), 'Показати бічну панель')
  assert.equal(translations.ui.sidebar.toggle(false), 'Приховати бічну панель')
  assert.match(translations.settings.model.moaReferenceToggle(true, 3), /Вимкнути.*3/)
  assert.match(translations.settings.model.moaReferenceToggle(false, 3), /Увімкнути.*3/)
})

test('Ukrainian plurals and structured labels remain functional', () => {
  const label = translations.skills.hub.installBlockedMessage
  for (const [n, expected] of [[1,'1 пункт'],[2,'2 пункти'],[5,'5 пунктів'],[11,'11 пунктів'],[21,'21 пункт'],[22,'22 пункти']]) {
    assert.ok(label(n, false).includes(expected))
  }
  assert.ok(label(2, true).includes('неперевіреного'))
  assert.ok(!label(2, false).includes('неперевіреного'))
  assert.deepEqual(translations.sidebar.projects.branchOff(), {before:'створити відгалуження від ', after:''})
  assert.match(translations.settings.plugins.installModal.skillsReady(['Приклад']), /Приклад/)
  assert.match(translations.settings.plugins.installModal.skillsReady(['А','Б']), /2/)
})

test('new sessions have Ukrainian guidance for default and custom personalities', () => {
  for (const messages of [translations.intro.stock.none, translations.intro.custom('custom')]) {
    assert.ok(messages.length > 0)
    assert.ok(messages.every(message => /[іїєґ]/i.test(message)))
  }
})

test('critical navigation is Ukrainian', () => {
  assert.equal(translations.sidebar.nav.capabilities, 'Можливості')
  assert.equal(translations.sidebar.nav['new-session'], 'Новий сеанс')
  assert.equal(translations.sidebar.nav.cron, 'Заплановані завдання')
})
